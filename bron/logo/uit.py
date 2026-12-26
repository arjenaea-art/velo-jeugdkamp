from maak import *
from PIL import Image
D='../../'
import re
def schoon(t): return re.sub(r'\d+\.\d{3,}',lambda m:f'{float(m[0]):.2f}',t)
b2=binnen.replace(ster(112,-14,10),'')
sterren=''.join(ster(*q) for q in ((66,60,14,Y),(446,58,16,'#fff'),(140,38,8,'#fff'),(372,34,7,Y),(52,330,10,'#fff'),(462,340,11,Y),(110,440,9,Y),(404,446,10,'#fff')))
em=rand+kader(.74,256,284,b2,'a')+vuur
icoon=schoon(svg(lucht+sterren+em,N))
mask=schoon(svg(lucht+sterren+f'<g transform="translate(256,256) scale(.76) translate(-256,-270)">{em}</g>',N))
los=schoon(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="24 36 464 476">{em}</svg>')
open(D+'logo.svg','w').write(los);open('icoon.svg','w').write(icoon)
og=f'<div style="position:relative;width:1200px;height:630px;background:linear-gradient(#0a1250,#2a3da8);overflow:hidden"><svg style="position:absolute;inset:0;width:1200px;height:630px" viewBox="0 0 1200 630">{"".join(ster(*q) for q in ((640,90,16,Y),(900,60,10,"#fff"),(1110,120,20,"#fff"),(1050,540,14,Y),(700,560,10,"#fff"),(60,80,12,"#fff"),(520,40,9,Y)))}</svg><div style="position:absolute;left:60px;top:55px;width:520px">{los}</div><div style="position:absolute;left:610px;top:228px;color:#fff;font:900 88px/1 Archivo,Arial;letter-spacing:-.03em">Kampleijers<div style="font:600 34px/1.4 Arial;letter-spacing:0;margin-top:14px;color:#f9bd2c">VELO Jeugdkamp 2027</div></div></div>'
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox']);q=b.new_page()
    def sch(h,w,hh,f):
        q.set_viewport_size({'width':w,'height':hh});q.set_content('<style>body{margin:0}svg{display:block;width:100%}</style>'+h);q.wait_for_timeout(150);q.screenshot(path=f)
    sch(icoon,1024,1024,'i.png');sch(mask,1024,1024,'m.png');sch(og,1200,630,'og.png')
i=Image.open('i.png').convert('RGB');m=Image.open('m.png').convert('RGB')
for n in(180,192,512): i.resize((n,n),3).save(D+f'logo-{n}.png')
m.resize((512,512),3).save(D+'logo-rond-512.png');i.save('Kampleijers logo.png')
Image.open('og.png').convert('RGB').save(D+'delen.jpg',quality=88)
