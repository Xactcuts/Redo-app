#!/usr/bin/env node
// Geokodar platser i vattenplatser.json som saknar koordinater, via Nominatim (OpenStreetMap).
// Körs manuellt – aldrig av appen.
//
//   NOMINATIM_CONTACT="din@epost.se" node scripts/geokoda-vattenplatser.mjs [sökväg-till-json]
//
// PowerShell:
//   $env:NOMINATIM_CONTACT = "din@epost.se"; node scripts/geokoda-vattenplatser.mjs
//
// Regler från Nominatims användarvillkor (operations.osmfoundation.org/policies/nominatim):
// högst 1 anrop per sekund och en User-Agent som identifierar den som kör.
// Sökningen är `namn, adress, ort, Sverige`. Ger den ingen träff görs en reservsökning på
// `adress, ort, Sverige`. Resultatet skrivs tillbaka till filen efter varje träff, så att
// ett avbrott inte gör att man måste börja om. Platser som redan har lat/lng hoppas över.

import { readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const here = path.dirname(fileURLToPath(import.meta.url));
const file = path.resolve(process.argv[2] ?? path.join(here, '..', 'src', 'data', 'vattenplatser.json'));
const contact = process.env.NOMINATIM_CONTACT?.trim();

if (!contact) {
  console.error(
    'Miljövariabeln NOMINATIM_CONTACT saknas.\n' +
      'Nominatim kräver att den som anropar går att kontakta (e-post eller webbadress).\n' +
      'Exempel (PowerShell): $env:NOMINATIM_CONTACT = "din@epost.se"; node scripts/geokoda-vattenplatser.mjs',
  );
  process.exit(1);
}

const USER_AGENT = `REDO-geokodning/1.0 (${contact})`;
const ENDPOINT = 'https://nominatim.openstreetmap.org/search';
const DELAY_MS = 1100; // lite över 1 s, så att vi aldrig gör mer än ett anrop per sekund

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let lastCall = 0;

async function search(q) {
  const wait = lastCall + DELAY_MS - Date.now();
  if (wait > 0) await sleep(wait);
  lastCall = Date.now();
  const url = `${ENDPOINT}?${new URLSearchParams({ q, format: 'jsonv2', limit: '1', countrycodes: 'se', 'accept-language': 'sv' })}`;
  const res = await fetch(url, { headers: { 'User-Agent': USER_AGENT, Accept: 'application/json' } });
  if (res.status === 429 || res.status === 403) {
    throw new Error(`Nominatim svarade ${res.status}. Vänta en stund och kör igen – redan hittade platser är sparade.`);
  }
  if (!res.ok) throw new Error(`Nominatim svarade ${res.status} för "${q}"`);
  const hits = await res.json();
  return hits[0] ? { lat: Number(Number(hits[0].lat).toFixed(6)), lng: Number(Number(hits[0].lon).toFixed(6)), visa: hits[0].display_name } : null;
}

const join = (...parts) => parts.map((p) => (p ?? '').trim()).filter(Boolean).join(', ');

async function main() {
  const raw = await readFile(file, 'utf8');
  const data = JSON.parse(raw);
  const places = Array.isArray(data) ? data : data.platser;
  if (!Array.isArray(places)) throw new Error(`Hittar ingen lista med platser i ${file}`);

  const todo = places.filter((p) => p.lat == null || p.lng == null);
  console.log(`${places.length} platser, ${todo.length} saknar koordinater. Fil: ${file}`);

  const notFound = [];
  let found = 0;
  for (const [i, p] of todo.entries()) {
    const prefix = `[${i + 1}/${todo.length}] ${p.id} ${p.namn}`;
    let hit = await search(join(p.namn, p.adress, p.ort, 'Sverige'));
    let how = 'namn + adress';
    if (!hit && p.adress) {
      hit = await search(join(p.adress, p.ort, 'Sverige'));
      how = 'bara adress';
    }
    if (!hit) {
      console.log(`${prefix}: hittades inte`);
      notFound.push(p);
      continue;
    }
    p.lat = hit.lat;
    p.lng = hit.lng;
    found++;
    console.log(`${prefix}: ${hit.lat}, ${hit.lng} (${how}) – ${hit.visa}`);
    await writeFile(file, JSON.stringify(data, null, 2) + '\n', 'utf8');
  }

  console.log(`\nKlart: ${found} hittade, ${notFound.length} hittades inte.`);
  if (notFound.length) {
    console.log('\nHittades inte – fyll i lat/lng för hand (t.ex. högerklick i OpenStreetMap):');
    for (const p of notFound) console.log(`  ${p.id}  ${join(p.namn, p.adress, p.ort)}`);
  }
  console.log('\nKontrollera träffarna på en karta innan du committar – Nominatim kan välja fel plats med samma namn.');
}

main().catch((e) => {
  console.error(e.message ?? e);
  process.exit(1);
});
