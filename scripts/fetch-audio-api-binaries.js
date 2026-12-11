#!/usr/bin/env node
/**
 * Hämtar react-native-audio-api:s färdiga Android-binärer på Windows.
 *
 * Paketets Gradle-uppgift `downloadPrebuiltBinaries` kör
 * scripts/download-prebuilt-binaries.sh i Git Bash, men Git för Windows saknar
 * `unzip`, så uppackningen stoppar och t.ex. libopusfile.a saknas vid bygget.
 * Skriptet hoppar över arkiv vars filer redan finns. Därför lägger vi filerna
 * på plats först (körs som `postinstall`), och då går Gradle-uppgiften igenom
 * utan att något i node_modules ändras.
 *
 * - Taggen och adressen läses från paketets eget skript.
 * - Varje arkiv kontrolleras mot sha256 i PINNED innan det packas upp.
 *   Paketet har bara kontrollsummor för iOS (Package.swift). Android-värdena
 *   kommer från GitHub-releasens digests, och för iOS-arkiven stämmer de med
 *   Package.swift.
 * - Uppackningen görs med Windows egen tar.exe (bsdtar), som klarar zip.
 * - På macOS och Linux görs ingenting, eftersom unzip finns där.
 *
 * När paketet byter tagg: hämta de nya värdena med
 *   curl -s https://api.github.com/repos/software-mansion-labs/rn-audio-libs/releases/tags/<TAGG>
 * (fältet "digest" per arkiv) och lägg in dem i PINNED.
 */
'use strict';

const fs = require('fs');
const os = require('os');
const path = require('path');
const crypto = require('crypto');
const { Buffer } = require('buffer');
const { execFileSync } = require('child_process');

const PINNED = {
  'v4.0.0': {
    'android.zip':
      '5f6d01fc82cb736f00485f40d78735414494096a3a14be616c17666babbc046a',
    'jniLibs.zip':
      '10d29ce385ffaee74c1bcdedef0794a7fa53a035390f5c0766e33c75ba21beee',
    'include_ffmpeg.zip':
      '1090eb8bc4eec4db3f22f53c5c86a377109114cfb7743cfbf9160d32c3f20bdf',
  },
};

const ABIS = ['armeabi-v7a', 'arm64-v8a', 'x86_64', 'x86'];
const STATIC_LIBS = [
  'libopusfile',
  'libopus',
  'libogg',
  'libvorbis',
  'libvorbisenc',
  'libvorbisfile',
];
const FFMPEG_LIBS = ['libavcodec', 'libavformat', 'libavutil', 'libswresample'];
const FFMPEG_HEADERS = [
  'libavcodec/avcodec.h',
  'libavformat/avformat.h',
  'libavutil/avutil.h',
  'libswresample/swresample.h',
];

const ROOT = path.resolve(__dirname, '..');
const PKG = path.join(ROOT, 'node_modules', 'react-native-audio-api');

function log(msg) {
  console.log(`[audio-api-binaries] ${msg}`);
}

class FetchError extends Error {}

function fail(msg) {
  throw new FetchError(msg);
}

function readShVar(sh, name) {
  const m = sh.match(new RegExp(`^${name}="([^"]+)"`, 'm'));
  if (!m) {
    fail(`hittade inte ${name} i download-prebuilt-binaries.sh`);
  }
  return m[1];
}

function buildOptions() {
  const pkg = JSON.parse(fs.readFileSync(path.join(ROOT, 'package.json'), 'utf8'));
  const opts = pkg['react-native-audio-api'] || {};
  return {
    ffmpeg: opts.enableFFmpeg === true,
    skipStatic: opts.disableStaticExternalLibs === true,
  };
}

function allExist(files) {
  return files.every(f => fs.existsSync(f));
}

async function download(url, dest) {
  for (let attempt = 1; attempt <= 3; attempt++) {
    try {
      const res = await fetch(url, { redirect: 'follow' });
      if (!res.ok) {
        throw new Error(`HTTP ${res.status}`);
      }
      fs.writeFileSync(dest, Buffer.from(await res.arrayBuffer()));
      return;
    } catch (e) {
      if (attempt === 3) {
        fail(`nedladdningen misslyckades: ${url} (${e.message})`);
      }
      log(`försök ${attempt}/3 misslyckades (${e.message}), försöker igen`);
      await new Promise(r => setTimeout(r, 5000));
    }
  }
}

