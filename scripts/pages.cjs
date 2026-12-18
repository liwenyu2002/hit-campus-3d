'use strict'
// Produce a static, on-demand version of the verified portable viewer.
// Only dist/site is published. All URLs are relative to the Pages project.
const fs = require('node:fs')
const path = require('node:path')
const zlib = require('node:zlib')
const assert = require('node:assert/strict')
const crypto = require('node:crypto')
process.chdir(path.resolve(__dirname, '..'))

const base = 'dist/site'
const bundle = fs.readFileSync('dist/哈工大本部-单文件漫游.html')
const prefix = Buffer.from('<script type="application/octet-stream" id="b-')
const close = Buffer.from('</script>')
const manifest = Object.create(null)
const limit = 4 * 1024 * 1024
const release = 'https://github.com/liwenyu2002/hit-campus-3d/releases/latest/download/HIT-Campus-3D.html'
let home, total = 0
fs.rmSync(base, { recursive: true, force: true })
fs.mkdirSync(base + '/a', { recursive: true })

function replaceOnce(s, pattern, text) {
  assert.equal(s.split(pattern).length, 2, 'Expected one occurrence of ' + pattern)
  return s.replace(pattern, () => text)
}
function onlineHome(data) {
  let html = zlib.gunzipSync(data).toString()
    .replaceAll('单文件离线版', '在线漫游')
    .replaceAll('正在读取本地模型', '正在下载模型数据')
    .replace('本文件已包含全部浏览模式。下方可选导出单独页面，跨页跳转需将相关网页放在一起。', '下载完整版可离线游览全部机位。下方也可单独导出模型或网页。')
    .replaceAll('离线导出', '下载与导出')
  // Keep the streaming film on Pages only. Leave the standalone viewer independent of the network.
  const play = `<a class="filmLink" target="_top" href="./film/" aria-label="观看《四季工大》"><svg viewBox="0 0 16 16" aria-hidden="true" width="14" height="14"><path fill="currentColor" d="M3 2.9c0-.9.9-1.4 1.7-.95l9 5.1a1.1 1.1 0 0 1 0 1.9l-9 5.1c-.8.45-1.7-.05-1.7-.95z"/></svg>四季工大</a>`
  html = replaceOnce(html, '</nav>', play + '</nav>')
  html = replaceOnce(html, '</head>', `<style>
    nav{grid-template-columns:repeat(3,minmax(0,1fr)) auto}
    nav a{white-space:nowrap}
    .filmLink{display:inline-flex;align-items:center;gap:7px;padding:7px 15px 7px 12px;border-radius:30px;background:#f0d3a2;color:#102632;font-size:14px;font-weight:600;letter-spacing:.055em;box-shadow:0 2px 16px #081a271a}
    .filmLink:hover,.filmLink:focus-visible{background:#ffe6bc;color:#102632}
    @media(min-width:691px) and (max-width:1080px){header{gap:12px}.name span{display:none}nav{gap:clamp(12px,2vw,20px)}.nav{padding:8px 12px}}
    @media(max-width:700px){nav{gap:4px}.filmLink{padding:7px 12px 7px 9px;gap:5px;height:36px;align-self:center;font-size:14px}}
    @media(max-width:485px){nav a:nth-child(2):before{display:none}nav a,.filmLink{font-size:13px}.filmLink{padding-inline:7px;gap:3px;letter-spacing:normal}}
    @media(max-width:340px){.schoolname{width:120px}#export{padding-inline:7px}nav a,.filmLink{font-size:12px}}
    @media(max-height:530px) and (max-width:820px) and (orientation:landscape) and (pointer:coarse){
      nav{gap:clamp(6px,1.6vw,13px)}nav a:nth-child(2):before{display:none}
      .schoolname{width:clamp(82px,16vw,125px)}.filmLink{height:34px;padding-inline:8px;font-size:13px;gap:3px}
    }
  </style></head>`)
  const heading = '<h3>三维模型 · GLB</h3>'
  const link = '<h3>完整漫游 · HTML</h3><a href="' + release + '" target="_blank" rel="noopener noreferrer" class="item" id="downloadAll"><b>下载单文件版</b><span>' + Math.round(bundle.length / 1e6) + ' MB ↓</span></a>'
  return zlib.gzipSync(replaceOnce(html, heading, link + heading)).toString('base64')
}
function store(id, raw) {
  if (id === 'html1') {
    // Decouple per-campus rasters from the common JS file. Other campuses
    // won't pay for them, even when the user follows a deep link.
    let viewer=zlib.gunzipSync(Buffer.from(raw.toString(),'base64')).toString()
    // The viewer, controls and styles are identical for all six locations.
    // Only the site-specific rasters are delivered on demand.
    const pack=JSON.stringify({...require('../src/data/regional-finishes.json'),canopy:require('../src/data/canopy.json')})
    viewer=replaceOnce(viewer,'window.siteMaterials='+pack+';','')
    store('regionalFinishes',Buffer.from(pack))
    const lettering=JSON.stringify(require('../src/data/lettering.json'))
    viewer=replaceOnce(viewer,'window.siteLettering='+lettering+';','')
    store('lettering',Buffer.from(lettering))
    const rooms=JSON.stringify(require('../src/data/interior-finishes.json'))
    viewer=replaceOnce(viewer,'window.roomMaterials='+rooms+';','')
    store('roomFinishes',Buffer.from(rooms))
    // The full offline viewer keeps the catalogue. On Pages the first
    // landmark card / reference panel starts this one independent transfer.
    const refs=require('./references.cjs')
    viewer=replaceOnce(viewer,',REFS='+refs+';',',REFS=[];')
    store('references',Buffer.from(refs))
    for (const chart of require('../src/data/air.json')) viewer=replaceOnce(viewer,chart.data,'')
    for (const map of require('../src/data/skylight.json')) viewer=replaceOnce(viewer,map,'')
    // Smaller deflate blocks compress the mixed JS, GLSL and Chinese text better.
    raw=zlib.gzipSync(viewer,{level:9,memLevel:6}).toString('base64')
  }
  const photo = /^[pcr]\d\d$/.test(id)
  const compressed = id.startsWith('html')
  const options = /^core[012]$/.test(id) ? {level:9,memLevel:9} : {level:6}
  const data = photo || compressed ? Buffer.from(raw.toString(), 'base64') : zlib.gzipSync(raw, options)
  if (id === 'html0') {
    home = onlineHome(data)
    return
  }
  if (photo) assert.equal(data.readUInt16BE(0), 0xffd8)
  else if (compressed) assert(zlib.gunzipSync(data).toString().includes('parent.bundle28'))
  else assert(zlib.gunzipSync(data).equals(raw), id)
  const parts = []
  const stride = photo || compressed ? data.length : limit
  for (let p = 0; p < data.length; p += stride) {
    const part = data.subarray(p, p + stride)
    const key = crypto.createHash('sha256').update(part).digest('hex').slice(0, 16)
    const name = id + '-' + key + (photo ? '.jpg' : '.bin')
    fs.writeFileSync(base + '/a/' + name, part)
    parts.push([name, part.length])
    total += part.length
  }
  manifest[id] = { size: data.length, binary: photo || compressed, parts }
}

