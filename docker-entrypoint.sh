#!/bin/sh
set -e

# Default PORT for local if missing
export PORT="${PORT:-8080}"

# Runtime config: ORKIO_API_BASE must be https://<backend-domain>
API_BASE="${ORKIO_API_BASE:-}"

case "$API_BASE" in
  http://*|https://*) ;;
  "")
    API_BASE=""
    ;;
  *)
    API_BASE="https://$API_BASE"
    ;;
esac

cat > /usr/share/nginx/html/config.js <<EOF
window.__ORKIO_CONFIG__ = {
  API_BASE: "${API_BASE}"
};
EOF

# Render nginx.conf with PORT
envsubst '$PORT' < /etc/nginx/conf.d/default.conf > /tmp/default.conf
mv /tmp/default.conf /etc/nginx/conf.d/default.conf

exec nginx -g 'daemon off;'
