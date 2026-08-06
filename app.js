/* ===========================================================================
   FoxWatch — Fox Activity Tonight
   Plain vanilla JavaScript. Runs entirely in the visitor's browser.
   No server, no API keys.
   =========================================================================== */

/* ---- 1. The fox hotspots (add more here later) ------------------------- */
const LOCATIONS = [
  { name: "Melbourne (urban)",   lat: -37.8136, lon: 144.9631 },
  { name: "Adelaide Hills",      lat: -35.0200, lon: 138.7500 },
  { name: "UK woodland (New Forest)", lat: 50.8798, lon: -1.6003 },
  { name: "Finland (Lapland)",   lat: 66.5039, lon: 25.7294 },
];

/* ---- 2. Moon phase (pure maths, no internet needed) -------------------- */
// A "synodic month" — new moon to new moon — is ~29.53 days.
// We measure how far we are through one, starting from a known new moon.
function getMoonPhase(date) {
  const SYNODIC = 29.53058867;                       // days
  const knownNewMoon = Date.UTC(2000, 0, 6, 18, 14); // 6 Jan 2000, 18:14 UTC
  const daysSince = (date.getTime() - knownNewMoon) / 86400000;

  let phase = (daysSince % SYNODIC) / SYNODIC;        // 0 = new, 0.5 = full
  if (phase < 0) phase += 1;

  // Illumination: 0 at new moon, 1 at full moon.
  const illumination = (1 - Math.cos(2 * Math.PI * phase)) / 2;

  return { phase, illumination };
}

function moonName(phase) {
  if (phase < 0.03 || phase > 0.97) return { name: "New Moon",        emoji: "🌑" };
  if (phase < 0.22)                 return { name: "Waxing Crescent", emoji: "🌒" };
  if (phase < 0.28)                 return { name: "First Quarter",   emoji: "🌓" };
  if (phase < 0.47)                 return { name: "Waxing Gibbous",  emoji: "🌔" };
  if (phase < 0.53)                 return { name: "Full Moon",       emoji: "🌕" };
  if (phase < 0.72)                 return { name: "Waning Gibbous",  emoji: "🌖" };
  if (phase < 0.78)                 return { name: "Last Quarter",    emoji: "🌗" };
  return { name: "Waning Crescent", emoji: "🌘" };
}

/* ---- 3. Weather from Open-Meteo (free, no key) ------------------------- */
async function getWeather(lat, lon) {
  const url =
    "https://api.open-meteo.com/v1/forecast" +
    `?latitude=${lat}&longitude=${lon}` +
    "&current=temperature_2m,precipitation,cloud_cover,wind_speed_10m" +
    "&timezone=auto";

  const res = await fetch(url);
  if (!res.ok) throw new Error("Weather request failed");
  const data = await res.json();
  const c = data.current;
  return {
    temp:  c.temperature_2m,   // °C
    rain:  c.precipitation,    // mm
    cloud: c.cloud_cover,      // %
    wind:  c.wind_speed_10m,   // km/h
    time:  c.time,             // ISO local time e.g. "2026-08-06T21:30"
  };
}

/* ---- 4. The playful activity heuristic --------------------------------- */
// Combines moon, weather and time of day into a 0–100 score.
function scoreActivity({ illumination, weather }) {
  let score = 50;
  const notes = [];

  // Time of day — foxes are most active at night / dusk / dawn.
  let hour = new Date().getHours();
  if (weather && weather.time) hour = parseInt(weather.time.slice(11, 13), 10);
  if (hour >= 19 || hour <= 5) { score += 15; notes.push("it's dark out"); }
  else if (hour >= 17 || hour <= 7) { score += 8; notes.push("dusk/dawn — prime fox hours"); }
  else { score -= 10; notes.push("broad daylight (foxes lie low)"); }

  // Moonlight — brighter = easier to spot a fox.
  score += (illumination - 0.5) * 40;
  if (illumination > 0.7) notes.push("bright moon lights the ground");
  else if (illumination < 0.2) notes.push("dark, moonless night");

  if (weather) {
    // Cloud hides the moon.
    score -= (weather.cloud / 100) * 15;
    // Rain keeps foxes tucked away.
    if (weather.rain > 2) { score -= 30; notes.push("heavy rain"); }
    else if (weather.rain > 0) { score -= 15; notes.push("some rain"); }
    else notes.push("dry");
    // Strong wind unsettles them.
    if (weather.wind > 30) { score -= 15; notes.push("very windy"); }
    else if (weather.wind > 15) score -= 7;
    // Comfortable temperatures are best.
    if (weather.temp < 0 || weather.temp > 30) { score -= 15; notes.push("harsh temperature"); }
    else if (weather.temp < 5 || weather.temp > 25) score -= 7;
  }

  score = Math.max(0, Math.min(100, Math.round(score)));

  let level = "Low";
  if (score >= 66) level = "High";
  else if (score >= 40) level = "Moderate";

  // Build a short human reason from the two most relevant notes.
  const reason = notes.slice(0, 2).join(", ") || "conditions look ordinary";
  return { score, level, reason };
}

