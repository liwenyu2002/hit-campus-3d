'use strict'
const fs = require('node:fs')
const path = require('node:path')
const zlib = require('node:zlib')
const assert = require('node:assert/strict')
const esbuild = require('esbuild')

process.chdir(path.resolve(__dirname, '..'))
const read = file => fs.readFileSync(file, 'utf8')
const data = file => read('src/data/' + file + '.json')
const assetImport = "import charts29 from './data/air.json'"
const source = read('src/viewer.js')
assert(source.includes(assetImport), 'Missing flight height data import')
// Keep the grid data next to the rest of the scene without any asynchronous imports.
const viewer = source.replace(assetImport, () => 'const charts29=' + data('air'))
const compiled = esbuild.buildSync({
  stdin: { contents: viewer, resolveDir: path.resolve('src') },
  target: 'es2020',
  bundle: true,
  minify: true,
  legalComments: 'inline',
  write: false
}).outputFiles[0].text

const regionCode = esbuild.buildSync({
  entryPoints: ['src/regions/visit.js'],
  loader: {'.css':'text'},
  target: 'es2020', bundle: true, minify: true,
  legalComments: 'inline', write: false
}).outputFiles[0].text.replace(/[ \t]+(?=\n)/g,'')
const credits = ['three', 'lucide'].map(name => read('licenses/' + name + '.txt')).join('\n')
const template = read('src/viewer.html')
const start = read('src/load.js') + '\n'
const preload = String.raw`window.hitPart26('textures');window.hitPart26('district'+(location.hash.match(/^#(?:walk|view|place|tour|bus|chase)-([012])-/)?.[1]||0)).catch(()=>{});`
function render(embedded) {
  // The export dialog inserts the same immutable chunks at __RES26__ when downloaded.
  const code = start + (embedded ? '__RES26__' : '') +
    '\nif(/^#region-(wh|sz|sim)(?:-\\d{1,3})?$/.test(location.hash)){\n' +
    '/* REGION_START */' + regionCode + '/* REGION_END */' + '\n}else{\n' + (embedded ? '' : preload) +
    '\nwindow.hitPart26("textures").then(t=>{window.assets26=t;window.hitDrop26("textures");' +
    '/* HAR_BIN_START */' + compiled + '/* HAR_BIN_END */' + '\n}).catch(e=>{if(!document.getElementById("recovery28")){document.getElementById("loading").textContent=String(e.message||e);console.error(e)}});\n}'
  const html = template
    .replace('__META__', () => data('meta'))
    .replace('__BINS__', '[]')
    .replace('__REFS__', () => data('refs'))
    .replace('__BUNDLE__', () => code.replaceAll('</script', '<\\/script'))
    .replace('</head>', () => '<!--\n' + credits.replaceAll('--', '—') + '\n-->\n</head>')
  assert(!html.match(/__(META|BINS|REFS|BUNDLE)__/))
  return html
}
const dest = '哈工大本部三维全景.html'
fs.writeFileSync(dest, render(false))
const zip = zlib.gzipSync(Buffer.from(render(true))).toString('base64')
fs.writeFileSync('resources/model/page0.js', 'window.hitRegister26("page0",' + JSON.stringify({zip}) + ');')
console.log('Built', dest, 'and the offline export template')
