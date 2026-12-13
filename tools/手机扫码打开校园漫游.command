#!/usr/bin/python3
# -*- coding: utf-8 -*-
"""Mac optional viewer for the adjacent all-in-one campus tour. Python 3.9+, no packages."""
import base64, gzip, html, ipaddress, mmap, os, re, secrets, subprocess, sys, tempfile
import http.server, threading
from pathlib import Path
from urllib.parse import urlsplit

FILENAME='哈工大本部-单文件漫游.html'
PREFIX=b'<script type="application/octet-stream" id="b-'
def wifi():
    def run(*args):
        try:return subprocess.check_output(args,stderr=subprocess.DEVNULL,timeout=4,text=True).strip()
        except (OSError,subprocess.SubprocessError):return ''
    ports=run('/usr/sbin/networksetup','-listallhardwareports')
    candidates=re.findall(r'(?:Wi-Fi|AirPort)\nDevice: (en\d+)',ports)
    candidates+=re.findall(r'interface: (en\d+)',run('/sbin/route','-n','get','default'))
    candidates+=['en0','en1']
    for dev in dict.fromkeys(candidates):
        ip=run('/usr/sbin/ipconfig','getifaddr',dev)
        try:addr=ipaddress.IPv4Address(ip)
        except ValueError:continue
        if any(addr in ipaddress.ip_network(n) for n in ('10.0.0.0/8','172.16.0.0/12','192.168.0.0/16','100.64.0.0/10')):
            return ip
    raise OSError('未发现局域网地址。请将电脑和手机连到同一私人 Wi-Fi 后重新打开。')

def choose(folder):
    target=folder/FILENAME
    if target.is_file():return target
    candidates=[]
    for f in folder.glob('*.html'):
        if f.is_symlink() or not f.is_file():continue
        with f.open('rb') as h:
            if PREFIX+b'html0">' in h.read(24000):candidates.append(f)
    if len(candidates)==1:return candidates[0]
    raise OSError('请将“'+FILENAME+'”和本工具放在同一文件夹。')

def catalogue(data):
    keys=[]
    spans={}
    for item in re.finditer(re.escape(PREFIX)+rb'([a-zA-Z0-9]{3,11})">',data):
        key=item[1].decode('ascii')
        if not re.fullmatch(r'(?:textures|district[012]|head[0-3]|page[0-2]|[pcr][0-9]{2}|html[0-3])',key):
            raise ValueError('漫游文件格式无法识别。')
        start=item.end();end=data.find(b'</script>',start)
        if end<=start or key in spans:raise ValueError('请使用完整的单文件漫游。')
        spans[key]=(start,end);keys.append(key)
    if len(keys)!=65 or keys[0]!='html0' or keys[-1]!='r19' or b'ready28()' not in data[-118:]:
        raise ValueError('未能读取完整的漫游资料。请重新下载单文件版。')
    header=data[:data.find(PREFIX)]
    header=header.replace(b'<head>',b'<head><meta name="hit-local" content="1">',1)
    header=header.replace('正在打开离线漫游'.encode(),'正在打开校园漫游'.encode())
    return header+b'<script>ready28()</script></body></html>',spans

def server(data,ip):
    index,spans=catalogue(data)
    root='/'+secrets.token_urlsafe(18)+'/'
    assets={root+'a/'+k:v for k,v in spans.items()}
    limit=threading.BoundedSemaphore(2)
    class Tour(http.server.BaseHTTPRequestHandler):
        server_version='Campus'
        sys_version=''
        def log_message(self,*args):pass
        def do_HEAD(self):self.reply(False)
        def do_GET(self):self.reply(True)
        def reply(self,body):
            try:
                if self.headers.get('Host')!=address:
                    self.send_error(404);return
                route=urlsplit(self.path).path
                if route==root:
                    content=index;mime='text/html; charset=utf-8'
                elif route in assets:
                    a,b=assets[route]
                    content=memoryview(data)[a:b]
                    mime='text/plain; charset=utf-8'
                elif route=='/favicon.ico':
                    self.send_response(204);self.end_headers();return
                else:
                    self.send_error(404);return
                compress=len(content)>65536 and 'gzip' in self.headers.get('Accept-Encoding','')
                if compress:
                    with limit:content=gzip.compress(content,compresslevel=1)
                self.send_response(200)
                self.send_header('Content-Type',mime)
                self.send_header('Content-Length',str(len(content)))
                if compress:self.send_header('Content-Encoding','gzip')
                self.send_header('Cache-Control','private, max-age=120' if route!=root else 'no-store')
                self.send_header('Referrer-Policy','no-referrer')
                self.send_header('X-Content-Type-Options','nosniff')
                self.send_header('X-Frame-Options','SAMEORIGIN')
                self.end_headers()
                if body:self.wfile.write(content)
            except (BrokenPipeError, ConnectionResetError, TimeoutError):pass
    s=http.server.ThreadingHTTPServer((ip,0),Tour)
    address=ip+':'+str(s.server_port)
    return s,'http://'+address+root

