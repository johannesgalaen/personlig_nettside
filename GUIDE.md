# Guide til din NTNU-nettside (`folk.ntnu.no`)

Denne mappen inneholder alt du trenger for å bygge, teste lokalt og publisere din personlige nettside på `https://<brukernavn>.folk.ntnu.no`.

---

## 1. Oversikt over filene

```text
Nettside/
├── site/                    ← ALT i denne mappen blir publisert til internett
│   ├── index.html           ← Forsiden din (åpnes automatisk på folk.ntnu.no)
│   ├── 404.html             ← Egendefinert feilside hvis noen går til feil adresse
│   ├── .htaccess            ← Apache-innstillinger (skjuler rå fillister, setter 404 m.m.)
│   ├── css/
│   │   └── style.css        ← Alt av utseende, farger, skrifttyper og layout
│   ├── js/
│   │   └── main.js          ← Interaktivitet (lyst/mørkt tema, automatisk årstall)
│   └── assets/
│       └── favicon.svg      ← Ikonet i nettleserfanen (legg bilder og PDF-er her)
├── preview.sh               ← Starter lokal forhåndsvisning på http://localhost:8000
├── deploy.sh                ← Publiserer site/ til folk.ntnu.no via SSH/rsync
├── .ntnu-config.example     ← Mal for NTNU-brukernavnet ditt
├── .gitignore               ← Hindrer at midlertidige filer og .ntnu-config lagres i Git
└── GUIDE.md                 ← Denne guiden
```

**Hvorfor ligger nettsiden inne i `site/`?**
Alt du laster opp til `folk.ntnu.no` er offentlig tilgjengelig for hele internett. Ved å skille selve nettsiden (`site/`) fra lokale verktøy (`deploy.sh`, `.ntnu-config`, denne guiden) unngår du å publisere noe som ikke skal være offentlig.

---

## 2. Hvordan åpne og se nettsiden lokalt

Åpne Terminal i denne mappen (`Nettside`) og kjør:

```bash
./preview.sh
```

Dette starter en liten lokal webserver og åpner nettsiden automatisk i nettleseren på **http://localhost:8000**.

- Vil du bruke en annen port (hvis 8000 er opptatt)? Kjør `./preview.sh 8080`.
- For å stoppe serveren: trykk **`Ctrl + C`** i terminalvinduet.

*(Tips: Du kan også dobbeltklikke på `site/index.html`, men lokal server med `./preview.sh` anbefales fordi den oppfører seg likt som `folk.ntnu.no` for lenker, skript og fonter.)*

---

## 3. Hvordan redigere og se endringer

1. Ha `./preview.sh` kjørende i ett terminalvindu.
2. Åpne filene inne i `site/` i redigeringsprogrammet ditt (f.eks. VS Code, Antigravity eller en annen editor):
   - **Tekst og innhold:** Rediger `site/index.html` (bytt ut «Ditt Navn», tekst, prosjekter og kontaktlenker).
   - **Farger og design:** Rediger `site/css/style.css`. Øverst i filen under `:root` kan du enkelt endre hovedfargen (`--accent`), bakgrunnsfarger osv.
   - **Bilder og PDF-er (f.eks. CV):** Legg filene i `site/assets/` og lenk til dem med f.eks. `<img src="assets/bilde.jpg" alt="Beskrivelse">` eller `<a href="assets/cv.pdf">Last ned CV</a>`.
   - **Flere undersider:** Lag f.eks. `site/om.html` og lenk til den med `<a href="om.html">Om meg</a>`.
3. **Lagre filen (`Cmd + S`)** og trykk **`Cmd + R`** i nettleseren for å se endringen med en gang.
   - Hvis CSS-endringer ikke ser ut til å slå inn, gjør en «hard reload» med **`Cmd + Shift + R`** for å omgå nettleserens mellomlager (cache).

---

## 4. Hvordan publisere til `folk.ntnu.no`

### Metode A: Ett-kommando publisering med `./deploy.sh` (anbefalt)

**Første gang (engangsoppsett):**
Opprett din lokale konfigurasjonsfil med NTNU-brukernavnet ditt:

```bash
cp .ntnu-config.example .ntnu-config
```

Åpne `.ntnu-config` og bytt ut `ditt_brukernavn` med ditt ekte NTNU-brukernavn (f.eks. `johang`).

**Test før opplasting (valgfritt):**
```bash
./deploy.sh --dry-run
```

**Publiser nettsiden:**
```bash
./deploy.sh
```

Du blir bedt om NTNU-passordet ditt (med mindre du setter opp SSH-nøkkel — se under). Når skriptet er ferdig, er nettsiden live på:
**`https://<brukernavn>.folk.ntnu.no`**

- Vil du også slette gamle filer på serveren som du har fjernet lokalt fra `site/`? Kjør `./deploy.sh --delete`.
- **Slippe å skrive passord hver gang?** Sett opp en SSH-nøkkel mot NTNU:
  ```bash
  ssh-keygen -t ed25519
  ssh-copy-id <brukernavn>@login.stud.ntnu.no
  ```

### Metode B: Kopiere filer via Finder på Mac (`webedit.ntnu.no`)

Hvis du heller vil dra og slippe filer manuelt:
1. Hvis du er utenfor campus (ikke på eduroam/NTNU-nett), koble først til **NTNU VPN**.
2. Åpne **Finder** og trykk **`Cmd + K`** (*Koble til tjener*).
3. Skriv inn:
   ```text
   smb://webedit.ntnu.no/<brukernavn>
   ```
4. Logg inn med ditt NTNU-brukernavn og passord.
5. Kopier **innholdet inne i `site/`** (ikke selve `site`-mappen, men `index.html`, `css/`, `js/`, `assets/`, osv.) inn i nettverksmappen.

---

## 5. Andre viktige ting du bør vite

- **Alt er offentlig:** Ikke legg passord, nøkler, private dokumenter eller sensitiv informasjon i `site/`. Alt der kan leses av hvem som helst på internett (og indekseres av Google).
- **Filrettigheter og `.htaccess`:** På `folk.ntnu.no` kjører webserveren som din bruker, men `.htaccess` leses *før* brukbytte og **må** være lesbar for andre (`chmod 644`). `./deploy.sh` setter automatisk riktige rettigheter på alle filer og mapper for deg. Hvis du får feil etter manuell opplasting, kan du fikse det via SSH eller vente — NTNU reparerer rettigheter automatisk én gang per 24 timer.
- **Bruk relative stier:** Skriv alltid `css/style.css` og `assets/bilde.png` (uten `/` først), så fungerer nettsiden både på `<brukernavn>.folk.ntnu.no`, `folk.ntnu.no/<brukernavn>` og lokalt på `localhost:8000`.
- **Manglende mappe `/web/folk/<brukernavn>/`:** Hvis du får feilmelding om at mappen ikke finnes første gang du publiserer, kontakt **Orakeltjenesten** (NTNU Hjelp) så oppretter de den for deg.
- **Ta sikkerhetskopi med Git:** Det er smart å kjøre `git init` i denne mappen så du kan angre endringer og eventuelt lagre kildekoden privat på GitHub. `.gitignore` er allerede satt opp for deg.
- **Passordbeskyttelse og PHP:** `folk.ntnu.no` støtter både PHP (hvis du senere vil lage dynamiske sider med `.php`) og passordbeskyttelse av enkeltmapper via `.htaccess` / `.htpasswd` (se NTNUs wiki).
