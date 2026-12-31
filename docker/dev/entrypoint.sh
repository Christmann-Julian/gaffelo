#!/bin/sh
# Installe les dépendances au premier démarrage, puis quand package-lock.json change.
set -e
stamp=node_modules/.lock-installed
if ! cmp -s package-lock.json "$stamp"; then
  npm ci
  cp package-lock.json "$stamp"
fi
exec "$@"
