# Daybook

A phone Home Screen app: daily tasks and reminders, calendar, weather, time of day, compass, app shortcuts, a daily philosophy quote and a daily history fact. Plain HTML, CSS and JavaScript, with no build step, account or API key.

## Put it on your phone
1. In this repository: **Settings → Pages → Deploy from a branch → main, / (root) → Save**.
2. After a minute or two, open the address shown there on your phone.
3. iPhone: Safari → Share → Add to Home Screen. Android: Chrome menu → Add to Home screen.

## Good to know
- Tasks stay on the phone, never in this repository. Use Settings → Backup to save a copy.
- Notifications only fire while the app is open. For alerts at any time, use "Save and add to phone calendar" on a task.
- Shortcuts open other apps; they can't read your email or texts.
- Your approximate location (about 1 km) goes to Open-Meteo and the US National Weather Service for forecasts and alerts.

## Develop
`npm start` serves it on port 8080; `npm test` runs the tests.
