# Saved looks

Each folder here is a complete copy of the app as it looked at one point. `2-my-design` is the UI saved on 22 December 2026, before work on Cattings.

| Folder | What it is | Preview |
| --- | --- | --- |
| `1-original` | First version: sky header that follows the time of day, blue accent, light and dark modes | https://gaminlyfe348-cmd.github.io/UI/uis/1-original/ |
| `2-my-design` | Dark, warm background, blue accent, phone font, tight corners, black and white 3D cat | https://gaminlyfe348-cmd.github.io/UI/uis/2-my-design/ |
| `3-with-cattings` | The look before the Posts tab was added: Cattings on all fours in shades, four tabs. Uses the main app's `dict/` | https://gaminlyfe348-cmd.github.io/UI/uis/3-with-cattings/ |

Previews share saved tasks with the main app, because they are on the same site. Add the main app to the Home Screen, not a preview.

To go back to the original, copy the files from its folder over the ones at the top of the repository.

## The app
- Live app: https://gaminlyfe348-cmd.github.io/UI/
- Hosting: GitHub Pages, `main` branch, `/ (root)`. Every push to `main` publishes in a minute or two.
- What controls the look: `look.js` (colors, font, corners, section order, helper), `style.css` (everything else), `icons/` (Home Screen icon), `app.js` (layout and order of sections).
- What controls the content: `content.js` (quotes, backup history facts, app shortcut choices).

## Add it to a phone
- iPhone: open the live app in Safari, then Share, then Add to Home Screen.
- Android: open it in Chrome, then the menu, then Add to Home screen.

## Limits
- Reminders only appear while the app is open. For alerts at any time, add the task to the phone's calendar.
- Shortcuts open email and text apps; the app can't read messages.
- Tasks are stored only on the phone. Settings has a backup button.
