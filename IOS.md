# 60 Seconds for iPhone og iPad

Prosjektet bruker Capacitor 8 og Swift Package Manager. Appen inneholder spillet lokalt. Kjør `npm ci` og `npm run sync` med Node 24 før du åpner ios/App/App.xcodeproj. Oppdater native tilpasninger i prepare.mjs når spillkoden endres.

## Test uten egen Mac

Åpne [iOS Simulator](https://github.com/tbsolli/60secondsgame/actions/workflows/ios.yml) i GitHub. Kjøringen lager en usignert simulatorapp og skjermbilder. ZIP-en kan ikke installeres på en fysisk telefon. Kjøringen bruker ingen Apple-nøkler.

## Før TestFlight

1. Fullfør medlemskap i Apple Developer Program. Bekreft navn og registrer en eksplisitt App ID med identifikatoren `io.github.tbsolli.sixtyseconds` hvis den er ledig.
2. Opprett appen i App Store Connect med samme identifikator, språk norsk bokmål og et ledig navn. Velg en unik SKU, for eksempel SIXTYSECONDSIOS01.
3. Konfigurer en separat, beskyttet utgivelsesjobb med distribusjonssertifikat, App Store-profil og App Store Connect-tilgang. Bruk kun krypterte hemmeligheter og manuell godkjenning. Ingen signeringsfiler i Git. Øk byggenummeret før hver opplasting.
4. Arkiver for fysisk iOS-enhet med en støttet Xcode-versjon. Valider og last opp til TestFlight. Test på ekte iPhone og iPad med flymodus, lyd, vibrasjon, delingsmeny, liggende visning og gjenåpning etter bakgrunn. Kontroller at en avbrutt deling ikke sender noe.
5. Kontroller personvernerklæring, kontaktinformasjon, krypteringsspørsmål, aldersgrense, rettigheter og skjermbilder før innsending. Testerne må vite at PWA-rekorder ikke importeres.

## Forslag til butikktekst

**60 Seconds**
Seks spill på ett minutt

Hvor mange riktige klarer du før klokken stopper? Treff lynet, husk mønsteret eller løs en tallrekke. Velg én av fem disipliner, eller prøv Mixed der oppgaven skifter hvert tiende sekund.

Hold serien i gang for å få opptil fem ganger så mange poeng. Samle XP, lås opp nye farger og prøv dagens utfordring. Etter runden kan du dele et resultatkort eller utfordre en venn med en lenke til nettspillet.

Spill uten konto og uten nett. Rekorder og progresjon lagres på enheten.

- Kategori: Spill, Hjernetrim
- Søkeord: refleks,hukommelse,hoderegning,logikk,presisjon,reaksjon,utfordring
- Personvern: https://tbsolli.github.io/60secondsgame/privacy.html
- Brukerstøtte: https://tbsolli.github.io/60secondsgame/privacy.html#hjelp

## English App Store draft

**60 Seconds**
Six modes. One minute.

How many can you get right before time runs out? Tap the lightning bolt, repeat a pattern or solve a number sequence. Pick one of five challenges or play Mixed to switch modes every ten seconds.

Keep your streak going to earn up to five times the points. Collect XP, unlock neon colors and take on the daily challenge. Share a scorecard or send a friend a link to beat your score in the web game.

Play offline without an account. Your progress stays on your device.

- Keywords: reflex,memory,math,logic,precision,reaction,puzzle,challenge
- Privacy: https://tbsolli.github.io/60secondsgame/privacy-en.html
- Support: https://tbsolli.github.io/60secondsgame/privacy-en.html#help
