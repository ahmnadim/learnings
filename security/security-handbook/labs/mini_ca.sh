#!/usr/bin/env bash
# নিজের ছোট certificate authority: root -> intermediate -> server, তারপর চেনা ৪টা ভুল।
# সব অস্থায়ী folder-এ, শেষে মুছে যায়। লাগে: openssl 3
set -euo pipefail
d=$(mktemp -d); trap 'rm -rf "$d"' EXIT; cd "$d"
newkey() { openssl genpkey -algorithm EC -pkeyopt ec_paramgen_curve:P-256 -out "$1.priv" 2>/dev/null; }
sign() { # নাম, কার সই, দিন, extension
  newkey "$1"; openssl req -new -key "$1.priv" -subj "/CN=$1" -out "$1.csr"
  openssl x509 -req -in "$1.csr" -CA "$2.crt" -CAkey "$2.priv" -days "$3" -extfile <(printf '%b' "$4") -out "$1.crt" 2>/dev/null; }
check() { printf '%-34s ' "$1"; shift; { openssl verify "$@" 2>&1 || true; } | grep -oE 'OK$|error [0-9]+ .*' | head -1 | sed -E 's/ at [0-9]+ depth lookup//'; }

newkey root; openssl req -x509 -key root.priv -subj "/CN=Lab Root" -days 3650 -addext "keyUsage=critical,keyCertSign,cRLSign" -out root.crt
sign intermediate root 365 "basicConstraints=critical,CA:TRUE,pathlen:0\nkeyUsage=critical,keyCertSign"
sign shop.example intermediate 47 "subjectAltName=DNS:shop.example\nextendedKeyUsage=serverAuth"
check "সব ঠিক" -CAfile root.crt -untrusted intermediate.crt -verify_hostname shop.example shop.example.crt
check "intermediate পাঠাতে ভুলেছে" -CAfile root.crt shop.example.crt
check "অন্য নাম" -CAfile root.crt -untrusted intermediate.crt -verify_hostname pay.example shop.example.crt
check "৬০ দিন পরে" -attime $(($(date +%s) + 60 * 86400)) -CAfile root.crt -untrusted intermediate.crt shop.example.crt
sign evil.example shop.example 30 "subjectAltName=DNS:evil.example"
check "server certificate দিয়ে সই" -CAfile root.crt -untrusted <(cat intermediate.crt shop.example.crt) evil.example.crt
