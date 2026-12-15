// Runs inside the portable viewer's host. Only the network transport changes.
let transfer
// Start only the common bootstrap and the first part of the selected campus.
// Keep pending requests alive across the home → iframe transition. No WebGL,
// viewer execution, full-size textures or movie fetches on the landing page.
const warm = new Map()
function prime(district, entering) {
  const connection = navigator.connection
  if(!entering && (document.hidden || connection?.saveData || /2g/.test(connection?.effectiveType))) return
  const wanted = new Set()
  // The regional scenes are built by the viewer itself. Reuse its download
  // from the home page and cancel any pending Harbin geometry and textures.
  const ids = /^[012]$/.test(district) ? ['html1','starter','core'+district] : ['htmlRegions']
  for(const id of ids){
    for(const part of catalog[id].parts.slice(0,entering?undefined:1)){
      const name=part[0]
      wanted.add(name)
      if(warm.has(name))continue
      const controller=new AbortController()
      const data=downloadPiece(part,{controller},true).catch(()=>null)
      warm.set(name,{controller,data})
    }
  }
  for(const [name,item] of warm)if(!wanted.has(name)){item.controller.abort();warm.delete(name)}
}
function warmHome(){
  const link=frame?.contentDocument?.getElementById('go')
  if(!link)return
  const start=()=>{
    if(page===0&&link.isConnected&&link.ownerDocument===frame?.contentDocument)prime(link.hash.split('-')[1]||0,false)
  }
  start()
  new MutationObserver(start).observe(link,{attributeFilter:['href']})
}
function enterNetwork(n,h){
  if(n===1) prime(h.split('-')[1]||0,true)
  else {for(const item of warm.values())item.controller.abort();warm.clear()}
}
async function partData(part,job){
  const pending=warm.get(part[0])
  if(pending){
    warm.delete(part[0])
    const cancel=()=>pending.controller.abort()
    job.controller.signal.addEventListener('abort',cancel,{once:true})
    try{
      const blob=await pending.data
      if(blob)return blob
    }finally{job.controller.signal.removeEventListener('abort',cancel)}
  }
  return downloadPiece(part,job)
}

function resetNetwork() {
  transfer?.controller.abort()
  if (get('backOnline')) get('backOnline').hidden = true
  transfer = { controller: new AbortController(), bytes: 0, total: 0, waiting: 0 }
}

function updateMeter(job) {
  if (job !== transfer || page !== 1) return
  const panel = frame?.contentDocument?.getElementById('loading')
  if (!panel || panel.classList.contains('problem28')) return
  const title = panel.querySelector('b')
  const bar = panel.querySelector('i')
  if (!title || !bar) return
  const mb = n => (n / 1e6).toFixed(1)
  title.textContent = job.waiting ? '下载中　' + mb(job.bytes) + ' / ' + mb(job.total) + ' MB' : '正在构建校园场景'
  bar.style.animation = job.waiting ? 'none' : ''
  bar.style.width = job.waiting ? (100 * job.bytes / job.total) + '%' : ''
  if (!panel.querySelector('[data-return]')) {
    const back = panel.ownerDocument.createElement('a')
    back.dataset.return = 'home'
    back.href = '打开校园漫游.html'
    back.textContent = '返回首页'
    back.style.cssText = 'display:inline-block;font-size:13px;color:inherit;padding:10px'
    title.parentElement.appendChild(back)
  }
}

function recoverNetwork(job) {
  if (job !== transfer || page !== 1) return
  job.controller.abort()
  if (frame) { frame.remove(); frame = null }
  get('hostLabel').textContent = '模型下载中断，请重试，或返回首页选择光追全景。'
  get('hostRetry').hidden = false
  let home = get('backOnline')
  if (!home) {
    home = document.createElement('button')
    home.id = 'backOnline'
    home.textContent = '返回首页'
    home.onclick = () => go(0, '')
    get('hostRetry').after(home)
  }
  home.hidden = false
}

async function downloadPiece([name, size], job, speculative=false) {
  const signal = job.controller.signal
  for (let attempt = 0; attempt < 3; attempt++) {
    if (signal.aborted) throw new DOMException('Cancelled', 'AbortError')
    try {
      const response = await fetch('./a/' + name, {
        credentials: 'omit', referrerPolicy: 'no-referrer', signal,
        priority: speculative ? 'low' : 'auto', cache: attempt ? 'reload' : 'force-cache'
      })
      if (!response.ok) throw Error('HTTP ' + response.status)
      const data = await response.blob()
      if (data.size !== size) throw Error('下载不完整')
      return data
    } catch (error) {
      if (signal.aborted || speculative || attempt === 2) throw error
      await new Promise(done => setTimeout(done, 450 * (attempt + 1)))
    }
  }
}

function base64Text(blob) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(reader.result.slice(reader.result.indexOf(',') + 1))
    reader.onerror = () => reject(reader.error)
    reader.readAsDataURL(blob)
  })
}

async function raw(id) {
  if (id === 'html0') return homeHTML
  if (id === 'html1' && page === 1 && typeof hash !== 'undefined' && /^#region-/.test(hash)) id = 'htmlRegions'
  if (!Object.hasOwn(catalog, id)) throw Error('未知资源')
  const job = transfer
  // The portal must always receive the full texture pool for local exports.
  const handheld = navigator.userAgentData?.mobile || /Android|iPhone|iPad|iPod|Mobile|HarmonyOS/i.test(navigator.userAgent) ||
    (navigator.maxTouchPoints > 0 && navigator.platform === 'MacIntel')
  const key=page!==1?id:id==='textures'?'starter':id.replace(/^district/,'core')
  const entry=catalog[key]
  const tracked = page === 1 && (id === 'textures' || id.startsWith('district')) &&
    !frame?.contentDocument?.getElementById('loading')?.hidden
  if (tracked) {
    if (!job.waiting) job.bytes = job.total = 0
    job.total += entry.size
    job.waiting++
    updateMeter(job)
  }
  if(page===0&&/^c(16|17|18|19)$/.test(id)&&!frame?.contentDocument?.querySelector('dialog[open]')){
    const cover=await fetch('./cover-'+id+'.webp',{signal:job.controller.signal}).catch(()=>null)
    if(cover?.ok)return await base64Text(await cover.blob())
  }
  const pieces = []
  let next = 0
  async function read() {
    while (next < entry.parts.length) {
      const part = next++
      const data = await partData(entry.parts[part], job)
      pieces[part] = data
      if (tracked) {
        job.bytes += data.size
        updateMeter(job)
      }
    }
  }
  try {
    // Keep mobile concurrency low. Hashed parts can be reused on return visits.
    await Promise.all(Array.from({length:Math.min(handheld?2:4,entry.parts.length)},read))
    const result = new Blob(pieces)
    if (entry.binary) return await base64Text(result)
    const text = result.stream().pipeThrough(new DecompressionStream('gzip'))
    return await new Response(text).text()
  } catch (error) {
    if (tracked && !job.controller.signal.aborted && !frame?.contentDocument?.getElementById('loading')?.hidden) recoverNetwork(job)
    throw error
  } finally {
    if (tracked) {
      job.waiting--
      updateMeter(job)
    }
  }
}
