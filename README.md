# 🍳 Reseptori

Yhteinen reseptikirja sinulle ja puolisollesi. Reseptori on moderni web-sovellus, joka mahdollistaa reseptien jakamisen ja hallinnan kahdelle käyttäjälle.

## ✨ Ominaisuudet

- 🔐 **Turvallinen kirjautuminen** Google-tilin kautta
- 📱 **PWA-tuki** - asenna sovellus puhelimeen tai tietokoneelle
- 🍽️ **Reseptien hallinta** - lisää, muokkaa ja poista reseptejä
- 🔍 **Haku** - etsi reseptejä nimen, kategorian tai ainesosien perusteella
- 👥 **Jaetut reseptit** - kumpikin sallittu käyttäjä voi muokata ja poistaa mitä tahansa reseptiä
- ⏱️ **Ajanhallinta** - tallenna valmistus- ja kypsennysajat
- 📝 **Yksityiskohtaiset ohjeet** - ainesosat ja vaiheittaiset ohjeet
- 🏷️ **Kategoriat** - järjestä reseptit kategorioittain
- 🛒 **Kauppalista** - lisää reseptin ainekset Paperin jaettuun Kauppalista-muistiinpanoon
- 📄 **Markdown-vienti ja -tuonti** - vie koko kirja tiedostoon tai tuo reseptejä takaisin

## 🚀 Teknologiat

- **Frontend**: Next.js 16, React 19, TypeScript
- **UI**: Chakra UI v3
- **Backend**: Firebase (Authentication, Firestore)
- **PWA**: Service Worker, Web App Manifest
- **Deployment**: Docker, Cloud Run (GCP-projekti `celssi`, alue `europe-north1`)

## 🛠️ Kehitysympäristö

### Vaatimukset

- Node.js 20+
- npm tai yarn
- Firebase-projekti

### Asennus

1. Kloonaa repositorio:

```bash
git clone git@github.com:Celssi/reseptori.git
cd reseptori
```

2. Asenna riippuvuudet:

```bash
npm install
```

3. Käynnistä kehityspalvelin:

```bash
npm run dev
```

4. Avaa selaimessa: [http://localhost:3000](http://localhost:3000)

### Skriptit

- `npm run dev` - Käynnistä kehityspalvelin
- `npm run build` - Rakenna tuotantoversio
- `npm run start` - Käynnistä tuotantopalvelin
- `npm run format` - Formatoi koodi Prettierillä
- `npm run format:check` - Tarkista koodin formatointi
- `npm test` - Aja yksikkötestit
- `npm run doctor` - React Doctor -tarkistus

## 🔧 Konfigurointi

### Firebase

Sovellus käyttää Firebase-palveluita autentikointiin ja tietojen tallentamiseen. Firebase-konfiguraatio löytyy tiedostosta `src/lib/firebase.ts`.

### Sallitut käyttäjät

Sovellus on rajoitettu vain tietyille käyttäjille. Sallitut osoitteet tulevat `NEXT_PUBLIC_ALLOWED_EMAILS`-muuttujasta. Synkronoi Firestore-säännöt komennolla `npm run sync-firestore-rules` ennen `firebase deploy --only firestore:rules`.

Kumpikin sallittu käyttäjä voi muokata ja poistaa kenen tahansa lisäämän reseptin. Firestore-säännöt vastaavat tätä jaettua kirjaa.

### Kauppalista (Paperi)

**Lisää kauppalistaan** kirjoittaa valitut ainekset Paperin jaettuun muistiinpanoon, jonka otsikko on `Kauppalista`. Saman aineksen määrät lasketaan yhteen, jos yksikkö ja nimi ovat samat ja rivi on vielä ostamatta.

Kirjoitus tehdään palvelimella (`/api/shopping-list`) Admin SDK:lla. Reseptorin palvelutili tarvitsee roolin `roles/datastore.user` projektissa `paperi-d7ef4`. Paikallisesti samat oikeudet tarvitsee `GOOGLE_APPLICATION_CREDENTIALS`-avaimen tili.

### Markdown-tuonti

**Tuo reseptit** lukee saman muodon, jonka **Vie reseptit** kirjoittaa. Riittää myös osajoukko:

- `## Kategoria` (valinnainen)
- `### Reseptin nimi`
- `**Annokset:**`, `**Valmistusaika:**`, `**Kypsennysaika:**`
- `**Ainekset:**` ja viivaluettelo, `**Valmistus:**` ja numeroitu lista
- moniosaisissa resepteissä `**Osat:**` ja `#### Osan nimi`
- `**Muistiinpanot:**`

Tuonti luo uudet reseptit. Se ei päivitä olemassa olevia.

### PWA

Sovellus tukee Progressive Web App -ominaisuuksia:

- Web App Manifest (`public/manifest.json`)
- Service Worker (`public/sw.js`)
- Asennus puhelimeen tai tietokoneelle

Offline-tila on rajallinen. Aiemmin avattu sivu voidaan näyttää välimuistista, mutta reseptien lataus, tallennus ja haku tarvitsevat verkkoyhteyden. Ilman verkkoa näytetään `offline.html`.

## 📱 Käyttö

1. **Kirjautuminen**: Kirjaudu sisään Google-tilillä
2. **Reseptien selaaminen**: Selaa kaikkia reseptejä etusivulla
3. **Haku**: Käytä hakukenttää löytääksesi tiettyjä reseptejä
4. **Uuden reseptin lisääminen**: Klikkaa "Lisää Resepti" -painiketta
5. **Reseptin muokkaaminen**: Klikkaa kynä-ikonia reseptikortissa
6. **Reseptin katsominen**: Klikkaa reseptikorttia nähdäksesi täydet tiedot
7. **Vienti ja tuonti**: Avaa profiili käyttäjävalikosta ja vie reseptit Markdown-tiedostoon tai tuo ne takaisin

## 🔒 Tietoturva

- Kaikki tiedot tallennetaan Firebase Firestoreen
- Firestore-säännöt rajoittavat pääsyn vain sallituille käyttäjille
- Autentikointi hoidetaan Firebase Authenticationin kautta
- HTTPS-yhteys kaikessa liikenteessä

## 📄 Lisenssi

Tämä projekti on yksityiskäyttöön tarkoitettu sovellus.

## 🤝 Kehittäjät

Kehitetty käyttäen samoja arkkitehtuurisia ratkaisuja kuin Paperi ja Salisiili -sovellukset.
