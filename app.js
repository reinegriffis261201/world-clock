"use strict";
const DEFAULT_CITIES = [
  { name: "Ho Chi Minh City", zone: "Asia/Ho_Chi_Minh" },
  { name: "Singapore", zone: "Asia/Singapore" },
  { name: "Tokyo", zone: "Asia/Tokyo" },
  { name: "Seoul", zone: "Asia/Seoul" },
  { name: "Sydney", zone: "Australia/Sydney" },
  { name: "Dubai", zone: "Asia/Dubai" },
  { name: "London", zone: "Europe/London" },
  { name: "Paris", zone: "Europe/Paris" },
  { name: "New York", zone: "America/New_York" },
  { name: "Los Angeles", zone: "America/Los_Angeles" },
  { name: "UTC", zone: "UTC" }
];
const $ = (id) => document.getElementById(id);
let cities = loadCities();

function loadCities() {
  try {
    const saved = JSON.parse(localStorage.getItem("worldClockCities") || "null");
    if (Array.isArray(saved) && saved.length) return saved;
  } catch (e) { /* fall through to defaults */ }
  return DEFAULT_CITIES.slice();
}
function saveCities() { localStorage.setItem("worldClockCities", JSON.stringify(cities)); }

// Minutes east of UTC for a zone at a given instant, via Intl parts.
function offsetMinutes(zone, date) {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: zone, hour12: false,
    year: "numeric", month: "2-digit", day: "2-digit",
    hour: "2-digit", minute: "2-digit", second: "2-digit"
  }).formatToParts(date);
  const get = (t) => Number(parts.find((p) => p.type === t).value);
  const asUTC = Date.UTC(get("year"), get("month") - 1, get("day"), get("hour") % 24, get("minute"), get("second"));
  return Math.round((asUTC - date.getTime()) / 60000);
}
function fmtOffset(mins) {
  const sign = mins < 0 ? "−" : "+";
  const abs = Math.abs(mins);
  const h = Math.floor(abs / 60), m = abs % 60;
  return "UTC" + sign + h + (m ? ":" + String(m).padStart(2, "0") : "");
}
function fmtDiff(mins) {
  if (mins === 0) return "same time as you";
  const abs = Math.abs(mins);
  const h = Math.floor(abs / 60), m = abs % 60;
  const label = (h ? h + "h" : "") + (m ? (h ? " " : "") + m + "m" : "");
  return label + (mins > 0 ? " ahead of you" : " behind you");
}
function hourInZone(zone, date) {
  return Number(new Intl.DateTimeFormat("en-US", { timeZone: zone, hour: "numeric", hour12: false }).format(date)) % 24;
}

function render() {
  const now = new Date();
  const hour12 = $("hourFormat").value === "12";
  const localZone = Intl.DateTimeFormat().resolvedOptions().timeZone;
  const localOffset = offsetMinutes(localZone, now);
  $("statLocal").textContent = new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit", second: "2-digit", hour12 }).format(now);
  $("statZone").textContent = localZone;
  const query = $("searchInput").value.trim().toLowerCase();
  const shown = cities.filter((c) => !query || c.name.toLowerCase().includes(query) || c.zone.toLowerCase().includes(query));
  let daytime = 0;
  $("cityGrid").innerHTML = shown.map((c) => {
    const hour = hourInZone(c.zone, now);
    const isDay = hour >= 6 && hour < 18;
    if (isDay) daytime++;
    const time = new Intl.DateTimeFormat("en-GB", { timeZone: c.zone, hour: "2-digit", minute: "2-digit", second: "2-digit", hour12 }).format(now);
    const day = new Intl.DateTimeFormat("en-GB", { timeZone: c.zone, weekday: "short", day: "numeric", month: "short" }).format(now);
    const off = offsetMinutes(c.zone, now);
    return `<div class="city${isDay ? "" : " night"}">
      <button class="remove" data-zone="${c.zone}" title="Remove" aria-label="Remove ${c.name}">✕</button>
      <h3>${isDay ? "☀️" : "🌙"} ${c.name}</h3>
      <div class="time">${time}</div>
      <div class="meta">${day} · ${fmtOffset(off)}<br>${fmtDiff(off - localOffset)} · ${c.zone}</div>
    </div>`;
  }).join("") || '<p class="muted">No city matches your search.</p>';
  $("statCities").textContent = shown.length;
  $("statDay").textContent = daytime;
  document.querySelectorAll(".remove").forEach((btn) => btn.addEventListener("click", () => {
    cities = cities.filter((c) => c.zone !== btn.dataset.zone);
    saveCities(); render();
  }));
}

function fillZoneSelect() {
  const zones = (Intl.supportedValuesOf ? Intl.supportedValuesOf("timeZone") : DEFAULT_CITIES.map((c) => c.zone));
  $("zoneSelect").innerHTML = zones.map((z) => `<option value="${z}">${z.replace(/_/g, " ")}</option>`).join("");
}
$("addBtn").addEventListener("click", () => {
  const zone = $("zoneSelect").value;
  if (cities.some((c) => c.zone === zone)) { $("copyNote").textContent = "That time zone is already in the list."; return; }
  const name = zone.split("/").pop().replace(/_/g, " ");
  cities.push({ name, zone }); saveCities(); render();
  $("copyNote").textContent = "Added " + name + ".";
});
$("resetBtn").addEventListener("click", () => { cities = DEFAULT_CITIES.slice(); saveCities(); render(); });
$("copyBtn").addEventListener("click", async () => {
  const now = new Date();
  const lines = cities.map((c) => c.name + ": " + new Intl.DateTimeFormat("en-GB", { timeZone: c.zone, hour: "2-digit", minute: "2-digit" }).format(now) + " (" + fmtOffset(offsetMinutes(c.zone, now)) + ")");
  try { await navigator.clipboard.writeText(lines.join("\n")); $("copyNote").textContent = "Copied " + lines.length + " city times."; }
  catch (e) { $("copyNote").textContent = "Copy failed — your browser blocked clipboard access."; }
});
$("searchInput").addEventListener("input", render);
$("hourFormat").addEventListener("change", render);
fillZoneSelect();
render();
setInterval(render, 1000);
