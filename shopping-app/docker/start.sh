#!/bin/sh
set -eu

web_root=/usr/share/nginx/html
catalog_file=$(mktemp "$web_root/catalog.XXXXXX")
trap 'rm -f "$catalog_file"' EXIT

PGCONNECT_TIMEOUT=5 psql -X -qAt -v ON_ERROR_STOP=1 \
    -f /usr/local/share/shopping-app/export-catalog.sql > "$catalog_file"
chmod 644 "$catalog_file"
mv "$catalog_file" "$web_root/catalog.json"

exec "$@"
