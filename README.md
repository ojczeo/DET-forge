# DET-forge

A single-page Duolingo English Test practice studio. The Vue template lives in [index.html](./index.html), with styles and JavaScript modules in [assets/](./assets/). The build copies both into `dist/` for static hosting. Vue, Tailwind and PDF.js still load from their CDNs.

## Development with live reload

Run `npm run dev` and open <http://127.0.0.1:8000/>. Saving the HTML or a JavaScript or CSS file in [assets/](./assets/) refreshes connected browser tabs. This mode serves source files directly; no build or manual restart is needed. Use `HOST` and `PORT` to override the address.

## Serve with Node.js

With Node.js 22 or later and npm installed, run:

```sh
npm start
```

Open <http://127.0.0.1:8000/>. Startup builds the page first; restart after editing the source. No package installation is needed. Set `PORT` or `HOST` to change the listening address.

To build without serving, run `npm run build`. Deploy the contents of `dist/` to any static host, or run `node scripts/serve.mjs` to serve that build. A plain local HTTP server can also serve the project root without a build.

## Deploy to GitHub Pages

1. In the repository's **Settings → Pages → Build and deployment**, select **GitHub Actions** as the source.
2. Push to `main`, or manually run **Deploy DET-forge to GitHub Pages** from the Actions tab.
3. Open the deployment URL shown by the **deploy** job. No repository-name or base-path configuration is needed.

Both modes use the API endpoint configured in the app's Settings. On Pages, the default localhost endpoint refers to the visitor's computer, not GitHub. Browser storage is separate for each origin; use the JSON backup controls to move settings and practice history between them.
