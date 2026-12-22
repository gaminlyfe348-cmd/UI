# Claude the cat (locked)

This folder is the finished 3D cat: model, black and white colors, moves and the 3D library it needs. It reads nothing from the rest of the app, so colors, fonts, themes and layout can't change it.

**Do not edit these files when changing the app's design.** `npm test` compares them with `cat.lock` and fails if any of them differ.

Only when the owner clearly asks for the cat itself to change: edit it, run `npm run lock-cat`, and commit the new `cat.lock` with the change.
