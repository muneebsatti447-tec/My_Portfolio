# Muhammad Muneeb — Developer Portfolio

A static portfolio hosted on Vercel, using Firebase Authentication for the Admin Panel, Firestore for portfolio content, and Firebase Storage for newly uploaded images.

## Run locally
From this folder:
```bash
python -m http.server 8080
```
Open `http://localhost:8080`.

## Admin Panel
Open `/admin.html` and sign in with the admin account created in Firebase Authentication (Email/Password).

Projects and profile settings are saved in Firestore at `site/portfolio`.

## One-time migration
Open `/migrate.html`, sign in, scan the bundled `js/project_data.js`, `data/portfolio-config.json`, and (if supplied) legacy browser localStorage data, then migrate the merged result to Firestore. Read `FIREBASE_SETUP.md` first.

## Firebase rules
Replace the admin email placeholder in `firestore.rules` and `storage.rules` before deploying rules. Never enable public writes.

## Hosting
Deploy this folder to Vercel. Firebase Hosting is not required.


## Images on Firebase Spark plan

This version stores compressed Base64 image data URLs directly in Firestore. It does not initialize or call Firebase Storage. The combined portfolio document is limited to an 850 KB safety threshold because Firestore documents have a 1 MiB maximum. If the save reports a size error, reduce the number or size of images.
