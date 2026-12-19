#!/usr/bin/env bash
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
SITE_DIR="$SCRIPT_DIR/site"
CONFIG_FILE="$SCRIPT_DIR/.ntnu-config"

DRY_RUN=false
DELETE_EXTRA=false

for arg in "$@"; do
  case "$arg" in
    -n|--dry-run)
      DRY_RUN=true
      ;;
    --delete)
      DELETE_EXTRA=true
      ;;
    -h|--help)
      echo "Bruk: ./deploy.sh [flagg]"
      echo ""
      echo "Flagg:"
      echo "  -n, --dry-run   Vis hva som ville blitt lastet opp, uten å endre noe på serveren"
      echo "  --delete        Slett filer på serveren som ikke lenger finnes i site/"
      echo "  -h, --help      Vis denne hjelpeteksten"
      exit 0
      ;;
    *)
      echo "Ukjent flagg: $arg (bruk --help for hjelp)"
      exit 1
      ;;
  esac
done

# Last inn konfigurasjon hvis den finnes
NTNU_USER=""
NTNU_HOST="login.stud.ntnu.no"

if [[ -f "$CONFIG_FILE" ]]; then
  # shellcheck disable=SC1090
  source "$CONFIG_FILE"
fi

if [[ -z "${NTNU_USER:-}" ]]; then
  read -r -p "Skriv inn ditt NTNU-brukernavn: " NTNU_USER
  if [[ -z "$NTNU_USER" ]]; then
    echo "Avbrutt: NTNU-brukernavn kan ikke være tomt."
    exit 1
  fi
  echo "Tips: Opprett .ntnu-config (se .ntnu-config.example) for å slippe å skrive brukernavn hver gang."
fi

REMOTE_DEST="${NTNU_USER}@${NTNU_HOST}:/web/folk/${NTNU_USER}/"

RSYNC_OPTS=(
  -avz
  --exclude '.DS_Store'
  --exclude 'Thumbs.db'
  --exclude '*Karakterutskrift*'
  --chmod=Du=rwx,Dg=rx,Do=rx,Fu=rw,Fg=r,Fo=r
)

if [[ "$DRY_RUN" == true ]]; then
  RSYNC_OPTS+=(--dry-run)
  echo "[TESTKJØRING] Ingen filer blir faktisk endret på serveren."
fi

if [[ "$DELETE_EXTRA" == true ]]; then
  RSYNC_OPTS+=(--delete)
fi

echo "Publiserer $SITE_DIR/ -> $REMOTE_DEST"
echo "(Du kan bli bedt om NTNU-passordet ditt hvis du ikke har satt opp SSH-nøkkel.)"
echo ""

rsync "${RSYNC_OPTS[@]}" "$SITE_DIR/" "$REMOTE_DEST"

echo ""
if [[ "$DRY_RUN" == true ]]; then
  echo "Testkjøring ferdig. Kjør ./deploy.sh uten --dry-run for å publisere."
else
  echo "Ferdig! Nettsiden din er publisert på:"
  echo "  https://${NTNU_USER}.folk.ntnu.no"
fi
