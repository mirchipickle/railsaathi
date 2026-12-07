/**
 * Compacts raw DataMeet Indian Railways JSON files (data/raw/) into lightweight
 * server-side JSON files (data/processed/) suitable for GitHub and Vercel.
 *
 * Usage: node scripts/build-rail-data.mjs
 */
import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const RAW_DIR = path.join(ROOT, "data", "raw");
const OUT_DIR = path.join(ROOT, "data", "processed");

fs.mkdirSync(OUT_DIR, { recursive: true });

const stationsRaw = JSON.parse(
  fs.readFileSync(path.join(RAW_DIR, "stations.json"), "utf8")
);
const trainsRaw = JSON.parse(
  fs.readFileSync(path.join(RAW_DIR, "trains.json"), "utf8")
);
const schedulesRaw = JSON.parse(
  fs.readFileSync(path.join(RAW_DIR, "schedules.json"), "utf8")
);

const stations = [];
for (const feature of stationsRaw.features ?? []) {
  const p = feature.properties ?? {};
  const coords = feature.geometry?.coordinates;
  if (!p.code || !p.name) continue;
  stations.push({
    c: String(p.code).trim().toUpperCase(),
    n: String(p.name).trim(),
    s: p.state ? String(p.state).trim() : "",
    z: p.zone ? String(p.zone).trim() : "",
    lat: Array.isArray(coords) && typeof coords[1] === "number" ? Number(coords[1].toFixed(5)) : null,
    lon: Array.isArray(coords) && typeof coords[0] === "number" ? Number(coords[0].toFixed(5)) : null,
  });
}

const trains = [];
for (const feature of trainsRaw.features ?? []) {
  const p = feature.properties ?? {};
  if (!p.number || !p.name) continue;
  const classes = [
    p.first_ac ? "1A" : "",
    p.second_ac ? "2A" : "",
    p.third_ac ? "3A" : "",
    p.chair_car ? "CC" : "",
    p.first_class ? "FC" : "",
    p.sleeper ? "SL" : "",
  ].filter(Boolean);

  trains.push({
    no: String(p.number).trim(),
    n: String(p.name).trim(),
    fc: p.from_station_code ? String(p.from_station_code).trim().toUpperCase() : "",
    tc: p.to_station_code ? String(p.to_station_code).trim().toUpperCase() : "",
    dep: p.departure ? String(p.departure).slice(0, 5) : "",
    arr: p.arrival ? String(p.arrival).slice(0, 5) : "",
    dh: typeof p.duration_h === "number" ? p.duration_h : 0,
    dm: typeof p.duration_m === "number" ? p.duration_m : 0,
    dist: typeof p.distance === "number" ? p.distance : 0,
    t: p.type ? String(p.type).trim() : "",
    cl: classes,
  });
}

// Group stops by train number and sort chronologically by day and time.
const schedules = {};
for (const row of schedulesRaw) {
  const trainNo = row.train_number ? String(row.train_number).trim() : "";
  const code = row.station_code ? String(row.station_code).trim().toUpperCase() : "";
  if (!trainNo || !code) continue;

  const arr =
    row.arrival && row.arrival !== "None" ? String(row.arrival).slice(0, 5) : "";
  const dep =
    row.departure && row.departure !== "None"
      ? String(row.departure).slice(0, 5)
      : "";
  const day = typeof row.day === "number" ? row.day : 1;

  if (!schedules[trainNo]) {
    schedules[trainNo] = [];
  }
  schedules[trainNo].push([code, arr, dep, day]);
}

function toMinutes(timeStr) {
  if (!timeStr || !timeStr.includes(":")) return 0;
  const [h, m] = timeStr.split(":").map(Number);
  return (h || 0) * 60 + (m || 0);
}

for (const trainNo of Object.keys(schedules)) {
  schedules[trainNo].sort((a, b) => {
    if (a[3] !== b[3]) return a[3] - b[3];
    const ta = toMinutes(a[1] || a[2]);
    const tb = toMinutes(b[1] || b[2]);
    return ta - tb;
  });
}

const writeJson = (filename, data) => {
  const outPath = path.join(OUT_DIR, filename);
  fs.writeFileSync(outPath, JSON.stringify(data), "utf8");
  const size = fs.statSync(outPath).size;
  console.log(`${filename}: ${(size / 1024).toFixed(1)} KB`);
};

writeJson("stations.min.json", stations);
writeJson("trains.min.json", trains);
writeJson("schedules.min.json", schedules);
console.log(
  `Done: ${stations.length} stations, ${trains.length} trains, ${Object.keys(schedules).length} scheduled trains.`
);
