/* eslint-env node */
/* global AbortSignal */
// Hämtar stugor, rastskydd och hjälptelefoner i de svenska fjällen från OpenStreetMap
// och sparar dem i src/data/fjallPois.json, som följer med appen.
// Kör: node scripts/update-fjall-pois.js   (gärna inför varje fjällsäsong)
// Data © OpenStreetMaps bidragsgivare, ODbL 1.0.
const fs = require('fs');
const path = require('path');

const SERVERS = ['https://overpass-api.de/api/interpreter', 'https://maps.mail.ru/osm/tools/overpass/api/interpreter'];
// Fjällkedjan i delar (syd, väst, nord, öst), från Dalarna till Norrbotten.
// Närmaste remsan av Norge följer med – bra för den som går över gränsen.
const BOXES = [
  [61.0, 11.9, 62.5, 14.0],
  [62.5, 11.9, 63.7, 14.5],
  [63.7, 12.5, 65.0, 15.5],
  [65.0, 13.5, 66.2, 17.5],
  [66.2, 14.8, 67.3, 19.5],
  [67.3, 16.0, 68.2, 21.5],
  [68.2, 17.5, 69.1, 23.0],
];
const SHELTER_OK = '^(basic_hut|weather_shelter|lean_to|rock_shelter)$';
const query = (b) => {
  const bbox = b.join(',');
  return `[out:json][timeout:120];
(
  nwr["tourism"~"^(alpine_hut|wilderness_hut)$"](${bbox});
  nwr["amenity"="shelter"][!"shelter_type"](${bbox});
  nwr["amenity"="shelter"]["shelter_type"~"${SHELTER_OK}"](${bbox});
  node["emergency"="phone"](${bbox});
);
out center tags;`;
};

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function fetchBox(b) {
  for (let attempt = 0; attempt < 4; attempt++) {
    for (const url of SERVERS) {
      try {
        const res = await fetch(url, {
          method: 'POST',
          headers: { 'Content-Type': 'application/x-www-form-urlencoded', 'User-Agent': 'REDO-Fjallkartan/1.0 (+https://getredo.app; kontakt@getredo.app)' },
          body: 'data=' + encodeURIComponent(query(b)),
          signal: AbortSignal.timeout(150000),
        });
        if (!res.ok) throw new Error(String(res.status));
        return (await res.json()).elements;
      } catch (e) {
        console.log('  försök', attempt + 1, url.split('/')[2], e.message);
      }
    }
    await sleep(10000);
  }
  throw new Error('gick inte att hämta ' + b.join(','));
}

async function run() {
  const byId = new Map();
  for (const b of BOXES) {
    const els = await fetchBox(b);
    console.log(b.join(','), els.length);
    for (const el of els) {
      const lat = el.lat ?? el.center?.lat;
      const lon = el.lon ?? el.center?.lon;
      const t = el.tags || {};
      if (lat == null || lon == null) continue;
      const kind = t.emergency === 'phone' ? 'phone' : t.tourism ? 'hut' : 'shelter';
      byId.set(`${el.type[0]}${el.id}`, [`${el.type[0]}${el.id}`, kind, +lat.toFixed(5), +lon.toFixed(5), t.name || '']);
    }
    await sleep(3000);
  }
  const rows = [...byId.values()].sort((a, b) => a[0].localeCompare(b[0]));
  const out = { source: 'OpenStreetMap (ODbL 1.0)', fetched: new Date().toISOString().slice(0, 10), pois: rows };
  fs.writeFileSync(path.join(__dirname, '..', 'src', 'data', 'fjallPois.json'), JSON.stringify(out));
  const count = {};
  rows.forEach((r) => {
    count[r[1]] = (count[r[1]] || 0) + 1;
  });
  console.log('totalt', rows.length, count);
}
run().catch((e) => {
  console.error(e.message);
  process.exitCode = 1;
});
