# Achievements Expo -sovellus

Expo/React Native -pohjainen "World of Warcraft" -henkinen saavutusten keräyssovellus. Käyttäjä voi selata kategorioita, katsoa suoritustilastoja ja lähettää omaa evidenssiä, jota arvioidaan kevyellä AI-tyylisellä heuristiikalla (avainsanat + vähimmäiskuvamäärä).

## Käynnistys

1. Asenna riippuvuudet:
   ```bash
   npm install
   ```

2. Käynnistä Expo-kehityspalvelin:
   ```bash
   npm start
   ```

3. Avaa sovellus Expo Go -sovelluksella (mobiilissa) tai valitse terminaalista `w` web-versiolle.

## Rakenne ja logiikka

- **App.tsx**: Kaikki sovelluslogiikka ja UI-yksityiskohdat.
  - Kategoriat esitetään pill-napeilla, joilla voi suodattaa listaa.
  - Jokainen saavutus sisältää minimi kuvamäärän, vaadittavat avainsanat sekä perustilastot (hyväksytyt käyttäjät ja kokonaiskäyttäjät).
  - Lähetys painaa "Lähetä AI-tarkistukseen". Hyväksyntä lisää suoritusmääriä, muuten palautetaan ohjaava viesti.
- **app.json** ja **babel.config.js**: Expo-konfiguraatiot.
- **tsconfig.json**: TypeScript-asetukset (tiukka tila, ei ulostuloa).
- **package.json**: Expo-skriptit (`start`, `android`, `ios`, `web`) ja riippuvuudet.

## Validointiheuristiikka

- `minImages` kertoo vaadittavan kuvien lukumäärän.
- Jokaisen saavutuksen `requiredKeywords` -lista etsii sanat käyttäjän kuvauksesta (kirjainkoko huomioimatta).
- Kun ehdot täyttyvät, status on `approved`; muuten `needs_review`. Tilastoihin lisätään hyväksytyn suorituksen verran, mutta lukua ei kasvateta yli kokonaiskäyttäjien määrän, jotta prosentit pysyvät realistisina.

## Jatkokehitysideoita

- Tallennus taustapalveluun ja oikeat käyttäjätunnukset.
- Oikea AI-kuvantunnistus ja tekstianalyysi heuristiikan sijaan.
- Push-notifikaatiot uusista saavutuksista ja kaverien edistymisestä.
- Saavutuskauppa, jossa palkintoja voi käyttää kosmeettisiin teemoihin.
