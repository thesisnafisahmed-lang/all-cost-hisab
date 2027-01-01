# Gear & Circuit House hisab

Basar meal, bazar, rent ar bill er hisab rakhar website. English ar Bangla duitai ache, ar mash sesh e PDF namano jay.

Site: https://thesisnafisahmed-lang.github.io/all-cost-hisab/

## 60% meal rule

Meal er ghore number, `off` ba `home` lekha jay. `off` mane oi din ranna hoyni, tai din ta sobar mash theke bad. `home` sudhu oi jon er mash theke bad. Baki din x 2 bela er 60% er kom khele jotota kom, totota penalty meal hishebe jog hoy (mash er sesh din theke).

## Online database

Data Firebase project `gear-circuit-hisab` e thake (free Spark plan, Mumbai server). Setting `config.js` e boshano ache.

- **Login:** 4 jon eki password use kore. User ta `house@example.com`, ar password sudhu Firebase e ache. Repo te password likhben na.
- **Password bodlate:** Firebase console > Authentication > Users e user ta muche notun password diye abar add korun. Hisab muche jabe na.
- **Ke dhukte parbe:** `firestore.rules` onujayi sudhu ei login. Notun account khola bondho kora ache.

`apiKey` public thakle somossa nei. Data ke rokkha kore password ar `firestore.rules`.

## Sabdhan

Ei repo public. Backup file (`hisab-backup-*.json`) ekhane upload korben na.

## File gula

| File | Kaj |
| --- | --- |
| `index.html` | Puro site |
| `storage.js` | Data save, login, backup |
| `config.js` | Firebase setting |
| `firestore.rules` | Ke data dekhte ar likhte parbe |
