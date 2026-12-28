# Drift Wave Home Security

Marketing website, four-step quote quiz, and private staff admin portal for **Drift Wave Home Security**, backed by Cloud Firestore and Firebase Authentication.

## Publishing on GitHub Pages

1. Push this repository to GitHub (on the `main` branch).
2. In your GitHub repository, go to **Settings → Pages**.
3. Under **Build and deployment**, set **Source** to **GitHub Actions**.
4. The included workflow (`.github/workflows/deploy.yml`) automatically builds the site with the correct base path, adds `404.html` for `/admin` route reloads, and publishes to GitHub Pages on every push to `main`.

## Firebase Authorized Domains

After your site is live on GitHub Pages, add your GitHub Pages domain (for example `<username>.github.io`) in the Firebase Console:

- **Authentication → Settings → Authorized domains → Add domain**

This ensures Google Sign-In and password reset links work on the published site.

## Local Development

```bash
npm install --legacy-peer-deps
npm run dev
```

## Production Build

```bash
npm run build
npm run preview
```
