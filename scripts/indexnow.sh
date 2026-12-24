#!/bin/bash
# Tells Bing and the other IndexNow engines which auxite.io pages changed.
# Run after a deploy: scripts/indexnow.sh /en/blog/auxite-key-facts /en/fees
# The key is public by design; it is served from the site root.
KEY=b3933780fd23528d893c18f90dc313d0
[ $# -gt 0 ] || { echo "usage: $0 /path [/path ...]"; exit 1; }
urls=$(printf '"https://auxite.io%s",' "$@")
curl -sS -w 'HTTP %{http_code}\n' https://api.indexnow.org/indexnow \
  -H 'Content-Type: application/json; charset=utf-8' \
  -d "{\"host\":\"auxite.io\",\"key\":\"$KEY\",\"urlList\":[${urls%,}]}"
