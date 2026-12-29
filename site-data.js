/* Erf 3555, Swakopmund: shared site data for the measured model and the realistic render.
   Units are metres. x = east, y = up, z = south. Origin = survey beacon "a" (north-west corner).
   SURVEY values come from Surveyor-General diagram A 886/85 (approved 1986).
   EST values are scaled from the drone photos and the municipal erf diagram, so treat them as roughly +/- 1 m. */
const ERF3555 = (() => {
  // Survey beacons turned by 0.79 degrees about beacon c, so that the south border runs exactly along x at z = 20.30 and the house can stand square to it.
  // The coordinates follow the house. The house stands 0.5 m closer to the beach than first drawn, so every x of the site is 0.5 m larger here.
  // Lengths, angles and area are those of the diagram: a [0, 0], b [20.26, -0.18], c [20.51, 20.16], d [0.23, 20.44].
  const SURVEY = { a: [0.67, -0.141], b: [20.931, -0.042], c: [20.9, 20.3], d: [0.618, 20.3], area: 413, street: 11 };
  const EST = {
    house: { x: 4.5, z: 5.5, ew: 8.6, ns: 9.4, wall: 2.7, pitch: 17, eave: 0.45 },
    garage: { x: 12.0, z: 16.5, ew: 8.4, ns: 3.65, eave: 2.35, ridge: 2.8 },
    palms: [
      { x: 19.0, z: 0.85, trunk: 4.1, crown: 4.4 },   // north-east corner; both street palms triangulated from the drone photos against the survey beacons, about +/- 0.3 m
      { x: 18.45, z: 10.95, trunk: 5.7, crown: 4.4 }, // in front of the kitchen window
      { x: 6.6, z: 17.7, trunk: 3.0, crown: 4.2 }
    ],
    lane: 5.7,        // open sand strips north and south of the erf, scaled from the municipal diagram
    beach: 70,        // fence to waterline
    level: 3.7        // site height above sea level, between the 3.5 m and 4 m contours
  };
  return { SURVEY, EST };
})();
