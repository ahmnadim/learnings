#!/usr/bin/env bash
# আসল WireGuard, নিজের যন্ত্রের ভেতরে দুটো আলাদা network-এ। root লাগে না, আসল network ছোঁয় না।
# লাগে: Linux, wireguard module, wg, ping।  চালান: ./wg_lab.sh
set -euo pipefail
[ "${1:-}" = in ] || exec unshare -Urnm --map-root-user "$0" in
d=$(mktemp -d); trap 'rm -rf "$d"; kill $peer 2>/dev/null || true' EXIT; umask 077
unshare -n sleep 60 & peer=$!; sleep .3; p() { nsenter -t $peer -n "$@"; }
for n in server laptop; do wg genkey > "$d/$n"; wg pubkey < "$d/$n" > "$d/$n.pub"; done
ip link add v0 type veth peer name v1; ip link set v1 netns $peer; ip link set lo up
ip addr add 192.0.2.1/24 dev v0; ip link set v0 up; p ip addr add 192.0.2.2/24 dev v1; p ip link set v1 up
ip link add wg0 type wireguard; ip addr add 10.90.0.1/24 dev wg0
wg set wg0 listen-port 51820 private-key "$d/server" peer "$(cat "$d/laptop.pub")" allowed-ips 10.90.0.11/32; ip link set wg0 up
p ip link add wg0 type wireguard; p ip addr add 10.90.0.11/24 dev wg0; p ip addr add 10.90.0.99/24 dev wg0
p wg set wg0 private-key "$d/laptop" peer "$(cat "$d/server.pub")" allowed-ips 10.90.0.0/24 endpoint 192.0.2.1:51820; p ip link set wg0 up
try() { printf '%-44s ' "$1"; shift; if "$@" >/dev/null 2>&1; then echo পৌঁছেছে; else echo "উত্তর নেই"; fi; }
try "laptop -> server, নিজের ঠিকানায় (.11)" p ping -c1 -W1 -I 10.90.0.11 10.90.0.1
try "একই key, অন্যের ঠিকানা সেজে (.99)" p ping -c1 -W1 -I 10.90.0.99 10.90.0.1
echo "   server-এর wg0 ফেলে দিয়েছে: $(ip -s link show wg0 | awk '/RX:/{getline; print $3}')টা packet"
mtu() { ip -o link show "$1" | grep -o 'mtu [0-9]*'; }; echo "wg0: $(mtu wg0), বাইরের তার: $(mtu v0)"
try "1420 byte, ভাঙা নিষেধ" p ping -c1 -W1 -M do -s 1392 -I 10.90.0.11 10.90.0.1
try "1421 byte, ভাঙা নিষেধ" p ping -c1 -W1 -M do -s 1393 -I 10.90.0.11 10.90.0.1
wg genkey > "$d/new"; p wg set wg0 private-key "$d/new"
try "অচেনা key দিয়ে" p ping -c1 -W1 -I 10.90.0.11 10.90.0.1
