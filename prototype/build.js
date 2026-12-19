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