def qr(url):
    js="""
function run(argv) {
 ObjC.import('Foundation')
 ObjC.import('CoreImage')
 ObjC.import('AppKit')
 const f=$.CIFilter.filterWithName('CIQRCodeGenerator')
 f.setValueForKey($(argv[0]).dataUsingEncoding($.NSUTF8StringEncoding),'inputMessage')
 f.setValueForKey($('M'),'inputCorrectionLevel')
 const rep=$.NSBitmapImageRep.alloc.initWithCIImage(f.outputImage)
 return rep.representationUsingTypeProperties($.NSBitmapImageFileTypePNG,$.NSDictionary.new).base64EncodedStringWithOptions(0).js
}
"""
    return subprocess.check_output(['/usr/bin/osascript','-l','JavaScript','-e',js,url],text=True,timeout=12).strip()

def card(url):
    try:
        img=qr(url)
        visual='<img width="270" height="270" alt="手机扫码打开校园" src="data:image/png;base64,'+img+'">'
    except (OSError,subprocess.SubprocessError):
        visual='<p>请将下面的链接复制到手机浏览器</p>'
    return """<!doctype html><html lang="zh-CN"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
    <title>手机扫码 · 哈工大校园漫游</title><style>
    body{margin:0;background:#102631;color:#f2f6f2;min-height:100vh;display:grid;place-items:center;font:16px/1.65 -apple-system,"PingFang SC",sans-serif}
    main{max-width:565px;text-align:center;padding:28px}p{margin:10px auto;color:#c2d1d2}
    h1{font-size:30px;font-weight:550;margin:10px 0;letter-spacing:.03em}small{color:#e8c387;letter-spacing:.14em}
    img{border:34px white solid;border-radius:20px;image-rendering:pixelated;width:min(59vw,29vh);height:auto;margin:16px 0}
    code{display:block;user-select:all;overflow-wrap:anywhere;font-size:14px;font-family:ui-monospace,Menlo,monospace;color:#ffe2ad}
    .note{font-size:14px;margin-top:24px;padding-top:18px;border-top:1px solid #ffffff25}strong{color:white}
    </style><main><small>哈尔滨工业大学　/　校本部漫游</small><h1>用手机相机扫码</h1>
    <p>让手机和 Mac 连上同一 Wi-Fi，用 Safari 或 Chrome 打开。</p>"""+visual+"""<code>"""+html.escape(url)+"""</code>
    <p class="note">首次打开可先看<strong>光追全景</strong>。进入三维后，左手推摇杆，右手滑动转头。<br>连接不上时，可试一下手机个人热点，让 Mac 连接该热点。<br>仅在可信网络使用，持有链接的同网设备可以查看漫游。<br>保持 Mac 唤醒。结束后回到终端按 <strong>Control + C</strong> 停止共享。</p></main></html>"""

def main():
    print('哈尔滨工业大学　｜　手机扫码漫游')
    target=choose(Path(__file__).resolve().parent)
    with target.open('rb') as f,mmap.mmap(f.fileno(),0,access=mmap.ACCESS_READ) as data:
        s,url=server(data,wifi())
        print('已开启临时局域网访问，仅提供本次校园漫游。')
        print('请勿在公共网络使用。终端按 Control + C 停止。')
        print(url,flush=True)
        with s,tempfile.TemporaryDirectory(prefix='HIT-LAN-') as folder:
            path=Path(folder)/'手机扫码.html'
            path.write_text(card(url),encoding='utf-8')
            subprocess.run(['/usr/bin/open',str(path)],check=False)
            s.serve_forever(poll_interval=.35)
if __name__=='__main__':
    try:main()
    except KeyboardInterrupt:print('\n本次漫游共享已结束。')
    except (OSError,ValueError) as e:
        print('未启动共享。',e)
        if sys.stdin.isatty():input('按回车键退出。')

