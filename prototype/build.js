// Generates the static clickable prototype into prototype/.
const fs = require('fs');
const path = require('path');
const { shell } = require('./lib');

// The prototype shares the app's stylesheet so both stay on the same visual language.
const fsx = require('fs');
fsx.writeFileSync(
  path.join(__dirname, 'style.css'),
  fsx.readFileSync(path.join(__dirname, '..', 'app', 'globals.css'), 'utf8') +
    '\n' +
    fsx.readFileSync(path.join(__dirname, 'extra.css'), 'utf8'),
  'utf8'
);

const screens = [...require('./screens-patient'), ...require('./screens-staff'), ...require('./screens-extra')];

let written = 0;
for (const s of screens) {
  const html = shell(s);
  fs.writeFileSync(path.join(__dirname, s.file), html, 'utf8');
  written++;
}
console.log(`Wrote ${written} prototype screens to ${__dirname}`);

// The prototype's Arabic comes from the same table as the app, so there is only one place to edit.
const i18nSrc = fsx.readFileSync(path.join(__dirname, '..', 'lib', 'i18n.ts'), 'utf8');
const entries = {};
const re = /(?:'([^']+)'|"([^"]+)")\s*:\s*\{\s*en:\s*(?:'([^']*)'|"([^"]*)")\s*,\s*ar:\s*(?:'([^']*)'|"([^"]*)")/g;
let m;
while ((m = re.exec(i18nSrc))) {
  const en = (m[3] ?? m[4] ?? '').trim();
  const ar = (m[5] ?? m[6] ?? '').trim();
  if (en && ar && en !== ar) entries[en] = ar;
}
fs.writeFileSync(
  path.join(__dirname, 'dict.js'),
  'window.ALAMEIN_DICT = ' + JSON.stringify(entries, null, 1) + ';\n',
  'utf8'
);
console.log('Wrote dict.js with ' + Object.keys(entries).length + ' entries');
