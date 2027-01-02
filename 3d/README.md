# Kairos in 3D

One muscle body doing lifts: `?ex=squat`, `deadlift`, `curl`, `shoulder-press`, `flat-press`, `incline-press`, `lateral-raise`, `hammer-curl`, `incline-curl`, `rdl`, `lat-pulldown`, `cable-row`, `chest-row`, `rear-delt-fly`, `pressdown`, `overhead-triceps`, `cable-raise` `machine-press` and the rest of `src/exercises.js`, plus the bodyweight moves in `src/bodyweight.js` (`?ex=push-up`, `dip`, `burpee` and so on, the same names as in `../js/defaults.js`). Each exercise is a block in one of those files, a clip in `model/` (shared where `clip` names another lift) and a still picture. Kairos opens this page in a full-screen panel from the exercise (`IN3D` and `open3d` in `../js/ui.js`), and it also works on its own.

The squat plays its clip. The deadlift is worked out from knee and shin angles in its `hinge` block (after Escamilla et al. 2000, adjusted to this body's proportions); its clip only gives the standing pose and the timing. The dumbbell lifts use a `free` block: arm directions from bottom to top, plus the bench. Cable and machine lifts add `gear` (bar, stirrup, rope, row handle or levers, with the pulley's place) and often `hand`, the handle's path, from which the elbow is solved. Lifts where the legs or trunk move add `body` (hip, ankle, foot pitch, trunk tip and spine curl at each point of the rep) and `parts` (pads, plates, levers and the hip-thrust bar, which move with the body).

The bodyweight moves use `free.move`, a function that gives the whole body at any point of the rep: where the hips are, how the trunk is tipped and curled, and where each foot and hand is held. Knees and elbows are solved from those, so hands and feet stay put while the body moves.

`?map=1` shows the same body standing still, front and back, with no bar. The Body tab loads it in a frame and colours it with `FORM3D.map(tints)`; the page answers with `postMessage({form3d:{ready|fail|pick}})`. The stills in `../body/` are pictures of this view, so remake them if the body, camera or lighting changes.

`&body=f` shows the woman, chosen with Women/Men on the Body tab (`S.settings.body`). `src/woman.js` hides the man's muscles and puts her drawn body (`model/fig/`) on the same skeleton, so a new lift works for both. Each of her muscles has a number in `her-id.png`; the page colours and picks those as it does his. Every lift needs her still too: `still-f-<lift>.jpg`.

The app was called FORM before, so saved data, caches and code keep `form-` names. Do not rename those: logs would be lost.

Build after editing `src/` (no other build step exists in this repository):

```
npm install --no-save three@0.188.0 esbuild
npx esbuild 3d/src/main.js --bundle --minify --format=esm --outfile=3d/viewer.js
```

Credits and licences are in `LICENSES.txt`.

After any change here, raise `CACHE3D` in `../sw.js`, or phones keep the saved copy.
