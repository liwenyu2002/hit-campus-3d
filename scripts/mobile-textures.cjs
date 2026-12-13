'use strict'
const sharp = require('sharp')
const assert = require('node:assert/strict')

// The handheld shader atlas is always 512 x 512. Generate its mip level once
// during the hosting build, avoiding a second downsample on every phone.
// Never change the GLB image pool, the HDR environment or an export template.
module.exports = async function mobileTextures(source) {
  const t = JSON.parse(source)
  delete t.weather.dome27 // the 8K desktop sky sampler is not used on handhelds
  async function mip(uri) {
    const encoded = Buffer.from(uri.slice(uri.indexOf(',') + 1), 'base64')
    const { data, info } = await sharp(encoded).resize(512, 512, {
      fit: 'fill', kernel: 'lanczos3', fastShrinkOnLoad: false
    }).webp({ lossless: true, effort: 3 }).toBuffer({ resolveWithObject: true })
    assert.equal(info.width, 512)
    assert.equal(info.height, 512)
    return 'data:image/webp;base64,' + data.toString('base64')
  }
  for (const group of [t.atlas, t.extra]) {
    for (let k = 0; k < group.length; k++) {
      group[k] = await Promise.all(group[k].map(mip))
    }
  }
  return Buffer.from(JSON.stringify(t))
}
