/* Kairos — exercise icon registry.
   Every icon: 32×32 viewBox, 2.2px round stroke, no fill unless noted.
   Abstract editorial glyphs: implement + body position, not anatomy. */
(function(){
const P=(d)=>`<path d="${d}"/>`, C=(x,y,r=2.4)=>`<circle cx="${x}" cy="${y}" r="${r}"/>`;
const plate=(x,y,h=6)=>P(`M${x} ${y-h/2}v${h}`);
const bar=(x1,x2,y)=>P(`M${x1} ${y}H${x2}`)+plate(x1+2,y)+plate(x2-2,y);
const db=(x,y,w=6)=>P(`M${x-w/2} ${y}h${w}`)+P(`M${x-w/2} ${y-2}v4M${x+w/2} ${y-2}v4`);
const ICONS={
 'back-squat':   bar(4,28,9)+C(16,5)+P('M16 9l-1 8 6 1.5-2 7.5M15 17l-3.5 3 1 6'),
 'front-squat':  bar(7,25,10)+C(16,5.5)+P('M16 8.5v8.5l5 1.5-2 7.5M16 17l-4 3 1 6'),
 'incline-db-press': P('M5 26l13-12M15 26h12')+C(21,13,2.2)+P('M18 17l-6-2v-7M18 17l4 3')+db(12,6.5),
 'flat-db-press':P('M4 21h20M8 21v6M20 21v6')+C(24.5,18.5,2.2)+P('M22 19H11M14 19v-9M20 19v-9')+db(14,8.5,5)+db(20,8.5,5),
 'bench-press':  P('M4 21h20M8 21v6M20 21v6')+C(24.5,18.5,2.2)+P('M22 19H11M13 19v-8M20 19v-8')+bar(5,28,10),
 'machine-chest-press': P('M7 5v22M7 27h6')+C(12,9,2.2)+P('M12 12v8l5 2v5M12 14h10')+P('M22 9v10M25 11v6'),
 'chest-supported-row': P('M6 27l12-16M12 27h8')+C(21,9,2.2)+P('M18.5 12.5L13 19M15 16l3 6')+db(19,24,6),
 'seated-cable-row': P('M4 27h24M27 10v17')+C(10,10,2.2)+P('M10 13v9h6M10 16h9l8-2')+P('M16 22v5'),
 'lat-pulldown': P('M5 5h22M16 5v3M10 8l6 4 6-4')+C(16,15,2.2)+P('M16 18v6M11 24h10M13 24v4M19 24v4'),
 'pull-up':      P('M4 5h24M10 5l4 7M22 5l-4 7')+C(16,13,2.2)+P('M16 16v7l-3 4M16 23l3 4'),
 'rdl':          C(10,7,2.2)+P('M11 10l10 4M13 11l1 7-1 9M14 18l3 9M17 13l1 9')+bar(9,28,22),
 'deadlift':     C(13,6,2.2)+P('M13 9l3 8M14.5 13l1 7.5-3 6.5M15.5 20.5l3 6.5M16 12l-1 10')+bar(4,28,23),
 'hip-thrust':   P('M3 18h7v9')+C(8,14,2.2)+P('M10 16l10 0 2 9M20 16l4-1')+bar(11,27,13),
 'leg-curl':     P('M4 13h16v4H4zM20 15h4')+C(5,9.5,2.2)+P('M8 13l12 0M20 17l5 7')+C(26,25,2.4),
 'leg-extension':P('M8 4v15h10')+C(11,8,2.2)+P('M11 11v8h7l7-6')+C(26,12,2.4)+P('M8 19v8M18 19v8'),
 'leg-press':    P('M4 27L16 15')+P('M22 6l6 6-6 6-6-6z')+C(8,18,2.2)+P('M10 21l6-1 4-6'),
 'db-lateral-raise': C(16,6)+P('M16 9v10l-3 8M16 19l3 8M16 11l-9 3M16 11l9 3')+db(6,14,0)+P('M5 12v4M27 12v4'),
 'cable-lateral-raise': P('M4 4v24M4 26l11-14')+C(19,6,2.2)+P('M19 9v10l-3 8M19 19l3 8M19 11l-4 1')+P('M26 10v4'),
 'seated-db-press': P('M9 6v12h10M9 18v9M19 18v9')+C(16,9,2.2)+P('M16 12v6M16 13l-5-2V5M16 13l5-2V5')+P('M8.5 5h5M18.5 5h5'),
 'overhead-press':C(16,9,2.2)+P('M16 12v8l-3 7M16 20l3 7M16 13l-5-3V5M16 13l5-3V5')+bar(4,28,5),
 'rear-delt-fly':P('M6 22h20')+C(9,15,2.2)+P('M11 17l10 1M15 17.5l-3 7M15 17.5l3 7M14 18l-4 6M14 18l6-9')+db(21,8,4),
 'triceps-pressdown': P('M16 3v8M12 11h8')+C(10,9,2.2)+P('M10 12v8l-2 7M10 20l3 7M10 14l3 4 5-7')+P('M24 22v6'),
 'overhead-triceps': P('M28 26L18 6')+C(10,10,2.2)+P('M10 13v7l-3 7M10 20l3 7M10 14l3-6 5-2'),
 'curl':         C(14,6)+P('M14 9v10l-3 8M14 19l3 8M14 11l2 6 6-3')+db(23,13,4),
 'incline-db-curl': P('M5 27l12-13M14 27h10')+C(19,12,2.2)+P('M17 15l-3 4 3 5M16 17l7 4')+db(24,24,4),
 'hammer-curl':  C(14,6)+P('M14 9v10l-3 8M14 19l3 8M14 11l2 6 5-4')+P('M21 8v8M19 8h4M19 16h4'),
 'standing-calf':P('M6 27h20')+C(16,5)+P('M16 8v11l-2 3v3M16 19l2 3v3')+P('M12 25h8')+P('M24 22v-4M8 22v-4'),
 'seated-calf':  P('M4 16h11v11')+C(8,9,2.2)+P('M9 12v4h9l2 6v4M14 13h8')+P('M18 26h6'),
 'cable-crunch': P('M16 3v6')+C(16,12,2.2)+P('M14 14l-6 4 2 7h8M14 14l4 1M10 25v2M18 25v2'),
 'hanging-leg-raise': P('M4 4h24')+P('M13 4v4M19 4v4')+C(16,10,2.2)+P('M16 13v7h8M16 20l8 0'),
 'plank':        P('M3 26h26')+C(25,17,2.2)+P('M22 18L6 23M21 18v8M6 23v3'),
 'lunge':        C(14,5)+P('M14 8v9l6 2v7M14 17l-6 4v5')+db(9,15,0)+P('M8 13v4'),
 'push-up':      P('M3 26h26')+C(25,13,2.2)+P('M22 15L5 24M21 15.5V26'),
 'incline-push-up': P('M3 27h26M19 27v-8h9')+C(24,7.5,2.2)+P('M21 10L6 26M20 11l2.5 8'),
 'decline-push-up': P('M3 27h26M3 27v-9h7v9')+C(26,17,2.2)+P('M23 18L6 16M21 18v9'),
 'diamond-push-up': P('M3 26h26')+C(25,13,2.2)+P('M22 15L5 24M21 15.5l-4 4.5 3 6'),
 'pike-push-up': P('M3 27h26')+C(20.5,20,2.2)+P('M6 27l8-18 10 9v9'),
 'dip':          P('M4 14h7M21 14h7M7 14v13M25 14v13')+C(16,6,2.2)+P('M16 9v9l-3 4 3 4M16 10l-7 1v3M16 10l7 1v3'),
 'chin-up':      P('M4 5h24M12 5v7l4 3M20 5v7l-4 3')+C(16,9,2)+P('M16 15v8l-3 4M16 23l3 4'),
 'inverted-row': P('M9 5v22M5 7h22M3 27h26')+C(24.5,14,2.2)+P('M22 16L4 25M20 17V7'),
 'air-squat':    C(14,6)+P('M13.5 9L10 18l9 1-1 8M14 11l10 1M15 27h6'),
 'reverse-lunge':C(16,5)+P('M16 8v10l6 1v8M16 18l-4 6-7 2M16 11l3 4'),
 'split-squat':  C(18,5)+P('M18 8v10l5 1v8M18 18l-6 4-6-3M3 19h7v8M18 11l3 4'),
 'jump-squat':   C(16,5)+P('M16 8v9l-4 4 2 4M16 17l4 4-2 4M16 10l-6-4M16 10l6-4M10 29h12'),
 'single-leg-bridge': P('M3 27h26')+C(6,23.5,2.2)+P('M9 24l9-7 5 2v8M18 17l9-7'),
 'slider-leg-curl': P('M3 27h26M22 25h7')+C(6,23.5,2.2)+P('M9 24l8-6 9 6')+P('M15 10h8M20 7l3 3-3 3'),
 'single-leg-calf': P('M5 27h9M14 27v-4h9v4h5')+C(18,4.5,2.2)+P('M18 7v13l2 3M18 14l-4 3 1 4M18 9l6 3'),
 'side-plank':   P('M3 27h26')+C(24.5,12,2.2)+P('M22 14L4 26M20 15.5V27M19 16V5'),
 'hollow-hold':  P('M3 27h26')+C(6.5,17,2.2)+P('M9 19q6 7 11 4l8-5M10 20l7-3'),
 'sit-up':       P('M3 27h26')+C(9,11,2.2)+P('M10 14l4 11 6-9 5 11M11 16l7 0'),
 'burpee':       C(9,6,2.2)+P('M9 9v8l-2 5M9 17l3 5M9 11L5 6M9 11l4-5M3 27h26')+C(27,18,2)+P('M25 20l-9 5M24 20.5V27'),
 'mountain-climber': P('M3 27h26')+C(25,11,2.2)+P('M22 13l-9 5-9 8M21 14v13M13 18l5 1-2 5'),
 'kb-swing':     C(9,6,2.2)+P('M9 9l-4 9 7 3-2 7M10 10l12 1')+P('M22 8v6')+C(25.5,12,3.2)+P('M3 28h12'),
 'thruster':     bar(4,28,6)+C(16,11,2.2)+P('M12 6l1 9h6l1-9M15 15l-2 7 5 1-1 5M17 15l3 7'),
 'db-thruster':  C(16,10,2.2)+P('M9 5v5M12 5v5M9 7.500h3M20 5v5M23 5v5M20 7.500h3M10.500 8l3 7h5l3-7M15 15l-3 7 5 1-1 5M17 15l3 6'),
 'db-snatch':    C(13,11,2.2)+P('M13.500 14l1 7-3 7M14.500 21l4 7M14 14l6-3V6M13 15l-4 5')+db(20,5,7),
 'wall-ball':    P('M27 3v26')+C(20,7,3.4)+C(11,12,2.2)+P('M11 15l7-4M11 15l-2 7 5 1-1 6M6 29h12'),
 'box-jump':     P('M15 19h13v9H15z')+C(13,5,2.2)+P('M13 8l-1 6 5 1-1 3M12 14l-4 2 1 4M13 9l6-3M4 28h6'),
 'box-step-up':  P('M15 19h13v9H15z')+C(15,4.500,2.2)+P('M15 7l-1 8 5 0v4M14 15l-5 6 1 7M15 9l4 3'),
 'step-burpee':  P('M3 27h26M21 27v-7h7')+C(22,10,2.2)+P('M19 12L9 20l-5 7M9 20l5 1-1 6M19 13l4 7'),
 'jump-rope':    C(16,8,2.2)+P('M16 11v8l-2 6M16 19l2 6M16 13l-6 3M16 13l6 3M10 16C2 4 30 4 22 16M10 16C6 32 26 32 22 16'),
 'double-under': C(16,8,2.2)+P('M16 11v7l-2 5M16 18l2 5M16 13l-6 2M16 13l6 2M10 15C3 2 29 2 22 15M10 15C4 34 28 34 22 15M10 15C8 27 24 27 22 15'),
 'run':          C(19,5,2.2)+P('M18 8l-3 8 5 4-1 8M15 16l-3 5-7 1M18 9l-6 1-2 5M18 10l4 4 4-1'),
 'row-erg':      P('M3 26h26M25 26V12')+C(25,11,3.4)+C(10,8,2.2)+P('M10 11l1 9h5l6 4M10 13l11-1M7 23h8'),
 'generic':      P('M9 9v14M23 9v14M5 12v8M27 12v8M9 16h14'),
};
/* muscle groups: colour token + label */
const GROUPS={
 quads:{label:'Quads & glutes'}, chest:{label:'Chest'}, back:{label:'Back & lats'}, shoulders:{label:'Shoulders'},
 arms:{label:'Arms'}, hams:{label:'Hamstrings'}, core:{label:'Calves & core'}, cardio:{label:'Whole body'}
};
window.FORM_ICONS={ICONS,GROUPS,
 svg:(key)=>`<svg viewBox="0 0 32 32" aria-hidden="true">${ICONS[key]||ICONS.generic}</svg>`};
})();
