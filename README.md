# AirAura

**Know your air. Breathe easy.** A fast, premium web app that tells you in seconds whether the air
outside is safe to breathe today, and what to do about it.

**Live site: [airaura.netlify.app](https://airaura.netlify.app/)**

[![AirAura dashboard in the light theme, showing London's air quality around a 3D globe](docs/screenshots/desktop-light.png)](https://airaura.netlify.app/)

<details>
<summary>More screenshots: dark theme and mobile</summary>

**Dark theme**

![AirAura dashboard in the dark theme, with city lights on the night side of the globe](docs/screenshots/desktop-dark.png)

**Mobile**

<img src="docs/screenshots/mobile.png" alt="AirAura on a phone, with the globe above the air quality card" width="320">

</details>

## Features

- A live 3D globe (three.js, NASA Blue Marble textures) that idles in the background, flies to the
  city you search, draws a flight arc from your last city and drops a pin in the AQI colour
- Live US AQI (with EU AQI) and plain-language advice, with an ambient halo whose colour follows the AQI level
- Health advice chips: outdoor exercise, open windows, mask, kids & elderly
- Pollutants (PM2.5, PM10, O₃, NO₂, SO₂, CO) with EPA level bars and explanations
- Pollen (grass, tree, weed): Europe only, with a friendly "not available" state elsewhere
- UV index with the sunscreen window for today
- Next 24 hours with the best hour for a walk, plus a 5-day outlook
- City search with keyboard-navigable suggestions, "use my location", last place remembered
- Light (default) and dark themes (night-side Earth with city lights), no flash, respects `prefers-reduced-motion`

## Stack

Next.js 16 (App Router, Cache Components, React Compiler) · React 19 · TypeScript · Tailwind CSS 3 ·
TanStack Query v5 · Jotai · three.js · date-fns · react-icons (Lucide) · clsx + tailwind-merge

## Data

All sources are free and need **no API key**:

- [Open-Meteo](https://open-meteo.com/) geocoding, air quality (CAMS) and forecast APIs
- [BigDataCloud](https://www.bigdatacloud.com/) client-side reverse geocoding to name "use my location"
- Earth textures in `public/textures/`: NASA Blue Marble / Black Marble imagery (public domain), taken
  from the `three-globe` package examples and compressed to WebP

## Glossary: what the abbreviations mean

### Air-quality indexes

| Term | Meaning |
|------|---------|
| **AQI** | *Air Quality Index*: one number that sums up how clean or polluted the air is. Lower is better. |
| **US AQI** | The AQI scale of the US Environmental Protection Agency, from 0 to 500. It's the main, big number in AirAura because it's the scale most people recognise. |
| **EU AQI** | The *European Air Quality Index*, a different scale used in Europe (roughly 0–100+). Shown as a secondary number, so it won't match the US AQI. |
| **EPA** | *Environmental Protection Agency* (United States). It defines the US AQI scale and the level colours. |
| **Main** | The *main pollutant*: the one pushing the AQI highest right now (for example PM2.5). |

**US AQI levels (the colours used everywhere in the app)**

| US AQI | Level | Short label | Colour |
|--------|-------|-------------|--------|
| 0–50 | Good | Good | Green |
| 51–100 | Moderate | Moderate | Yellow |
| 101–150 | Unhealthy for sensitive groups | Sensitive | Orange |
| 151–200 | Unhealthy | Unhealthy | Red |
| 201–300 | Very unhealthy | Very poor | Purple |
| 301–500 | Hazardous | Hazardous | Maroon |

"Sensitive groups" means people with asthma, allergies, or heart or lung conditions, plus children and older adults.

### Pollutants

| Term | Full name | What it is |
|------|-----------|------------|
| **PM** | *Particulate matter* | Tiny solid or liquid particles floating in the air. The number after "PM" is the maximum particle size in micrometres (µm). |
| **PM2.5** (PM₂.₅) | Fine particles, 2.5 µm or smaller | About 30 times thinner than a human hair. They come from traffic, fires and industry, and reach deep into the lungs. Usually the most harmful pollutant. |
| **PM10** (PM₁₀) | Coarse particles, 10 µm or smaller | Dust, pollen and construction particles. Irritate the nose and throat. |
| **O₃** | *Ozone* | Forms when sunlight reacts with exhaust fumes. Highest on hot, sunny afternoons. |
| **NO₂** | *Nitrogen dioxide* | A gas mostly from car engines and power plants. Inflames the airways. |
| **SO₂** | *Sulphur dioxide* | A gas from burning coal and oil, ships and volcanoes. Can trigger asthma. |
| **CO** | *Carbon monoxide* | An odourless gas from incomplete burning (traffic, stoves). |

### Units

| Unit | Meaning |
|------|---------|
| **µg/m³** | *Micrograms per cubic metre*: how many millionths of a gram of a pollutant are in one cubic metre of air. All pollutant values use this unit. The globe bubble shortens it to **µg** (for example "38 µg" PM2.5). |
| **µm** | *Micrometre*: one millionth of a metre. Used for particle sizes (PM2.5, PM10). |
| **grains/m³** | Pollen grains per cubic metre of air. Turned into None / Low / Moderate / High levels (see below). |
| **°C** | Degrees Celsius (temperature). |
| **° N / S / E / W** | Latitude north or south and longitude east or west: the coordinates of the place, shown under the globe. |

### Pollen

Pollen data covers **Europe only**. Elsewhere the app shows "Not available here yet", and the 5-day outlook shows **n/a**.

| Term | Meaning |
|------|---------|
| **Grass** | Grass pollen. |
| **Tree** | The strongest of **birch**, **alder** and **olive** pollen. |
| **Weed** | The strongest of **ragweed** and **mugwort** pollen. |

| Level | Grass (grains/m³) | Tree (grains/m³) | Weed (grains/m³) |
|-------|-------------------|------------------|------------------|
| None | under 1 | under 1 | under 1 |
| Low | 1–20 | 1–15 | 1–10 |
| Moderate | 21–50 | 16–90 | 11–50 |
| High | over 50 | over 90 | over 50 |

### UV and health

| Term | Meaning |
|------|---------|
| **UV index** | *Ultraviolet index*: how strong the sun's skin-burning rays are. 0–2 Low · 3–5 Moderate · 6–7 High · 8–10 Very high · 11+ Extreme. |
| **Peak** | The highest UV index expected today. |
| **Sunscreen window** | The hours today when the UV index is 3 or more, so sun protection is advised. |
| **SPF** | *Sun Protection Factor*: how strongly a sunscreen protects. SPF 30+ is recommended when the UV index is moderate or higher. |
| **N95** | A mask that filters at least 95% of airborne particles, including PM2.5. Recommended when the air is unhealthy. |
| **Go ahead / Take care / Avoid** | The three health-advice statuses: safe, be careful (keep it short), and don't do it today. |
| **Best time for a walk** | The hour between 6 AM and 9 PM in the next 24 hours with the lowest US AQI. |

### Other labels and data sources

| Term | Meaning |
|------|---------|
| **Live air quality** | The latest hourly reading for the place. |
| **Daily AQI range** | The lowest to the highest US AQI expected that day (the coloured bar in the 5-day outlook). |
| **–** (dash) | No data available for that value. |
| **n/a** | *Not available*: that data isn't offered for this region (pollen outside Europe). |
| **Open-Meteo** | The free weather and air-quality service AirAura gets its data from. |
| **CAMS** | *Copernicus Atmosphere Monitoring Service*: the European programme whose air-quality forecasts Open-Meteo provides. |

## Develop

```bash
npm install
npm run dev        # http://localhost:3000
npm run lint
npm run build && npm start   # always test the production build before pushing
```

Node 22 (see `.nvmrc`).

## Project layout

```
src/
  app/          layout (fonts, theme/boot script), page (dashboard), providers, atom
  components/   Header, NavPills, SearchBar, LocateButton, ThemeToggle, Footer, Card, Logo
    globe/      createGlobe (three.js engine), GlobeStage, PinOverlay, FlightToast, SkyBackground
    dashboard/  Stage, AqiHero, AqiScale, AdviceChips, PollutantsGrid, PollenCard,
                UvCard, HourlyAqi, DailyOutlook, Skeletons, ErrorCard, Welcome
  hooks/        useCountUp, useNow, useReducedMotion
  lib/          airApi (fetch + normalise), aqi (pure AQI/advice/pollen/UV/best-hour logic),
                placeStore, themeStore (hydration-safe localStorage stores)
  types/        air.ts
  utils/        cn, format
```

## Deploy (Netlify)

The live site is [airaura.netlify.app](https://airaura.netlify.app/). To deploy your own copy, connect the
GitHub repo in Netlify; `netlify.toml` sets the build command and Node version.
No environment variables are needed. If you ever add a key, put it in `.env.local` (git-ignored)
and in Netlify → Environment variables, then redeploy.

The inline boot script in `layout.tsx` strips the comment node Netlify injects into `<head>` on
`*.netlify.app` URLs, which otherwise causes React hydration error #418.
