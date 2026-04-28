# Aduge Mane (Web)

Angular + PWA version of **Aduge Mane**, a personal recipe book. **On Chrome or Edge (desktop)** you choose a **`recipes.json` file** once via the browser’s file picker; that file on disk is the source of truth—reads and writes go there (no cloud sync). Copy that file to Google Drive whenever you want a backup. Browsers **without** the File System Access API fall back to **`localStorage`** (`aduge-mane-recipes-v1`). After saves, the app still shows a short **backup reminder** toast (no Drive API or OAuth).

This project was generated using [Angular CLI](https://github.com/angular/angular-cli) version 19.2.24.

## What this app includes

- Welcome flow, home, recipe list, detail, add/edit forms.
- Seed recipes (parity with the Flutter seeds).
- **Classic blue** theme (aligned with the mobile/web design direction).
- **PWA**: installable, offline-capable via the Angular service worker (`ngsw`).
- **File-backed storage** (desktop Chrome/Edge): pick `recipes.json`; optional legacy browser-only storage elsewhere.
- Post-save backup hints (toast-style).

## Tech stack

- Angular **19** (standalone components, routing, SCSS)
- `@angular/pwa` (manifest, icons, service worker)

## Development server

To start a local development server, run:

```bash
ng serve
```

Once the server is running, open your browser and navigate to `http://localhost:4200/`. The application will automatically reload whenever you modify any of the source files.

## Code scaffolding

Angular CLI includes powerful code scaffolding tools. To generate a new component, run:

```bash
ng generate component component-name
```

For a complete list of available schematics (such as `components`, `directives`, or `pipes`), run:

```bash
ng generate --help
```

## Building

To build the project run:

```bash
ng build
```

This will compile your project and store the build artifacts in the `dist/` directory. By default, the production build optimizes your application for performance and speed.

## GitHub Pages ([deepakdj7/aduge-mane](https://github.com/deepakdj7/aduge-mane))

The **`gh`** build sets `baseHref` to **`/aduge-mane/`** so the live site matches GitHub **project Pages** at:

**https://deepakdj7.github.io/aduge-mane/**

### Deploy steps

1. Push this project to **[deepakdj7/aduge-mane](https://github.com/deepakdj7/aduge-mane)** (repository root or a subfolder—keep paths consistent with your CI if you use one).
2. In the repo on GitHub: **Settings → Pages**, choose your source (for example deploy from the **`gh-pages`** branch, or **GitHub Actions**).
3. Produce the static site:

   ```bash
   npm run build:gh
   ```

4. Publish **everything inside** **`dist/aduge-mane/browser/`** as the site root for that Pages deployment (not the parent `dist/` folders).

The **`build:gh`** script copies **`index.html`** to **`404.html`** so Angular routes work when users refresh or open deep links. The built `index.html` includes `<base href="/aduge-mane/">`, so scripts, assets, and the PWA keep working under the project path.

### If your repo name changes

Edit **`angular.json`** → `projects.aduge-mane-web.architect.build.configurations.gh` → **`baseHref`** to `/<your-repo-name>/`, then rebuild with `npm run build:gh`.

## Running unit tests

To execute unit tests with the [Karma](https://karma-runner.github.io) test runner, use the following command:

```bash
ng test
```

## Running end-to-end tests

For end-to-end (e2e) testing, run:

```bash
ng e2e
```

Angular CLI does not come with an end-to-end testing framework by default. You can choose one that suits your needs.

## Additional Resources

For more information on using the Angular CLI, including detailed command references, visit the [Angular CLI Overview and Command Reference](https://angular.dev/tools/cli) page.
