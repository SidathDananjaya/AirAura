# AirAura: Project Brief

> **How to use this file:** paste it (or attach it) at the start of a new Claude chat and say
> *"Build this project step by step, following the brief."* Everything Claude needs is here.

---

## 1. The app in one sentence

**AirAura** is a beautiful, fast web app that tells people, in 3 seconds, whether the air outside is
safe to breathe today, and what to do about it (run, open windows, wear a mask, take allergy meds).

**Tagline:** *Know your air. Breathe easy.*

### Other name options (if AirAura is taken)
| Name | Feel |
|------|------|
| **AirAura** (chosen) | Calm, premium, memorable |
| BreatheWell | Friendly, health-focused |
| ClearSky Air | Matches a weather-app family |
| Pollenly | Playful, allergy-first |
| AeroBreathe | A sibling to my AeroAlert weather app |

---

## 2. Who it is for

- **People with asthma or allergies:** they check pollen and pollution every morning.
- **Runners, cyclists, parents:** "Is it OK to exercise outside, or for the kids to play outside?"
- **People in polluted cities:** "Should I open the windows or wear a mask today?"
- **Everyone:** a quick daily glance, like checking the weather.

---

## 3. Tech stack (same as my AeroAlert weather app)

- **Next.js 16** (App Router) with **React 19** and **TypeScript**
- **Tailwind CSS 3** for styling, with dark mode by default (`class` strategy)
- **TanStack Query v5** for data fetching and caching
- **Jotai** for small shared state (the selected place)
- **date-fns** for dates, **react-icons** (Lucide set `lu`) for icons, **clsx + tailwind-merge** for class names
- Deployed on **Netlify** from GitHub

> ⚠️ The installed Next.js version may have breaking changes compared with older docs. Before writing
> code, read the relevant guide in `node_modules/next/dist/docs/` and follow any deprecation notices.

---

## 4. Data sources (all free, **no API key needed**)

Use **Open-Meteo**. Because it needs no key, there is no secret to leak, which avoids the
`.env.local`-on-GitHub problem I had with my weather app.

| Need | Endpoint | Notes |
|------|----------|-------|
| City search / suggestions | `https://geocoding-api.open-meteo.com/v1/search?name=Colombo&count=5` | Returns name, country, lat, lon, timezone |
| Air quality + pollen | `https://air-quality-api.open-meteo.com/v1/air-quality` | See the parameters below |
| UV index + weather context | `https://api.open-meteo.com/v1/forecast` | `uv_index`, `temperature_2m`, `weather_code` |

**Air-quality request parameters:**
```
latitude, longitude, timezone=auto, forecast_days=5,
current=us_aqi,european_aqi,pm2_5,pm10,ozone,nitrogen_dioxide,sulphur_dioxide,carbon_monoxide,
        alder_pollen,birch_pollen,grass_pollen,mugwort_pollen,olive_pollen,ragweed_pollen
hourly=us_aqi,pm2_5,pm10,ozone,grass_pollen,birch_pollen,ragweed_pollen
```

**Important facts to handle:**
- **Pollen data covers Europe only.** Outside Europe the pollen values come back `null`. The UI must
  handle this gracefully with a friendly card like *"Pollen data isn't available for this region yet"*.
  Never show broken zeros or crash. (I live in Sri Lanka, so test this case.)
- Use the **US AQI (0–500)** as the main number because it is the scale most people recognise. Show the
  European AQI as a secondary detail.
- Respect the attribution: show "Air quality data by Open-Meteo / CAMS" in the footer.

---

## 5. Features

### MVP (build first)
1. **Hero AQI card:** big AQI number, a coloured level label ("Good", "Moderate"…), a one-line plain
   advice sentence, the city name and local time. The background colour or glow shifts with the AQI level.
2. **Health advice chips:** short actionable tips based on the current AQI:
   🏃 Outdoor exercise · 🪟 Open windows · 😷 Mask · 👶 Kids & elderly. Each one is ✅ / ⚠️ / ⛔.
3. **Pollutants grid:** PM2.5, PM10, O₃, NO₂, SO₂, CO. Each shows a value, unit, a small level bar and
   a tooltip saying what it is and where it comes from.
4. **Pollen card:** grass, tree (birch/alder/olive) and weed (ragweed/mugwort), each as None / Low /
   Moderate / High with a small icon. Show the "not available in your region" state outside Europe.
5. **UV index card:** value, level and advice ("Sunscreen needed from 10 AM–3 PM").
6. **Next 24 hours:** a horizontal scroll of hourly AQI, colour-coded, with the best hour to go outside
   highlighted (*"Best time for a walk: 7 AM"*).
7. **5-day outlook:** the daily max AQI and dominant pollen level.
8. **City search with suggestions**, plus a **"use my location"** button using browser geolocation.
9. **Remember the last place** in `localStorage`, so the next visit opens straight to it.
10. **Dark / light theme toggle** (dark by default), remembered in `localStorage`.

### Nice-to-have (later)
- ⭐ **Saved places:** home, work, parents' house; swipe between them.
- 🤧 **"My sensitivities" profile:** pick asthma, a grass allergy, etc. Advice becomes personal
  (e.g. highlight grass pollen if the user picked a grass allergy). Store it locally, with no login.
- 📲 **PWA:** installable, offline cache of the last result, app icon, splash screen.
- 🔔 **Morning notification:** "Air is unhealthy today. Keep windows closed."
- 📈 **7-day history chart** of AQI for the saved place.
- 🗺️ **Map view** of nearby AQI (later; Leaflet + OpenStreetMap).

---

## 6. AQI scale (US EPA): use these colours and texts

