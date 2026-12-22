# Cattings the cat (locked)

This folder is the finished 3D cat: model, brown tabby and white coat (based on the owner's own cat, in the round D7 build with the short fur the owner chose), standing and walking on all fours, black shades, moves and the 3D library it needs. It reads nothing from the rest of the app, so colors, fonts, themes and layout can't change it.

**Do not edit these files when changing the app's design.** `npm test` compares them with `cat.lock` and fails if any of them differ.

Only the owner, or Claude at the owner's own request, may change the cat. When the owner asks: edit it, run `npm run lock-cat`, and commit the new `cat.lock` with the change.

How he is built: `body.js` is his sculpted body, one skin with no joins, made by `tools/sculpt-cat.mjs` (`npm run sculpt-cat`). `coat.js` holds his colors and skeleton, and `cat.js` bends the body, adds ears, shades and face, and holds his moves. After sculpting, run `npm i --no-save meshoptimizer`, `npm run lighten-cat` and `npm run lock-cat`: the full sculpt has 67,000 faces, far more than a phone can show at his size, and the light one has 20,000 and looks the same.
