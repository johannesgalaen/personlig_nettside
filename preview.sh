#!/usr/bin/env bash
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
SITE_DIR="$SCRIPT_DIR/site"
PORT="${1:-8000}"
URL="http://localhost:${PORT}"

if [[ ! -d "$SITE_DIR" ]]; then
  echo "Feil: Finner ikke mappen $SITE_DIR"
  exit 1
fi

echo "Starter lokal forhåndsvisning av nettsiden..."
echo "Adresse: $URL"
echo ""
echo "Tips:"
echo "  - Lagre endringer i site/ og trykk Cmd+R i nettleseren for å se dem."
echo "  - Trykk Ctrl+C i dette vinduet for å stoppe serveren."
echo ""

# Åpne i standard nettleser på Mac etter et lite øyeblikk
(sleep 1 && open "$URL") &

python3 -m http.server "$PORT" --directory "$SITE_DIR"
