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
  const html = zlib.gunzipSync(data).toString()
    .replaceAll('单文件离线版', '在线漫游')
    .replaceAll('正在读取本地模型', '正在下载模型数据')
    .replace('本文件已包含全部浏览模式。下方可选导出单独页面，跨页跳转需将相关网页放在一起。', '下载完整版可离线游览全部机位。下方也可单独导出模型或网页。')
    .replaceAll('离线导出', '下载与导出')
  const heading = '<h3>三维模型 · GLB</h3>'
  const link = '<h3>完整漫游 · HTML</h3><a href="' + release + '" target="_blank" rel="noopener noreferrer" class="item" id="downloadAll"><b>下载单文件版</b><span>' + Math.round(bundle.length / 1e6) + ' MB ↓</span></a>'
  return zlib.gzipSync(replaceOnce(html, heading, link + heading)).toString('base64')
}
function store(id, raw) {
  const photo = /^[pcr]\d\d$/.test(id)
  const compressed = id.startsWith('html')
  const data = photo || compressed ? Buffer.from(raw.toString(), 'base64') : zlib.gzipSync(raw, {level: 6})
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

async function publish() {
  let pos = 0
  while ((pos = bundle.indexOf(prefix, pos)) !== -1) {
    const end = bundle.indexOf('">', pos + prefix.length)
    const id = bundle.toString('ascii', pos + prefix.length, end)
    const stop = bundle.indexOf(close, end + 2)
    assert(/^(?:textures|district[0-2]|head[0-3]|page[0-2]|[pcr][0-9]{2}|html[0-3])$/.test(id) && stop > end)
    assert(!manifest[id])
    const raw = bundle.subarray(end + 2, stop)
    store(id, raw)
    if (id === 'textures') store('mips', await require('./mobile-textures.cjs')(raw))
    pos = stop + close.length
  }
  assert.equal(Object.keys(manifest).length, 65)
  assert(home && manifest.c19 && manifest.html1 && manifest.textures)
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
    '<meta name="description" content="在线游览哈尔滨工业大学一校区、二校区、科学园和先研院。自由飞行、触屏步行、360° 全景与同机位光影对照。">',
    '<meta property="og:title" content="哈尔滨工业大学 · 三维校园漫游">',
    '<meta property="og:description" content="从西大直街到和兴路，飞过主楼和暖廊，看看今天的校园。独立重建作品。">',
    '<meta property="og:type" content="website">',
    '<meta property="og:url" content="' + site + '">',
    '<meta property="og:image" content="' + site + 'campus.jpg">'
  ].join('\n')
  shell = shell.slice(0, start) + ' const catalog=' + JSON.stringify(manifest) + '\n const homeHTML=' + JSON.stringify(home) + '\n' + loader + '\n' + shell.slice(end)
  shell = replaceOnce(shell, '<head>', '<head>\n' + meta)
  shell = replaceOnce(shell, 'const k=++token', 'resetNetwork(); const k=++token')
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
  for (const license of ['three', 'ez-tree', 'lucide']) {
    fs.copyFileSync('licenses/' + license + '.txt', base + '/' + license + '-license.txt')
  }
  console.log('Pages shell', Buffer.byteLength(shell), 'bytes, cover image', manifest.c19.size, 'bytes.')
  console.log('Static assets', total, 'bytes. 3D downloads by district (including shared textures):')
  for (let i = 0; i < 3; i++) console.log(i, manifest.html1.size + manifest.textures.size + manifest['district' + i].size)

  console.log('Mobile downloads (512 px maps):')
  for (let i = 0; i < 3; i++) console.log(i, manifest.html1.size + manifest.mips.size + manifest['district' + i].size)
}
publish().catch(e => { console.error(e); process.exitCode = 1 })
