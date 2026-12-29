/* Puts the pieces together. Runs the same way in the browser and in the offline light calculation, so vertex order always matches light.js. */
var THREE_REF;
function buildAll(THREE) {
  THREE_REF = THREE; const B = makeBuilder(THREE), H = buildHouse(B), I = buildInterior(B, H); buildGarden(B, H, I);
  return Object.assign({ B }, H, { colliders: B.colliders, items: B.items, buckets: B.buckets });
}
/* Average surface colour (linear light) of every material, used for bounced light. */
const ALBEDO = { plaster: [.72, .7, .655], frame: [.62, .57, .49], glass: 0, carglass: 0, frosted: 0, stone: [.6, .57, .51], floor: [.58, .56, .51], slat: [.3, .25, .2], black: [.03, .03, .03], satin: [.02, .02, .02], trim: [.7, .67, .61], joinery: [.57, .55, .5], boards: [.62, .59, .53], beam: [.57, .54, .475],
  screed: [.42, .41, .39], oak: [.45, .34, .23], tile: [.55, .53, .48], shingle: [.3, .29, .27], zinc: [.35, .35, .35], deck: [.42, .37, .3], linen: [.72, .7, .65], linen2: [.6, .55, .47], jute: [.4, .34, .255], tan: [.4, .28, .17], rust: [.32, .13, .07], sage: [.27, .31, .23], hide: [.55, .36, .18], darkwood: [.12, .075, .045],
  palewood: [.55, .42, .28], paper: [.7, .67, .6], onyx: [.75, .52, .36], bronze: [.12, .07, .045], glaze: [.7, .68, .62], clay: [.55, .47, .38], leaf: [.09, .16, .05], olive: [.2, .24, .13], coral: [.7, .62, .48], petal: [.85, .8, .6], lemon: [.8, .55, .08], shade: 0, bulb: 0, curtain: [.78, .74, .66], art1: [.12, .15, .16], art2: [.25, .1, .09], art3: [.5, .5, .46], art4: [.45, .38, .3],
  brass: [.45, .3, .13], steel: [.5, .5, .5], ceramic: [.82, .81, .78], mirror: [.6, .6, .6], counter: [.66, .64, .59], zellige: [.62, .62, .56], white: [.82, .8, .76], water: [.4, .5, .5], car: [.3, .33, .33], carwhite: [.78, .78, .76], carblue: [.045, .085, .11], carsand: [.42, .4, .29], taillight: [.4, .02, .015], canvas: [.16, .17, .16], lawn: [.1, .175, .045], turf: [.12, .2, .05], rubber: [.02, .02, .02], char: [.025, .022, .02], brickfire: [.16, .11, .085], flame: 0, gravel: [.5, .44, .36], pebble: [.74, .72, .68], cactus: [.14, .19, .11], hedge: [.13, .21, .07], paver: [.42, .39, .34], grass: [.3, .3, .15], aloe: [.2, .28, .18], sageleaf: [.24, .28, .18] };
const TWO_SIDED = ['curtain', 'leaf', 'olive', 'coral', 'grass', 'aloe', 'sageleaf', 'turf', 'hedge'];
if (typeof module !== 'undefined') module.exports = { buildAll, ALBEDO, TWO_SIDED };
