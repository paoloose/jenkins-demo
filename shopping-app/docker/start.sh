#!/bin/sh
set -eu

web_root=/usr/share/nginx/html
environment=${SHOPPING_ENV:-DEV}
case "$environment" in
    DEV|QA|PROD) ;;
    *) echo "SHOPPING_ENV must be DEV, QA, or PROD" >&2; exit 1 ;;
esac
sed -i "s|<meta name=\"shopping-environment\" content=\"[^\"]*\">|<meta name=\"shopping-environment\" content=\"$environment\">|" "$web_root/index.html"

catalog_file=$(mktemp "$web_root/catalog.XXXXXX")
trap 'rm -f "$catalog_file"' EXIT

PGCONNECT_TIMEOUT=5 psql -X -qAt -v ON_ERROR_STOP=1 \
    -f /usr/local/share/shopping-app/export-catalog.sql > "$catalog_file"
chmod 644 "$catalog_file"
mv "$catalog_file" "$web_root/catalog.json"

exec "$@"