/* ---- 5. Wire it all up to the page ------------------------------------- */
function fmt(value, unit, digits = 0) {
  return value == null || Number.isNaN(value)
    ? "—"
    : `${Number(value).toFixed(digits)}${unit}`;
}

async function update(location) {
  // Moon first — it never fails.
  const { phase, illumination } = getMoonPhase(new Date());
  const moon = moonName(phase);
  document.getElementById("moon-emoji").textContent = moon.emoji;
  document.getElementById("moon-name").textContent = moon.name;
  document.getElementById("moon-illum").textContent = Math.round(illumination * 100) + "%";

  // Weather next — this one can fail (offline / API down).
  let weather = null;
  try {
    weather = await getWeather(location.lat, location.lon);
    document.getElementById("temp-value").textContent  = fmt(weather.temp, "°C");
    document.getElementById("rain-value").textContent  = fmt(weather.rain, " mm", 1);
    document.getElementById("wind-value").textContent  = fmt(weather.wind, " km/h");
    document.getElementById("cloud-value").textContent = fmt(weather.cloud, "%");
    document.getElementById("localtime-value").textContent =
      weather.time ? weather.time.slice(11, 16) : "—";
  } catch (err) {
    for (const id of ["temp-value", "rain-value", "wind-value", "cloud-value", "localtime-value"]) {
      document.getElementById(id).textContent = "—";
    }
    console.warn("Weather unavailable:", err);
  }

  // Verdict.
  const { score, level, reason } = scoreActivity({ illumination, weather });
  const levelEl = document.getElementById("verdict-level");
  levelEl.textContent = `${level} · ${score}/100`;
  levelEl.className = "verdict-score level-" + level.toLowerCase();

  let reasonText = reason.charAt(0).toUpperCase() + reason.slice(1) + ".";
  if (!weather) reasonText += " (Couldn't load weather — based on moon & time only.)";
  document.getElementById("verdict-reason").textContent = reasonText;
}

function init() {
  const select = document.getElementById("location-select");
  LOCATIONS.forEach((loc, i) => {
    const opt = document.createElement("option");
    opt.value = i;
    opt.textContent = loc.name;
    select.appendChild(opt);
  });
  select.addEventListener("change", () => update(LOCATIONS[select.value]));
  update(LOCATIONS[0]);
}

/* ---- 6. Tabbed nav: highlight the section you're looking at ------------ */
function initTabs() {
  const tabs = [...document.querySelectorAll(".tab")];
  const sections = tabs
    .map((t) => document.querySelector(t.getAttribute("href")))
    .filter(Boolean);

  function setActive(id) {
    tabs.forEach((t) => t.classList.toggle("active", t.getAttribute("href") === "#" + id));
  }

  // Update on click straight away…
  tabs.forEach((t) =>
    t.addEventListener("click", () => setActive(t.getAttribute("href").slice(1)))
  );

  // …and as you scroll past each section.
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((e) => { if (e.isIntersecting) setActive(e.target.id); });
    },
    { rootMargin: "-40% 0px -55% 0px" }
  );
  sections.forEach((s) => observer.observe(s));
}

/* ---- 7. Click-to-load YouTube players for the camera embeds ----------- */
function initCamPlayers() {
  document.querySelectorAll(".cam-player").forEach((player) => {
    const btn = player.querySelector(".cam-play");
    if (!btn) return;
    btn.addEventListener("click", () => {
      const id = player.dataset.embed;
      const iframe = document.createElement("iframe");
      // youtube-nocookie = privacy-friendly; autoplay once the user has clicked.
      iframe.src = `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0`;
      iframe.title = "Live fox camera";
      iframe.allow = "autoplay; encrypted-media; picture-in-picture; fullscreen";
      iframe.allowFullscreen = true;
      iframe.loading = "lazy";
      player.innerHTML = "";
      player.appendChild(iframe);
    });
  });
}

init();
initTabs();
initCamPlayers();
