#!/usr/bin/env bash
# দুটো নকল computer আর একটা আসল nftables firewall, root ছাড়াই। আপনার যন্ত্রের network ছোঁয় না।
# চালান: bash firewall_lab.sh      (Linux, nft আর python3 লাগবে)
set -euo pipefail
[ "${1:-}" = inner ] || exec unshare --user --map-root-user --net --mount bash "$(realpath "$0")" inner
trap 'kill $(jobs -p) 2>/dev/null || true' EXIT
ip link set lo up
unshare --net sleep 60 & C=$!; sleep .3
ip link add srv type veth peer name cli netns $C
ip addr add 10.9.0.1/24 dev srv; ip link set srv up
in_c() { nsenter --net=/proc/$C/ns/net "$@"; }
in_c ip addr add 10.9.0.2/24 dev cli; in_c ip link set cli up
for p in 22 443 5432; do python3 -c "
import socket; s=socket.create_server(('0.0.0.0',$p))
while 1: c,_=s.accept(); c.send(b'hello'); c.close()" & done; sleep .5
try() { in_c python3 - "$@" <<'P'
import socket, sys
for p in map(int, sys.argv[1:]):
    s = socket.socket(); s.settimeout(.6)
    try: s.connect(("10.9.0.1", p)); r = "খোলা"
    except ConnectionRefusedError: r = "বন্ধ (RST এলো)"
    except OSError: r = "চুপ (drop)"
    print(f"  client -> {p}: {r}")
P
}
echo "১. Firewall নেই"; try 22 443 5432 8080
nft -f - <<'N'
table inet f { chain in { type filter hook input priority 0; policy drop;
  ct state established,related accept
  iif lo accept
  tcp dport 443 accept
  tcp dport 22 counter reject with tcp reset
  counter
  }
}
N
echo "২. Default-deny, শুধু 443 খোলা, 22-এ reject"; try 22 443 5432 8080
echo "৩. Counter কী বলে"; nft list chain inet f in | grep counter
