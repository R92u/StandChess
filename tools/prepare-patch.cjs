'use strict';
const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '..');

function nextVersion(previous, kind) {
  const parts = /^(\d+\.\d+)\.(\d+)([a-z]*)$/.exec(previous);
  if (!parts || !['fix', 'feature'].includes(kind)) throw Error('Укажите тип fix или feature и корректную предыдущую версию.');
  const [, prefix, number, suffix] = parts;
  if (kind === 'feature') return prefix + '.' + (Number(number) + 1);
  const letters = [...suffix];
  let i = letters.length - 1;
  while (i >= 0 && letters[i] === 'z') letters[i--] = 'a';
  if (i < 0) letters.unshift('a');
  else letters[i] = String.fromCharCode(letters[i].charCodeAt(0) + 1);
  return prefix + '.' + number + letters.join('');
}

function prepare(kind, changes) {
  if (!changes.length || changes.some(line => !line.trim())) throw Error('Добавьте описание изменений.');
  const read = file => fs.readFileSync(path.join(root, file), 'utf8');
  const patches = JSON.parse(read('assets/patches.json'));
  const previous = patches[0].version, version = nextVersion(previous, kind);
  const gradle = read('android/app/build.gradle'), feed = read('updates.json');
  const code = Number(gradle.match(/versionCode (\d+)/)?.[1]);
  const previousLabel = /"apkLabel":"([^"]+)"/.exec(feed)?.[1] || /"apkVersion":"([^"]+)"/.exec(feed)?.[1];
  if (!Number.isSafeInteger(code) || code < 1 || !gradle.includes("versionName '" + previous + "'") ||
      previousLabel !== previous || !feed.includes('"apkCode":' + code + ',')) throw Error('Версии Android и сайта расходятся.');
  const base = version.replace(/[a-z]+$/, '');
  const nextFeed = feed.replace(/"apkCode":\d+,"apkVersion":"[^"]+"(?:,"apkLabel":"[^"]+")?/,
    '"apkCode":' + (code + 1) + ',"apkVersion":"' + base + '","apkLabel":"' + version + '"');
  if (nextFeed === feed) throw Error('Не удалось обновить ленту патчей.');
  const files = {
    'assets/patches.json': JSON.stringify([{ version, changes }, ...patches], null, 2) + '\n',
    'android/app/build.gradle': gradle.replace('versionCode ' + code, 'versionCode ' + (code + 1))
      .replace("versionName '" + previous + "'", "versionName '" + version + "'"),
    'updates.json': nextFeed,
  };
  for (const [file, contents] of Object.entries(files)) fs.writeFileSync(path.join(root, file), contents);
  return version;
}
if (require.main === module) {
  try { console.log(prepare(process.argv[2], process.argv.slice(3))); }
  catch (error) { console.error(error.message); process.exitCode = 1; }
}
module.exports = { nextVersion };
