# Saved looks

Each folder here is a complete copy of the app as it looked at one point.

| Folder | What it is | Preview |
| --- | --- | --- |
| `1-original` | First version: sky header that follows the time of day, blue accent, light and dark modes | https://gaminlyfe348-cmd.github.io/UI/uis/1-original/ |

Previews share saved tasks with the main app, because they are on the same site. Add the main app to the Home Screen, not a preview.

To go back to a saved look, copy the files from its folder over the ones at the top of the repository.

## The app
- Live app: https://gaminlyfe348-cmd.github.io/UI/
- Hosting: GitHub Pages, `main` branch, `/ (root)`. Every push to `main` publishes in a minute or two.
- What controls the look: `style.css` (colors, fonts, spacing), `icons/` (Home Screen icon), `app.js` (layout and order of sections).
- What controls the content: `content.js` (quotes, backup history facts, app shortcut choices).

## Add it to a phone
- iPhone: open the live app in Safari, then Share, then Add to Home Screen.
- Android: open it in Chrome, then the menu, then Add to Home screen.

## Limits
- Reminders only appear while the app is open. For alerts at any time, add the task to the phone's calendar.
- Shortcuts open email and text apps; the app can't read messages.
- Tasks are stored only on the phone. Settings has a backup button.
