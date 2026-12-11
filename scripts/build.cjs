#!/usr/bin/env node
'use strict';

const fs = require('node:fs');
const path = require('node:path');

const ROOT = path.resolve(__dirname, '..');
const SRC = path.join(ROOT, 'src');
const DIST = path.join(ROOT, 'dist');

const SCRIPT_GROUPS = [
  ['vendor/three.min.js'],
  ['data/campus-data.js', 'data/city-data.js'],
  ['data/terrain-survey.js'],
  ['data/plant-models.js'],
  ['vendor/course-reflector.js'],
  ['vendor/local-rgbe-loader.js'],
  ['data/embedded.js'],
  ['js/01-core.js'],
  ['js/02-materials-finishing.js'],
  ['js/03-leaf-clusters.js'],
  ['js/04-exterior-details.js'],
  ['js/05-facades-east-precinct.js'],
  ['js/06-stairs-plazas-sports.js'],
  ['js/07-walkers.js'],
  ['js/08-terrain-weights.js'],
  ['js/09-botanical-foliage.js'],
  ['js/10-wide-city.js'],
  ['js/11-lamps.js'],
  ['js/12-material-calibration.js'],
  ['js/13-app-runtime.js'],
];

function readSrc(relPath) {
  return fs.readFileSync(path.join(SRC, relPath), 'utf8');
}

function build() {
  const template = readSrc('index.template.html');
  const style = readSrc('styles/main.css');
  const eol = template.includes('\r\n') ? '\r\n' : '\n';

  const scriptsHtml = SCRIPT_GROUPS.map((group) => {
    const body = group.map(readSrc).join('');
    return `<script>${body}</script>${eol}`;
  }).join('');

  const output = template
    .replace('{{INLINE_STYLE}}', () => style)
    .replace('{{INLINE_SCRIPTS}}', () => scriptsHtml);

  fs.mkdirSync(DIST, { recursive: true });
  const outPath = path.join(DIST, 'index.html');
  fs.writeFileSync(outPath, output, 'utf8');

  if (process.argv.includes('--with-legacy-name')) {
    fs.writeFileSync(path.join(DIST, '北工大平乐园3D校园.html'), output, 'utf8');
  }

  const sizeMB = (Buffer.byteLength(output, 'utf8') / (1024 * 1024)).toFixed(2);
  console.log(`Built ${path.relative(ROOT, outPath)} (${sizeMB} MB)`);
}

build();
