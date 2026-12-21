# SkyCast — Weather Intelligence

A responsive weather dashboard built with React and Vite. It uses the Open-Meteo APIs to search locations and retrieve current conditions and a five-day forecast. No API key is required.

## Features

- Search for cities worldwide using geocoding
- Current conditions: temperature, feels-like temperature, humidity, wind and precipitation
- Five-day daily forecast
- Browser geolocation (permission required)
- Celsius / Fahrenheit toggle
- Sunrise, sunset and UV index
- Loading, empty and error states
- Responsive layout for desktop and mobile

## Tech stack

- React 18
- Vite
- JavaScript (ES6+)
- CSS
- Open-Meteo Geocoding API and Forecast API
- GitHub Actions / GitHub Pages

## Run locally

Requirements: Node.js 18 or newer.

```bash
npm install
npm run dev
```

Open the local URL printed by Vite (usually http://localhost:5173).

## Production build

```bash
npm run build
npm run preview
```

The production files are generated in `dist/`.

## Deploy to GitHub Pages

1. Create a new **public** GitHub repository, for example `skycast-weather-app`.
2. Upload all files and folders from this project to the repository root.
3. Open **Settings → Pages** in the repository.
4. Under **Build and deployment**, choose **GitHub Actions** as the source.
5. Push to the `main` branch. The included workflow builds the app and publishes it.
6. After the workflow succeeds, open the URL shown in **Settings → Pages**.

If your default branch is not `main`, edit `.github/workflows/deploy.yml` and change the branch name in the `push` trigger.

## API notes

- Geocoding: `https://geocoding-api.open-meteo.com/v1/search`
- Forecast: `https://api.open-meteo.com/v1/forecast`
- Open-Meteo documentation: https://open-meteo.com/en/docs

No secret API key or environment variable is required.

## Suggested resume entry

**SkyCast – Weather Intelligence | React.js, JavaScript, Vite, CSS, REST APIs**

- Developed a responsive weather dashboard using React.js and integrated Open-Meteo REST APIs to retrieve real-time weather conditions and five-day forecasts.
- Implemented city search, browser-based geolocation, Celsius/Fahrenheit conversion, and weather metrics including humidity, wind speed, precipitation, sunrise and sunset.
- Added asynchronous data fetching, loading and error states, and a mobile-responsive interface; deployed the production build using GitHub Actions and GitHub Pages.

Only include the deployment claim after your GitHub Pages workflow succeeds and you have tested the published URL.