function sha256(file) {
  return crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex');
}

async function main() {
  if (process.platform !== 'win32') {
    return;
  }
  const shPath = path.join(PKG, 'scripts', 'download-prebuilt-binaries.sh');
  if (!fs.existsSync(shPath)) {
    log('react-native-audio-api är inte installerat, hoppar över');
    return;
  }
  const sh = fs.readFileSync(shPath, 'utf8');
  const baseUrl = readShVar(sh, 'MAIN_DOWNLOAD_URL');
  const tag = readShVar(sh, 'TAG');
  const pins = PINNED[tag];
  if (!pins) {
    fail(
      `ingen kontrollsumma för taggen ${tag}. Lägg in den nya taggens ` +
        'sha256 i PINNED i scripts/fetch-audio-api-binaries.js (se kommentaren överst).',
    );
  }

  const external = path.join(PKG, 'common', 'cpp', 'audioapi', 'external');
  const jniDir = path.join(PKG, 'android', 'src', 'main');
  const { ffmpeg, skipStatic } = buildOptions();

  // Samma arkiv, mål och kontroll som i paketets skript (artifacts_present).
  const archives = [];
  if (!skipStatic) {
    archives.push({
      name: 'android.zip',
      dest: external,
      expect: ABIS.flatMap(abi =>
        STATIC_LIBS.map(lib => path.join(external, 'android', abi, `${lib}.a`)),
      ),
    });
  }
  if (ffmpeg) {
    archives.push({
      name: 'jniLibs.zip',
      dest: jniDir,
      expect: ABIS.flatMap(abi =>
        FFMPEG_LIBS.map(lib => path.join(jniDir, 'jniLibs', abi, `${lib}.so`)),
      ),
    });
    archives.push({
      name: 'include_ffmpeg.zip',
      dest: external,
      expect: FFMPEG_HEADERS.map(h => path.join(external, 'include_ffmpeg', h)),
    });
  }

  const tar = path.join(process.env.SystemRoot || 'C:\\Windows', 'System32', 'tar.exe');
  const todo = archives.filter(a => !allExist(a.expect));
  if (todo.length === 0) {
    log(`binärerna för ${tag} finns redan`);
    return;
  }
  if (!fs.existsSync(tar)) {
    fail(`hittade inte ${tar}, som behövs för att packa upp zip-filer`);
  }

  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'audioapi-binaries-'));
  try {
    for (const a of todo) {
      const expected = pins[a.name];
      if (!expected) {
        fail(`ingen kontrollsumma för ${a.name} (${tag}) i PINNED`);
      }
      const url = `${baseUrl}/${tag}/${a.name}`;
      const zip = path.join(tmp, a.name);
      log(`laddar ner ${url}`);
      await download(url, zip);

      const actual = sha256(zip);
      if (actual !== expected) {
        fail(
          `fel kontrollsumma för ${a.name}\n  väntad:  ${expected}\n  fick:    ${actual}\n` +
            'Arkivet packas inte upp.',
        );
      }
      log(`sha256 stämmer för ${a.name}`);

      fs.mkdirSync(a.dest, { recursive: true });
      execFileSync(tar, ['-xf', zip, '-C', a.dest], { stdio: 'inherit' });
      fs.rmSync(path.join(a.dest, '__MACOSX'), { recursive: true, force: true });

      const missing = a.expect.filter(f => !fs.existsSync(f));
      if (missing.length > 0) {
        fail(`${a.name} är uppackat men saknar bland annat ${missing[0]}`);
      }
      log(`${a.name} är uppackat till ${path.relative(ROOT, a.dest)}`);
    }
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
}

main().catch(e => {
  const msg = e instanceof FetchError ? e.message : e.stack || String(e);
  console.error(`[audio-api-binaries] FEL: ${msg}`);
  process.exitCode = 1;
});
