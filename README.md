# CodeVault

A personal code snippet library built with React, TypeScript, Vite, Tailwind CSS, Lucide and Prism.

## Run locally

Install Node.js 22.12 or later, then run these commands in the project directory.

```sh
npm install
npm run dev
```

Open the local URL printed by Vite. To check the production build and automated tests:

```sh
npm test
npm run build
npm run preview
```

## Using the library

Create snippets from the dashboard or library. Click a snippet title or code preview to view, edit, copy or delete it. Categories and tags are comma-separated in the editor. Search, language, category, favorites and sorting can be used together. Settings provides theme selection, JSON backup import/export, and restoration of deleted snippets.

Data is stored in the current browser's local storage. It does not sync across browsers or devices. Export a backup before clearing browser data. Import validates the entire backup and merges new IDs, skipping existing IDs. Deletions move snippets to recently deleted, which can be restored in Settings.

Clipboard access depends on browser permissions and a secure context such as localhost.
