<p align="center"><img src="docs/icon.png" width="96" alt="60 Seconds-spillikon"></p>

# 60 Seconds

**60 sekunder. Seks moduser. Én ny rekord.**

**[▶ Spill nå](https://tbsolli.github.io/60secondsgame/)** · [Utvikling](#utvikling) · [iOS](IOS.md) · [Alle prosjekter](https://tbsolli.github.io/)

Mobil hjernetrim med raske runder, kombopoeng, daglige mål og vennedueller.

| Modus | Modus | Modus |
| --- | --- | --- |
| Reflex | Memory | Numbers |
| Logic | Precision | Mixed |

Du har 60 sekunder per runde etter nedtellingen.
På iOS kan du bruke Safari og velge Del → Legg til på Hjem-skjermen.

## Dette får du i v1.2.0

- Final Rush dobler poeng de siste fem sekundene av hver runde.
- Snittid omfatter riktige oppgaver. Visning av Memory-sekvenser er unntatt.
- Karakterene D til S+ kombinerer poeng og treffprosent med egne terskler for hver modus. Endring siden sist bruker siste lagrede runde i samme modus blant de 30 siste rundene.
- Velg norsk eller engelsk i menyen.
- Mixed bytter hvert tiende sekund. Fem kategorier og en ekstra sprint.
- Combo gir opptil ×5. En bom nullstiller multiplikatoren.
- Daglige mål følger lokal dato. Ukas utfordring skifter mandag.
- Statistikk, rekorder, temaer og XP lagres i nettleseren. Sletting av nettstedsdata sletter progresjonen.
- Vennedueller deler modus, startverdi for tilfeldig oppgavevalg og poeng i URL-fragmentet. Oppgaver tilpasses prestasjonen. Resultatet er selvrapportert og kan endres av avsenderen.
- Ingen konto, sentral resultatliste eller synkronisering mellom enheter.

## Utvikling

Kjør `python -m http.server 3000 --directory docs` og åpne localhost på port 3000.
Kjør `python test.py` med Python Playwright og Chromium installert.
Testene bruker simulert tid og midlertidig nettleserlagring.

GitHub Pages publiserer fra main, mappen docs. Ved ny versjon oppdateres
versjonen i game.js og cacheName i sw.js. Legg nye statiske ressurser i files.
Kontroller Meny → Update game samt frakoblet oppstart etter publisering.
