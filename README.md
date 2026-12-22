# Ui

A phone Home Screen app: daily tasks and reminders, calendar, weather, time of day, compass, app shortcuts, a daily philosophy quote and a daily history fact. Plain HTML, CSS and JavaScript, with no build step, account or API key.

## Put it on your phone
1. In this repository: **Settings → Pages → Deploy from a branch → main, / (root) → Save**.
2. After a minute or two, open the address shown there on your phone.
3. iPhone: Safari → Share → Add to Home Screen. Android: Chrome menu → Add to Home screen.

## Good to know
- Tasks stay on the phone, never in this repository. Use Settings → Backup to save a copy.
- The Posts tab is a 30-day tick list that links to the posting plan and scripts, which are private Claude pages. Never put the ideas in this public repository. Ticks stay on the phone and go into the backup.
- Notifications only fire while the app is open. For alerts at any time, use "Save and add to phone calendar" on a task.
- Shortcuts open other apps; they can't read your email or texts.
- Your approximate location (about 1 km) goes to Open-Meteo for the forecast, which uses the Met Office model. It starts on London until you choose a place.
- News is from BBC News and warnings are from the Met Office. `.github/workflows/uk.yml` collects both every 30 minutes onto the `data` branch.
- Cattings, the 3D cat, answers from your tasks, the weather, the news, the built-in WordNet dictionary and Wikipedia. It follows rules and isn't an AI. Harder questions can be passed to Claude, which opens claude.ai with your own account.
- Change the look in `look.js`. The cat lives in `cat/` and is locked, so design changes never alter it.

## Develop
`npm start` serves it on port 8080; `npm test` runs the tests.
