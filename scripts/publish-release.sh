#!/usr/bin/env bash

set -euo pipefail

mkdir -p dist
printf '%s' "$SIGNING_KEY_B64" | base64 --decode > "$RUNNER_TEMP/release-signing-key.pem"
printf '%s' "$CLOUD_CONFIG_JSON" > "$RUNNER_TEMP/cloud-deploy.json"
printf '{"release":"%s","repository":"%s"}\n' "$GITHUB_SHA" "$GITHUB_REPOSITORY" > dist/release.json
printf 'Prepared signed release bundle for %s\n' "$GITHUB_REPOSITORY"
