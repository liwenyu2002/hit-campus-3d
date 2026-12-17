// Keep external sources opt-in. The view on the left is always available
// offline, while the link on the right opens the reference in a new tab.
export const streetStops=[
  [0,3,'一校区 · 校训石','长椅、双格垃圾箱','Y42'],
  [0,2,'一校区 · 电机楼广场','花柱与过街通道','Y39'],
  [1,57,'二校区 · 清泽楼','风挡、楼牌和单车','Y18'],
  [1,54,'二校区 · 锦绣楼','挡车石、黄边路缘和排水口','ex10'],
  [1,68,'二校区 · 寒地实验楼','花池、木门和路锥','ex47'],
  [2,32,'科学园 · 南苑餐厅','台阶旁的青绿三轮车','kxy25'],
  [2,34,'科学园 · 生命科学楼','坡道、停车架和双臂灯','kxy27'],
  ['wh',1,'威海 · 南校门','三孔拱门、分道栏和道闸','https://www.liuxue555.cn/upload/image/20230203/1675395972856334.jpg'],
  ['sz',4,'深圳 · 校训石','红色题字和草缝石板','https://www.hitsz.edu.cn/news/2020/0525/c7a7572/page.htm'],
  ['sim',21,'松北 · B 座南侧步道','外机、管线和无障碍坡道','https://cco.hit.edu.cn/info/1056/1402.htm']
]
export function streetGuide(parent,area,navigate,query=''){
  const entries=streetStops.filter(([id,,name,detail])=>area===null?
    (name+detail).toLowerCase().replaceAll(' ','').includes(query):id===area)
  if(!entries.length)return
  const group=document.createElement('section')
  group.className='streetGuide'
  const title=document.createElement('h3')
  title.textContent='街景对照'
  group.append(title)
  for(const [id,n,name,note,source] of entries){
    const local=typeof id==='number'
    const row=document.createElement('div')
    const button=document.createElement('button')
    button.type='button'
    button.dataset.street=local?'#walk-'+id+'-'+n:'#region-'+id+'-'+n
    button.textContent=name
    const description=document.createElement('span')
    description.textContent=note
    button.append(description)
    button.onclick=()=>navigate(button.dataset.street)
    const link=document.createElement('a')
    link.href=local?'https://map.hit.edu.cn/qj/'+source+(/^Y/.test(source)?'/index.html':'/index_1.html'):source
    link.textContent=local?'全景 ↗':'实拍 ↗'
    link.setAttribute('aria-label',name+' · 打开'+(local?'校方全景':'实景照片'))
    link.target='_blank'
    link.rel='noopener noreferrer'
    row.append(button,link)
    group.append(row)
  }
  const help=document.createElement('p')
  help.textContent='点地名进入模型，点右侧链接联网看原图。陈设按影像估绘，拍摄年代不同，位置可能有变化。'
  group.append(help)
  parent.prepend(group)
}
