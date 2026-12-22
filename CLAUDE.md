# Ui

Phone Home Screen planner. Plain HTML, CSS and JavaScript, no build step. Pushing to `main` publishes it through GitHub Pages.

- **Never change anything in `cat/`** as part of a design, layout or feature change. The owner has locked the 3D cat. Change it only when the owner explicitly asks for the cat itself to change, then run `npm run lock-cat`.
- The look is set in `look.js`. Save finished looks in `uis/`.
- Raise the cache name in `sw.js` whenever a served file changes, or phones may keep the old version offline.
- Run `npm test` before pushing.