// The film has its own release asset. Keep it out of Git history and the offline model.
// Serve from the Pages origin so chapter seeks use byte ranges, including on mobile.
async function publishFilm() {
  const filename = 'seasons.mp4'
  const expected = 'b7e737f61331bde028062f3b6d7ca5dbf833b2a15ee06fd870b3961619b4760d'
  const src = 'https://github.com/liwenyu2002/hit-campus-3d/releases/download/v1.11.5/' + filename
  const cache = path.join('dist', filename)
  const matches = buffer => crypto.createHash('sha256').update(buffer).digest('hex') === expected
  if (!fs.existsSync(cache) || !matches(fs.readFileSync(cache))) {
    const response = await fetch(src, { signal: AbortSignal.timeout(180000) })
    assert(response.ok, 'Unable to fetch the film (' + response.status + ')')
    const data = Buffer.from(await response.arrayBuffer())
    assert(matches(data), 'Invalid release film checksum')
    fs.writeFileSync(cache, data)
  }
  fs.cpSync('docs/film', base + '/film', { recursive: true })
  fs.copyFileSync(cache, base + '/film/' + filename)
}

async function publish() {
  const inputs = {}
  let pos = 0
  while ((pos = bundle.indexOf(prefix, pos)) !== -1) {
    const end = bundle.indexOf('">', pos + prefix.length)
    const id = bundle.toString('ascii', pos + prefix.length, end)
    const stop = bundle.indexOf(close, end + 2)
    assert(/^(?:textures|district[0-2]|head[0-3]|page[0-2]|[pcr][0-9]{2}|html[0-3])$/.test(id) && stop > end)
    assert(!manifest[id])
    const raw = bundle.subarray(end + 2, stop)
    store(id, raw)
    if (id === 'textures' || id.startsWith('district')) inputs[id]=raw
    pos = stop + close.length
  }
  assert.equal(Object.keys(manifest).length, 68) // 65 embedded, minus home, plus two material packs, signs and references
  await require('./stream.cjs')(store,inputs)
  assert(home && manifest.references && manifest.c19 && manifest.lettering && manifest.roomFinishes && manifest.regionalFinishes && manifest.html1 && manifest.textures)
  for(const id of ['c16','c17','c18','c19']){
    await require('sharp')(base+'/a/'+manifest[id].parts[0][0]).resize({width:1920,withoutEnlargement:true}).webp({quality:87}).toFile(base+'/cover-'+id+'.webp')
  }
  let shell = bundle.toString('utf8', 0, bundle.indexOf(prefix))
  const start = shell.indexOf(' const online=')
  const end = shell.indexOf(' function decode64(')
  assert(start > 0 && end > start)
  const loader = fs.readFileSync('src/pages.js', 'utf8')
  const site = 'https://liwenyu2002.github.io/hit-campus-3d/'
  const meta = [
    '<link rel="icon" href="data:,">',
    '<meta name="description" content="在线游览哈尔滨工业大学本部、威海校区、深圳校区和空间环境地面模拟装置。自由飞行、触屏步行、360° 全景与同机位光影对照。">',
    '<meta property="og:title" content="哈尔滨工业大学 · 三维校园漫游">',
    '<meta property="og:description" content="从哈尔滨到威海、深圳，在三地校园里漫步，探访空间环境地面模拟装置。独立重建作品。">',
    '<meta property="og:type" content="website">',
    '<meta property="og:url" content="' + site + '">',
    '<meta property="og:image" content="' + site + 'campus.jpg">'
  ].join('\n')
  shell = shell.slice(0, start) + ' const catalog=' + JSON.stringify(manifest) + '\n const homeHTML=' + JSON.stringify(home) + '\n' + loader + '\n' + shell.slice(end)
  shell = replaceOnce(shell, '<head>', '<head>\n' + meta)
  shell = replaceOnce(shell, 'page=n;hash=h', 'page=n;hash=h;enterNetwork(n,h)')
  shell = replaceOnce(shell, 'if(k===token)frame.contentWindow.focus()', 'if(k===token){frame.contentWindow.focus();if(n===0)warmHome()}')
  shell = replaceOnce(shell, 'if(frame){frame.remove();frame=null}', 'resetNetwork();if(frame){frame.remove();frame=null}')
  shell = replaceOnce(shell, "online?'请检查手机与电脑是否仍连接同一网络，再试一次。':'请确认文件完整，在新版浏览器中打开。'",
    "typeof DecompressionStream==='undefined'?'请使用新版 Edge、Chrome 或 Safari 浏览器打开。':'网络连接中断，请重新打开。'")
  shell = shell.replaceAll('正在打开离线漫游', '正在打开校园漫游')
    .replace('当前为文件预览。请在能运行 JavaScript 的浏览器中打开，或使用电脑的同网扫码入口。', '在线漫游需要 JavaScript，请在浏览器中启用后重试。')
    .replace('<button hidden id="hostRetry">重新打开</button>', '<button hidden id="hostRetry">重新打开</button><a style="color:#e4c28a" href="' + release + '">下载离线版</a>')
  shell += '<script>ready28()</script></body></html>\n'
  fs.writeFileSync(base + '/index.html', shell)
  fs.copyFileSync('docs/flight.jpg', base + '/campus.jpg')
  fs.cpSync('docs/surfaces', base + '/surfaces', { recursive: true })
  fs.cpSync('docs/updates', base + '/updates', { recursive: true })
  await publishFilm()
  for (const license of ['three', 'ez-tree', 'lucide']) {
    fs.copyFileSync('licenses/' + license + '.txt', base + '/' + license + '-license.txt')
  }
  console.log('Pages shell', Buffer.byteLength(shell), 'bytes, cover image', manifest.c19.size, 'bytes.')
  console.log('Static assets', total, 'bytes. 3D downloads by district (including shared textures):')
  for (let i = 0; i < 3; i++) console.log(i, manifest.html1.size + manifest.lettering.size + manifest.textures.size + manifest['district' + i].size)

  console.log('Pages first draw, including viewer:')
  for (let i = 0; i < 3; i++) {
    const initial=manifest.html1.size + manifest.lettering.size + manifest.starter.size + manifest['core'+i].size
    console.log(i, initial)
    assert(initial < 0.36*(manifest.html1.size + manifest.lettering.size + manifest.textures.size + manifest['district'+i].size))
  }

}
publish().catch(e => { console.error(e); process.exitCode = 1 })
