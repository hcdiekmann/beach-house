# Erf 3555 beach house

Real-time 3D walkthrough of a proposed beach house in Swakopmund, Namibia: two private bedroom wings joined by a shared living hall with a roof terrace on top.

**[Open the live render](https://hcdiekmann.github.io/beach-house/)**

Walk through the rooms, view the house from outside, change the date and time to see the sun and shadows, or open the floor plans.

## Run locally

There is no build step. Serve the folder and open http://localhost:8000:

```sh
python3 -m http.server 8000
```

The light in `light.js` is precalculated, so it has to be rebuilt whenever the geometry changes. The scripts for that are in `light-tools/`.

This is a concept design, not a set of building plans.
