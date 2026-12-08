# Firebase-connected portfolio


## Firebase configuration already added
- Firebase project: `portfolio-90a23`
- Web app config: `js/firebase-config.js`
- Firestore document: `site/portfolio`
- Admin login: Firebase Authentication Email/Password
- Firestore rules: `firestore.rules`

## Important: set the admin email in rules
`muneebsatti447@gmail.com`
with the exact email of the admin user created under Firebase Console > Authentication > Users.

Do not use open write rules such as `allow write: if true`.

## One-time migration of existing portfolio data
1. Deploy this folder to Vercel (keep the existing image/assets folders).
2. Open `https://YOUR-VERCEL-DOMAIN/migrate.html`.
3. Sign in with the Firebase Auth admin email and password.
4. Click **Scan**. Check that all old projects appear in the list.
5. Click **Firebase mein migrate karo** once. Wait for the success message.
6. Open the homepage and `admin.html`; confirm all projects, profile, education and theme appear.
7. Do not delete `js/project_data.js` or `migrate.html` until this verification is complete. Keep a backup ZIP.

Then paste the copied JSON into the migration page before clicking Scan.

If you want to upload new images inside Admin Panel:
2. Create the default bucket.


## Deploy Firebase rules
After replacing the admin email, run from the project root:
`firebase deploy --only firestore:rules,firestore:indexes`

## Files removed from the old architecture


Images are retained as Base64 data URLs in Firestore. Cloud Storage is not used, so no Storage bucket or Blaze upgrade is required. Firestore documents have a 1 MiB maximum; this app enforces an 850 KB safety limit for the combined portfolio document.
