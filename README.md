# Kairos

A private, offline training and food log, built as a Progressive Web App. Plain HTML, CSS and JavaScript with no build step, no external scripts, fonts or images, and no network requests other than loading its own files.

## Install on iPhone
1. Open the site in **Safari**.
2. Tap **Share**, then **Add to Home Screen**, then **Add**.
3. Open Kairos from the Home Screen. After the first load it works offline.

## Run locally
```
python3 -m http.server 8000
```
Then open http://localhost:8000. A service worker needs `http://localhost` or HTTPS.

## Where data lives
Everything is stored on the device in IndexedDB (`form-db`), with a localStorage fallback if IndexedDB is unavailable. Nothing is sent anywhere. Clearing Safari website data or deleting the Home Screen app erases it, so use **Settings → Export backup** now and then. Backups are versioned JSON (`format: "form-backup"`, `version: 1`), are validated before restoring, and replace current data only after you confirm.

Data saved by the earlier version of this app (`gymlog-v1` in localStorage) is imported once on first launch. Pounds are converted to kilograms, and the old data is left in place.

## Files
- `index.html`: the app shell
- `css/app.css`: the design system, light and dark
- `js/icons.js`: exercise glyphs
- `js/defaults.js`: app name, exercise library, A/B/C plan, bodyweight moves and the two no-gym workouts (H and P, outside the A/B/C order), food estimates, default settings
- `js/store.js`: storage, migration, progression and nutrition logic
- `js/muscles.js`: which muscles each lift trains, and the recovery estimate behind the Body tab
- `js/plans.js`: the five ready plans, and the rule that suggests one from height, weight, goal, place, experience and sore joints
- `js/wod.js`: the timed CrossFit workouts (three levels each), swaps, weights, and the clock and scoring rules
- `js/wod-ui.js`, `css/wod.css`: their screens: library, set-up, full-screen clock and score
- `gear/`, `js/gear.js`: pictures of the gym gear, our own 3D renders (how to remake them: `gear/README.md`)
- `js/meals.js`: the four meal plans, daily targets, portion sizing, foods left out and swaps
- `js/art.js`: the food drawings, made in code
- `body/`: still pictures of the body (one per colour) and `parts.png`, which marks where each muscle is, so the map shows at once and offline; `f/` holds the same four for the woman
- `js/ui.js`: screens, sheets, rest timer and charts
- `sw.js`: offline cache. Bump `CACHE` on every deploy.
- `fonts/anton.woff2`: Anton display face (SIL Open Font License, see `fonts/OFL.txt`)

The plate drawing assumes a 20 kg bar with standard kg plates, or a 45 lb bar when units are pounds.

Supplements, spending and settings are stored with the rest of the data on the device and are included in backups. Whey use is read from the food diary. Protein cost is worked out from the amount bought and the food library's raw values. Reference values for beef, pork, chicken thigh and raw salmon come from USDA FoodData Central.

Muscle recovery is an estimate from logged sets and time, not a measurement: a lift's main muscles count as recovering for 24 hours and nearly ready until 48, and its helper muscles as nearly ready for 24. The roles in `js/muscles.js` must match `3d/src/exercises.js`.

Plan suggestions use adult BMI ranges (under 18.5, and 30 or more) as one input among several. BMI can't tell muscle from fat, so the app shows its reason, lets the person pick any plan, and never gives medical advice.

Timed workouts count rounds for time, as many rounds as possible, every minute, or 20/10 intervals. The clock works from timestamps, so locking the phone or reloading never loses time. Cindy, Fran, Helen, Annie, Karen, Jackie and Kelly were first published by CrossFit, and their levels follow crossfit.com with small changes noted in `js/wod.js`; the other six are original. Kairos is not connected to CrossFit, LLC. A score is only called a best when the level, moves, reps and weights match.

Meal plan targets use the Mifflin-St Jeor equation for adults, a factor for how active the day is, and 1.8 to 2 g of protein per kg. Every meat meal offers chicken, pork and beef, chicken first; a person can leave foods out on their own device. Values for the plan foods come from USDA FoodData Central.

Food values are rough estimates, and calorie and protein targets are editable starting points rather than medical advice.
