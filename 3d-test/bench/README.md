# Bench press: right and wrong form (test)

A separate test page. Myocardium does not link to it, and `sw.js` leaves everything under `3d-test/` alone, so changes here show without a cache bump.

- `src/make_clip.py` makes the movement (`model/clips`, and the bench in `model/equipment`) with TalktoFit's engine. How to run it is at the top of the file.
- `src/main.js` is the page: the three things to compare, their wording and sources, the camera and the guide lines.
- Build: `npm install --no-save three@0.188.0 esbuild`, then `npx esbuild 3d-test/bench/src/main.js --bundle --minify --format=esm --target=es2022 --outfile=3d-test/bench/viewer.js`