| AQI | Level | Colour | Advice line |
|-----|-------|--------|-------------|
| 0–50 | Good | Green `#22c55e` | "Great day to be outside. Breathe deep!" |
| 51–100 | Moderate | Yellow `#eab308` | "Air is fine for most. Sensitive people should take it easy." |
| 101–150 | Unhealthy for sensitive groups | Orange `#f97316` | "Limit long outdoor activity if you have asthma or allergies." |
| 151–200 | Unhealthy | Red `#ef4444` | "Reduce time outside. Consider a mask." |
| 201–300 | Very unhealthy | Purple `#a855f7` | "Stay indoors and keep windows closed." |
| 301+ | Hazardous | Maroon `#9f1239` | "Health alert: avoid all outdoor activity." |

Always show the **text label next to the colour** (never colour alone) for accessibility.

---

## 7. Design & UX direction

- **Style:** soft glassmorphism cards on a calm gradient background with a slow ambient "aurora" glow
  whose colour follows the current AQI level (green aura on clean days, orange or red on bad days).
  This is the "Aura" in AirAura.
- **Layout:** a bento grid. 1 column on phones, 2 on tablets, 3 on desktop. The hero AQI card is widest.
- **Typography:** Inter for UI text, a display serif (e.g. Playfair Display) for big headings and numbers.
- **Motion:** gentle fade-up entrance per card (staggered), an animated number count-up on the AQI,
  and slowly drifting particles in the hero whose density reflects pollution. Respect
  `prefers-reduced-motion`.
- **Loading:** skeleton cards with the same shape as the real cards, never a blank page or spinner.
  When switching cities, keep the previous data visible but dimmed until the new data arrives.
- **Errors:** a friendly card with a retry button ("Couldn't reach the air-quality service").
- **Mobile first:** big tap targets (min 44px), a sticky header with search, horizontal scroll for hourly.
- **Accessibility:** good contrast in both themes, `aria-label`s on icon buttons, keyboard-navigable
  search suggestions, visible focus rings.

---

## 8. Suggested project structure

```
src/
  app/
    layout.tsx         # fonts, theme script, providers, footer
    page.tsx           # dashboard (client component)
    providers.tsx      # QueryClientProvider
    atom.ts            # placeAtom (Jotai)
    globals.css
  components/
    Header.tsx, SearchBar.tsx, ThemeToggle.tsx, Footer.tsx
    dashboard/
      AqiHero.tsx, AdviceChips.tsx, PollutantsGrid.tsx, PollenCard.tsx,
      UvCard.tsx, HourlyAqi.tsx, DailyOutlook.tsx, AuraBackground.tsx
  lib/
    airApi.ts          # fetch + types for Open-Meteo
    aqi.ts             # AQI → level, colour, advice; pollen thresholds; "best hour" logic
  types/
    air.ts
  utils/
    cn.ts, format.ts
```

Keep pure logic (AQI levels, advice, best hour) in `lib/aqi.ts` as plain functions so it is easy to test.

---

## 9. Lessons from my last project (please apply them)

1. **No secrets in git.** `.gitignore` must contain `.env*.local` and `.env` from the very first commit.
   Open-Meteo needs no key, but if any key is added later, put it in a `.env.local` (git-ignored) and in
   Netlify → Environment variables, and **redeploy** after changing it.
2. **Netlify hydration error #418.** On production `*.netlify.app` URLs, Netlify injects a line break
   and a "This site is hosted on Netlify…" HTML comment inside `<head>`, which breaks React hydration.
   Fix: in the inline theme `<script>` in `layout.tsx`'s `<head>`, also remove comment nodes and
   whitespace-only text nodes from `document.head` before React hydrates:
   ```js
   try{for(var n=document.head.firstChild;n;){var x=n.nextSibling;if(n.nodeType===8||(n.nodeType===3&&!n.nodeValue.trim()))n.remove();n=x}}catch(e){}
   ```
3. **Hydration-safe client values.** Anything that differs between server and browser (time, theme,
   `localStorage`, `window.location`) must use `useSyncExternalStore` with a proper server snapshot,
   or be read only after mount. Never read them during the first render.
4. **Theme without flash.** Put `class="dark"` on `<html>` by default and use a tiny inline script in
   `<head>` that removes it only if the user saved "light". Add `suppressHydrationWarning` on `<html>`.
5. **Test the production build** (`npm run build && npm start`) before pushing, not just `npm run dev`.

---

## 10. Build plan (step by step)

1. Create the Next.js app (TypeScript, Tailwind, App Router, `src/` dir, ESLint) and install the
   libraries above. Set up `.gitignore`, `.nvmrc` (Node 20+) and a README.
2. Write `types/air.ts` and `lib/airApi.ts` (geocoding + air quality + UV), plus `lib/aqi.ts` helpers.
3. Build the layout: header, search, theme toggle, footer, aura background.
4. Build the cards in this order: AQI hero → advice chips → pollutants → pollen (with the "no data"
   state) → UV → hourly → 5-day.
5. Add loading skeletons, the error state, "use my location" and remembering the last place.
6. Polish: animations, reduced-motion, accessibility pass, mobile check at 375px width.
7. Production build check, then deploy to Netlify. Check the browser console is clean on the live URL.
8. Later: saved places, sensitivities profile, PWA.

---

## 11. Definition of done (MVP)

- [ ] Searching a city or using location shows AQI, advice, pollutants, UV, hourly and 5-day within ~1s.
- [ ] Pollen shows real levels for a European city (e.g. London, Berlin) and the friendly
      "not available" state for a non-European city (e.g. Colombo).
- [ ] Looks great on phone, tablet and desktop, in both dark and light themes.
- [ ] No console errors locally **and** on the live Netlify site (including no React #418).
- [ ] No secrets in the repository.
- [ ] Lighthouse: Performance ≥ 90, Accessibility ≥ 95.
