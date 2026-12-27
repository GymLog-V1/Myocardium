"""Makes model/clips/press-male.bin with TalktoFit's movement engine (MIT, see ../LICENSES.txt).

Their own dumbbell bench press lies in a deep arch with the hips over a gap in the bench and the head in the air. This version lies flat on one
long bench, lowers the handles to chest level, and keeps their three mistakes: elbows out, half reps, hips up.

    git clone https://github.com/cihataykas/talktofit-3d-exercises && pip install numpy
    python3 3d-test/bench/src/make_clip.py <that checkout> 3d-test/bench/model
"""
import json, os, shutil, sys
from pathlib import Path
repo, out = Path(sys.argv[1]).resolve(), Path(sys.argv[2]).resolve()
sys.path.insert(0, str(repo / 'motions'))
import numpy as np
import build, lib, mistakes
from sets import f_bench

P = dict(y=.588, lean=-98., bend=12., nod=-12., low=(.235, -.12, .19), top=(.02, -.02, .64), lift=.09, tilt=-10.)
P.update(json.loads(os.environ.get('P', '{}')))
TOP, DARK, STEEL = .455, 0x3A333C, 0xB9B4B4            # height of the pad, colours of the app's own bench

def bench(g):
    g.box([0, TOP - .045, -.55], [.29, .09, 1.34], DARK, .03)
    for z in (-.07, -1.03): g.box([0, (TOP - .09) / 2, z], [.05, TOP - .09, .06], STEEL); g.box([0, .02, z], [.46, .04, .06], STEEL)
    g.box([0, .16, -.55], [.04, .05, .96], STEEL)

lie = {**lib.lying(0, P['y']), 'th': (-1, 0, 0), 'lean': P['lean'], 'bend': P['bend'], 'nod': P['nod']}
lib.ex('Myocardium Press', 'ch fd.6 tr.6', [dict(h=P['top'], el=(1, -.6, -.2)), dict(h=P['low'], el=(.8, -.6, -.6))], 3.4, f_bench.PRESS, lie, prop='dumbbell', held='LR', arm='ik', gear=bench, **lib.LIE(0))
mine = lib.ALL[-1]
M = mistakes.M
FORMS = [M('flare', '', 'elbows', 'high', mistakes.put(.65, .4, el=(1, .05, .15))), M('half', '', 'chest', 'side', mistakes.share(.48)),
         M('hips', '', 'hips', 'side', mistakes.add(1, 1, lean=P['tilt'], hip=(0, P['lift'], 0)))]
mistakes.of = lambda e: FORMS
build.DATA = out
for d in ('clips', 'equipment'): (out / d).mkdir(parents=True, exist_ok=True)
print(build._build(mine, 'male'))
(out / 'clips/myocardium-press-male.bin').replace(out / 'clips/press-male.bin')
