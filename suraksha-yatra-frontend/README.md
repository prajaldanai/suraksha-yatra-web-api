# Suraksha Yatra Frontend

Next.js (App Router), React, TypeScript, Tailwind CSS, React Hook Form, class-validator and three.js.

## Commands

```bash
npm install
npm run dev      # http://localhost:3000
npm test         # validation rules
npm run lint
npm run build    # production build
npm start        # serve the production build
```

## Where things are

| Path | What it holds |
| --- | --- |
| `app/` | Pages and layouts |
| `app/globals.css` | Colours, the colour scenes, shared styles and animations |
| `components/ui`, `components/brand` | Button, fields, icons, logo |
| `components/landing`, `components/auth` | Sections and forms |
| `components/road/RoadFilm.tsx` | Puts the moving scenery on a page, with a still picture behind it |
| `lib/road-film/shots.ts` | What moves in each picture: vehicles, mist, headlights. Edit these numbers to change a scene |
| `lib/road-film/film.ts` | The animation loop, the change between pictures and the adaptive quality |
| `lib/road-film/picture.ts`, `vehicles.ts`, `path.ts` | One picture with its live vehicles on the road |
| `lib/road-film/map.ts` | The 3D map in the last chapter of the landing page |
| `lib/road-film/shaders.ts` | Colour treatment, mist and headlights on the graphics card |
| `public/film/` | The pictures and the measurements that belong to them |
| `lib/dto/` | Validation rules |

Colours follow the nearest `data-scene` (`night` or `haze`), so the same component works on every
background.

The forms check what is typed. They do not save or send anything yet. `/dashboard` is an empty page
until a later sprint.

## How the moving scenery works

A photorealistic hillside with 190,000 trees is too heavy to draw live in a browser. So the work is
split, the way films do it:

1. **Made ahead of time, in Blender.** The land shape, the course of the road and the ground colours
   come from open data about the BP Highway near Sindhuli. Each view is saved in `public/film/<name>/`
   as a picture, with a second small image that stores how far away every point is (`depth.webp`), a
   mask of what stands in front of the road (`front.webp`), the sky (`sky.hdr`) and the camera, sun and
   road measurements (`shot.json`).
2. **Drawn live, with three.js.** Vehicles drive along the real road line with the same camera, light
   and haze as the picture. They pass behind trees, cast shadows and reflect in the wet road. Mist,
   headlights and the small camera movement use the stored distances.
3. **Still pictures as a fallback.** They are on the page first, and they stay if the visitor prefers
   reduced motion or the browser has no WebGL.

The animation stops when it is not on the screen, and draws fewer pixels on slower computers.

**What is real and what is not.** The hills, the snow peaks, the course and height of the road and the
colours of the land are real data. Plants, walls, guard blocks, road markings, traffic and the
landslide are imagined. The snow peaks are seen from the air above the road, not from the road itself.
Nothing shown is a live report.

## Assets and licences

| Asset | Source | Licence |
| --- | --- | --- |
| `public/film/vehicles/truck.glb` | [TATA 2515](https://sketchfab.com/3d-models/tata-2515-be4e08a68a0441f8a41619c3abd73a3a) by danieljorge435. Changed: scale, separate wheels, compression, lettering repainted in Nepali. | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) |
| `public/film/vehicles/jeep.glb` | [Indian car scorpio 3d model for free](https://sketchfab.com/3d-models/indian-car-scorpio-3d-model-for-free-4905188a9985423db9c9b67ec97a7c29) by Gouravsuthar. Changed: scale, separate wheels, compression. | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) |
| `public/film/`, road line | [OpenStreetMap](https://www.openstreetmap.org/copyright) contributors, BP Highway | [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/) |
| The same files, and `himalaya.avif`: land shape | [Terrain Tiles](https://registry.opendata.aws/terrain-tiles/) on AWS, based on NASA SRTM elevation data | Open data, credit requested |
| The same files, and `himalaya.avif`: ground and snow colours | [Sentinel-2](https://registry.opendata.aws/sentinel-2-l2a-cogs/), 29 October 2020. Contains modified Copernicus Sentinel data 2020. | [Copernicus open licence](https://sentinels.copernicus.eu/documents/247904/690755/Sentinel_Data_Legal_Notice) |
| `public/film/` and `public/images/landing/himalaya.avif`, plants, rocks, surfaces and skies | [Poly Haven](https://polyhaven.com) | [CC0](https://polyhaven.com/license) |
| Anek Latin, Anek Devanagari | [Ek Type](https://fonts.google.com/specimen/Anek+Latin), through Google Fonts | SIL Open Font License 1.1 |
| three.js | [threejs.org](https://threejs.org) | MIT |
| `public/images/branding/` | Project logo | Suraksha Yatra |
