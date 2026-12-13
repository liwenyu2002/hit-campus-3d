'use strict'
const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const zlib = require('node:zlib')
const crypto = require('node:crypto')
process.chdir(path.resolve(__dirname, '..'))

const read = file => fs.readFileSync(file, 'utf8')
const file = 'dist/哈工大本部-单文件漫游.html'
const bytes = fs.readFileSync(file)
const start = Buffer.from('<script type="application/octet-stream" id="b-')
const end = Buffer.from('</script>')
const assets = new Map()
let cursor = 0
while ((cursor = bytes.indexOf(start, cursor)) !== -1) {
  const i = cursor + start.length
  const j = bytes.indexOf('">', i)
  const key = bytes.toString('ascii', i, j)
  const k = bytes.indexOf(end, j + 2)
  assert(!assets.has(key) && k > j, key)
  assets.set(key, bytes.subarray(j + 2, k))
  cursor = k + end.length
}
assert.equal(assets.size, 65)
assert(bytes.subarray(-128).toString().includes('ready28()'))
for (let i = 0; i < 4; i++) {
  const app = zlib.gunzipSync(Buffer.from(assets.get('html' + i).toString(), 'base64')).toString()
  assert.match(app, /<!doctype html>/i)
  assert(app.includes('parent.bundle28'))
  assert(!app.includes('__BUNDLE__'))
  if (i === 1) {
    assert(app.includes('rise29') && app.includes('sink29'))
    assert(app.includes('ShiftLeft') && app.includes('Space'))
  }
}
for (const name of fs.readdirSync('resources/model').filter(n => n.endsWith('.js'))) {
  const key = path.basename(name, '.js')
  const src = read('resources/model/' + name).trim()
  const prefix = 'window.hitRegister26("' + key + '",'
  assert(src.startsWith(prefix) && src.endsWith(');'), key)
  const payload = JSON.parse(assets.get(key).toString())
  assert.deepEqual(payload, JSON.parse(src.slice(prefix.length, -2)), key)
  if (key.startsWith('head')) {
    const header = zlib.gunzipSync(Buffer.from(payload.header, 'base64'))
    assert.equal(header.toString('ascii', 0, 4), 'glTF')
    assert.equal(header.readUInt32LE(8), payload.size)
    assert.match(payload.hash, /^[a-f0-9]{64}$/)
  }
  if (key.startsWith('page')) {
    assert.match(zlib.gunzipSync(Buffer.from(payload.zip, 'base64')).toString(), /<!doctype html>/i)
  }
}
const items = page => JSON.parse(read(page).match(/const items=(\[[^\n]+\])/)[1])
const panoramas = items('光线追踪全景漫游.html')
const pairs = items('同机位光影对照.html')
assert.equal(panoramas.length, 12)
assert.equal(pairs.length, 19)
const checked = new Set()
for (const item of [...panoramas, ...pairs]) {
  for (const asset of [item.photo, item.hi, item.before, item.after].filter(Boolean)) {
    const data = assets.get(asset.id).toString()
    const image = Buffer.from(data, 'base64')
    assert.equal(image.readUInt16BE(0), 0xffd8)
    assert(!image.includes('Blender:File:'), asset.id + ' contains local project metadata')
    assert.equal(image.length, asset.bytes)
    assert.equal(read(asset.src).trim(), 'window.__hitJPEG("' + asset.id + '","' + data + '");')
    checked.add(asset.id)
  }
}
assert.equal(checked.size, 50)
console.log('Verified all four pages, 11 model blocks and 50 images.')
console.log('SHA256', crypto.createHash('sha256').update(bytes).digest('hex'), file)
