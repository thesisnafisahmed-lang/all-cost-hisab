# Gear & Circuit House hisab

Basar meal, bazar, rent ar bill er hisab rakhar website. English ar Bangla duitai ache, ar mash sesh e PDF namano jay.

Site: https://thesisnafisahmed-lang.github.io/all-cost-hisab/

## Online database chalu kora (ekbar korlei hobe)

`config.js` khali thakle data sudhu je phone ba computer e likhchen setatei thake. 4 jon eki hisab dekhte chaile Firebase (Google er free database) lagbe:

1. https://console.firebase.google.com e giye **Create a project** chapun. Google Analytics lagbe na.
2. **Authentication** > **Get started** > **Email/Password** on korun.
3. **Authentication** > **Users** > **Add user**: email `house@example.com`, ar ekta lomba password din. Ei password tai 4 jon use korbe. Password repo te likhben na.
4. **Firestore Database** > **Create database** > **Production mode**.
5. Firestore er **Rules** tab e ei repo er `firestore.rules` file er puro lekha paste kore **Publish** chapun.
6. **Project settings** > **Your apps** > web (`</>`) app add korun. `firebaseConfig` theke `apiKey`, `authDomain`, `projectId` ar `appId` niye `config.js` e boshan, tarpor commit korun.
7. **Authentication** > **Settings** > **Authorized domains** e `thesisnafisahmed-lang.github.io` add korun.

Tarpor site e password diye dhukun, ar niche **Restore from backup** chepe purono hisab er backup file ta din.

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
