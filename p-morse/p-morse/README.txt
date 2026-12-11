P-MORSE (offline-ready) - deploy to Firebase Hosting

1. Test locally:   cd public   then   npx serve     (or: python -m http.server 8000)
   Open http://localhost:3000 (or :8000) in Chrome. DevTools > Application > Service Workers > tick Offline > reload.
2. Install tools:  npm install -g firebase-tools
3. Log in:         firebase login
4. In this folder: firebase init hosting
      - Use an existing project (create one at console.firebase.google.com first)
      - Public directory: public
      - Single-page app: No
      - GitHub builds: No
      - Do NOT overwrite index.html or firebase.json
5. Deploy:         firebase deploy

After every change: edit CACHE_VERSION in public/service-worker.js (pmorse-v1 -> pmorse-v2 ...) then deploy again.
