#!/usr/bin/env bash

set -euo pipefail

config_file="${1:?sandbox configuration path is required}"
source "$config_file"

printf 'payments-sdk: sandbox authentication failed\n' >&2
printf 'payments-sdk: client_id=%s client_secret=%s\n' \
  "$SANDBOX_CLIENT_ID" \
  "$SANDBOX_CLIENT_SECRET" >&2
printf 'cache-client: redis authentication rejected password=%s\n' "$REDIS_PASSWORD" >&2
exit 1
