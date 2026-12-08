
// Firebase (Firestore + Auth) helper.
// Base64 images remain in Firestore; no Cloud Storage required.
(function () {
  const KEY_MAP = {
    muneeb_profile_name: 'profileName',
    muneeb_profile_bio: 'profileBio',
    muneeb_profile_titles: 'profileTitles',
    muneeb_profile_pic: 'profilePic',
    muneeb_uni_pic: 'uniPic',
    muneeb_about_pic: 'aboutPic',
    muneeb_projects: 'projects'
  };

  const JSON_KEYS = new Set(['profileTitles', 'projects']);

  let cache = {};
  let saveTimer = null;
  let api = null;

  // Temporary in-memory compatibility adapter.
  const memStore = {
    getItem(key) {
      const field = KEY_MAP[key];

      if (!field || cache[field] === undefined || cache[field] === null) {
        return null;
      }

      return JSON_KEYS.has(field)
        ? JSON.stringify(cache[field])
        : String(cache[field]);
    },

    setItem(key, value) {
      const field = KEY_MAP[key];
      if (!field) return;

      const next = JSON_KEYS.has(field)
        ? JSON.parse(value)
        : value;

      if (JSON.stringify(cache[field]) === JSON.stringify(next)) return;

      cache[field] = next;

      if (api && api.isSignedIn()) {
        clearTimeout(saveTimer);

        saveTimer = setTimeout(() => {
          api.saveConfig(cache).catch(error =>
            console.error('Auto-save failed:', error)
          );
        }, 1200);
      }
    },

    removeItem(key) {
      const field = KEY_MAP[key];
      if (field) delete cache[field];
    }
  };

  const cfg = window.FIREBASE_CONFIG;

  const configured =
    cfg &&
    cfg.apiKey &&
    !String(cfg.apiKey).startsWith('PASTE') &&
    window.firebase;

  if (!configured) {
    console.warn(
      'Firebase is not configured yet. Fill js/firebase-config.js'
    );

    const nope = () =>
      Promise.reject(
        new Error('Firebase is not configured. Fill js/firebase-config.js')
      );

    window.FB = {
      memStore,
      loadConfig: async () => null,
      saveConfig: nope,
      login: nope,
      logout: nope,
      onAuth: callback => callback(null),
      isSignedIn: () => false
    };

    return;
  }

  firebase.initializeApp(cfg);

  const auth = firebase.auth();
  const db = firebase.firestore();
  const DOC = db.collection('site').doc('portfolio');

  // Validate Firestore document size.
  function assertFirestoreSize(config) {
    const bytes = new TextEncoder()
      .encode(JSON.stringify(config)).length;

    const safeLimit = 850 * 1024;

    if (bytes > safeLimit) {
      throw new Error(
        `Portfolio data is ${(bytes / 1024).toFixed(0)} KB. ` +
        'Firestore document limit is 1 MiB. ' +
        'Compress or remove images so the complete portfolio is under 850 KB.'
      );
    }
  }

  api = {
    isSignedIn: () => !!auth.currentUser,

    async loadConfig() {
      const snap = await DOC.get();

      cache = snap.exists ? snap.data() : {};

      return snap.exists ? { ...cache } : null;
    },

    async saveConfig(config) {
      if (!auth.currentUser) {
        throw new Error('Please sign in first.');
      }

      const clean = JSON.parse(
        JSON.stringify(config || {})
      );

      // Includes profilePic, uniPic, aboutPic, theme and projects.
      assertFirestoreSize(clean);

      clean.updatedAt =
        firebase.firestore.FieldValue.serverTimestamp();

      await DOC.set(clean, { merge: false });

      delete clean.updatedAt;
      cache = clean;

      return clean;
    },

    login: (email, password) =>
      auth.signInWithEmailAndPassword(email, password),

    logout: () => auth.signOut(),

    onAuth: callback =>
      auth.onAuthStateChanged(callback)
  };

  window.FB = {
    memStore,
    ...api
  };
})();
