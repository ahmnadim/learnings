#!/usr/bin/env bash
# Docker ছাড়া হাতে একটা "container": namespace, আলাদা hostname, process আর network। Linux লাগে, root লাগে না।
# চালান: bash mini_container.sh
set -euo pipefail
if [ "${1:-}" != inside ]; then
  echo "বাইরে:  uid=$(id -u)  process=$(ls -d /proc/[0-9]* | wc -l)টা  network=$(ls /sys/class/net | wc -l)টা interface"
  exec unshare --user --map-root-user --pid --fork --mount --uts --net --ipc --cgroup bash "$(realpath "$0")" inside
fi
hostname mini; mount -t proc proc /proc; mount -t tmpfs none /mnt
echo "ভেতরে:  uid=$(id -u)  process=$(ls -d /proc/[0-9]* | wc -l)টা  interface=$(tail -n +3 /proc/net/dev | cut -d: -f1 | xargs)  hostname=$(hostname)  আমি PID $$"
echo "বাইরের চোখে এই root: $(awk '{print "ভেতরের uid "$1" = বাইরের uid "$2}' /proc/self/uid_map)"
if date -s "2030-01-01" >/dev/null 2>&1; then echo "ঘড়ি বদলানো গেল"; else echo "ঘড়ি বদলানো গেল না: এই root আসল root নয়"; fi
echo "kernel তবু একটাই: $(uname -r)"
