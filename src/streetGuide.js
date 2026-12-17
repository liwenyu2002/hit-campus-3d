// Keep external sources opt-in. The view on the left is always available
// offline, while the link on the right opens the reference in a new tab.
export function appendStreetViews(close){
 close[0].push(['西大直街 · 本部围墙',195,1.71,90,62.24,1.97,65],
  ['瓦街 1 号 · 珍妮咖啡 · 城市客厅',214.59,1.71,127.1,179.1,6.9,64],
  ['城市客厅 · 珍妮咖啡吧',212.4,2.67,149.59,-169,1,72])
 close[1].push(['黄河路 · 二校区围墙',55,1.71,99,77.91,5.76,67])
 close[2].push(['和兴路 · 科学园围墙',424,1.71,-249,19.5,2.24,59])
}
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
  ['sim',21,'松北 · B 座南侧步道','外机、管线和无障碍坡道','https://cco.hit.edu.cn/info/1056/1402.htm'],
  [0,231,'本部 · 西大直街','一校区围墙 · 红石基与尖顶铁艺','https://commons.wikimedia.org/wiki/File:Exit_2,_Harbin_Institute_of_Technology_Station,_Harbin_Metro_20241028.jpg','街拍'],
  [1,88,'二校区 · 黄河路','二校区围墙 · 柱廊外沿估绘','https://app.gaokaozhitongche.com/news/h/D2VMebwE','校门'],
  [2,72,'科学园 · 和兴路','科学园围墙 · 浅绿栏杆','https://map.hit.edu.cn/photos/large/20250701142527.jpg','街拍'],
  ['wh',26,'威海 · 南门西侧','威海围墙 · 柱廊外沿估绘','https://p2.itc.cn/q_70/images03/20221024/5750adb89d8c483e852324822cd71cb2.jpeg','校门'],
  ['sz',43,'深圳 · 平山二路','深圳围墙 · 沿街段估绘','https://www.hitsz.edu.cn/33/list.htm','校图'],
  ['sim',22,'松北 · 智谷大街','松北围墙 · 题名墙与铁栏','https://hlj.cnr.cn/jdt/20261214/t20261214_527902838.shtml','航拍'],
  [0,232,'瓦街 1 号 · 珍妮咖啡','城市客厅 · 黄房子前院','https://post.smzdm.com/p/ag5ql4e6/','实拍'],
  [0,233,'城市客厅 · 珍妮咖啡吧','瓦街 1 号 · 从吧台走向书架','https://xwb.joyhua.cn/xwb/20260710/mhtml/page_04_content_20260710005001.htm','报道']
]
export function streetGuide(parent,area,navigate,query=''){
  query=query.replace('本部围墙','一校区围墙')
  const entries=streetStops.filter(([id,,name,detail])=>area===null?
    (name+detail).toLowerCase().replaceAll(' ','').includes(query):id===area)
  if(!entries.length)return
  const group=document.createElement('section')
  group.className='streetGuide'
  const title=document.createElement('h3')
  title.textContent='街景对照'
  group.append(title)
  for(const [id,n,name,note,source,label] of entries){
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
    const pano=!source.startsWith('https://')
    link.href=pano?'https://map.hit.edu.cn/qj/'+source+(/^Y/.test(source)?'/index.html':'/index_1.html'):source
    link.textContent=(label||(pano?'全景':'实拍'))+' ↗'
    link.setAttribute('aria-label',name+' · 打开'+(label||(pano?'校方全景':'实景照片')))
    link.target='_blank'
    link.rel='noopener noreferrer'
    row.append(button,link)
    group.append(row)
  }
  const help=document.createElement('p')
  help.textContent='点地名进入模型，点右侧链接联网看依据。墙线参考地图，影像未覆盖的部分按相邻段估绘。'
  group.append(help)
  parent.prepend(group)
}
