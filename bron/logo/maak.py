import base64,math,random,sys
from playwright.sync_api import sync_playwright
R,G,N,Y,O='#fb1d17','#12903a','#0c1766','#f9bd2c','#f2641d'
def schild(k=1): return f'M{-284*k},{-186*k} Q{-150*k},{-248*k} 0,{-248*k} Q{150*k},{-248*k} {284*k},{-186*k} C{275*k},{-20*k} {160*k},{160*k} 0,{248*k} C{-160*k},{160*k} {-275*k},{-20*k} {-284*k},{-186*k}Z'
def kader(s,x,y,binnen,ID): # rood/groen schild met witte rand
    return f'''<g transform="translate({x},{y}) scale({s})"><clipPath id="o{ID}"><path d="{schild()}"/></clipPath><clipPath id="i{ID}"><path d="{schild(.735)}" transform="translate(0,-4)"/></clipPath>
<g clip-path="url(#o{ID})"><rect x="-300" y="-260" width="300" height="520" fill="{R}"/><rect width="300" height="520" y="-260" fill="{G}"/></g>
<path d="{schild(.80)}" fill="#fff" transform="translate(0,-3)"/><g clip-path="url(#i{ID})">{binnen}</g></g>'''
def ster(x,y,r,c='#fff'):
    return f'<path fill="{c}" d="M{x},{y-r}Q{x+r*.16},{y-r*.16} {x+r},{y}Q{x+r*.16},{y+r*.16} {x},{y+r}Q{x-r*.16},{y+r*.16} {x-r},{y}Q{x-r*.16},{y-r*.16} {x},{y-r}Z"/>'
def veer(L,w,b,h,kl): # vlamvormige veer
    return f'<path transform="rotate({h})" fill="{kl}" d="M{-b},0 C{-b*1.6},{-L*.25} {-w},{-L*.38} {-w*.92},{-L*.62} C{-w*.85},{-L*.8} {-w*.25},{-L*.86} {w*.12},{-L} C{w*.2},{-L*.84} {w*1.02},{-L*.76} {w},{-L*.52} C{w*.98},{-L*.34} {b*1.6},{-L*.22} {b},0Z"/>'
def shuttle(L=250):
    v=''
    H=(-36,-18,0,18,36)
    for h,l in ((-36,.86),(36,.83),(-18,1.0),(18,.96),(0,1.12)): v+=veer(L*l,L*.158,L*.045,h,O if abs(h)>20 else '#f77d1e' if h else '#fb9a2b')
    for h,l in ((-35,.60),(35,.58),(-17.5,.70),(17.5,.67),(0,.80)): v+=veer(L*l,L*.088,L*.03,h,Y if h else '#ffdf73')
    for h in H: # schachten van de shuttle
        a=math.radians(h);v+=f'<path d="M{math.sin(a)*L*.10},{-math.cos(a)*L*.10}L{math.sin(a)*L*.56},{-math.cos(a)*L*.56}" stroke="#fff" stroke-width="{L*.022}" stroke-linecap="round"/>'
    def boog(r,a): x=math.sin(math.radians(a))*r;y=math.cos(math.radians(a))*r;return f'<path d="M{-x},{-y}A{r},{r} 0 0 1 {x},{-y}" fill="none" stroke="#fff" stroke-width="{L*.03}" stroke-linecap="round"/>'
    v+=boog(L*.30,37)+boog(L*.42,37)
    b=L*.17
    v+=f'<path d="M{-b},{-b*.62} L{b},{-b*.62} L{b},{b*.25} A{b},{b*1.1} 0 0 1 {-b},{b*.25}Z" fill="#fff"/><rect x="{-b*1.04}" y="{-b*.72}" width="{2.08*b}" height="{b*.5}" rx="{b*.12}" fill="{R}"/>'
    return v
def blokken(w,d,k1='#b06a30',k2='#7d451b'):
    def b(h,k): return f'<g transform="rotate({h})"><rect x="{-w}" y="{-d/2}" width="{2*w}" height="{d}" rx="{d/2}" fill="{k}"/><circle cx="{w-d/2}" r="{d*.33}" fill="#f0c48a"/><circle cx="{w-d/2}" r="{d*.14}" fill="{k}"/><circle cx="{-w+d/2}" r="{d*.33}" fill="#f0c48a"/><circle cx="{-w+d/2}" r="{d*.14}" fill="{k}"/></g>'
    return b(13,k2)+b(-13,k1)
def den(x,y,h,k):
    return f'<path fill="{k}" d="M{x},{y-h}L{x+h*.2},{y-h*.62}L{x+h*.1},{y-h*.62}L{x+h*.29},{y-h*.3}L{x+h*.15},{y-h*.3}L{x+h*.38},{y}L{x-h*.38},{y}L{x-h*.15},{y-h*.3}L{x-h*.29},{y-h*.3}L{x-h*.1},{y-h*.62}L{x-h*.2},{y-h*.62}Z"/>'
def svg(b,bg): return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><rect width="512" height="512" fill="{bg}"/>{b}</svg>'
# A: shuttlevuur dat uit het schild slaat
binnen=f'<rect x="-300" y="-260" width="600" height="520" fill="{N}"/>'+ster(-128,-108,17)+ster(134,-96,13,Y)+ster(-92,-28,9,Y)+ster(112,-14,10)
vuur=f'<g transform="translate(256,322)">{shuttle(246)}</g><g transform="translate(256,390)">{blokken(78,25)}</g>'
rand=f'<g transform="translate(256,284) scale(.74)"><path d="{schild()}" fill="#fff" stroke="#fff" stroke-width="26" stroke-linejoin="round"/></g>'
lucht='<defs><linearGradient id="l" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0a1250"/><stop offset="1" stop-color="#2a3da8"/></linearGradient></defs><rect width="512" height="512" fill="url(#l)"/>'
A=svg(lucht+''.join(ster(*q) for q in ((66,60,14,Y),(446,58,16,'#fff'),(140,38,8,'#fff'),(372,34,7,Y),(52,330,10,'#fff'),(462,340,11,Y),(110,440,9,Y),(404,446,10,'#fff')))+rand+kader(.74,256,284,binnen,'a')+vuur,N)
A2=svg(kader(.78,256,284,binnen,'a')+vuur,'#fff')
# B: schild op zijn kop = tent
def vlam(s): return f'<g transform="scale({s})">'+veer(100,30,16,-14,O)+veer(88,28,15,16,O)+veer(118,31,18,2,'#f58220')+veer(66,20,11,2,Y)+'</g>'
kop=f'''<g transform="translate(256,262) scale(.72,-.80)"><clipPath id="ob"><path d="{schild()}"/></clipPath><g clip-path="url(#ob)"><rect x="-300" y="-260" width="300" height="520" fill="{R}"/><rect width="300" height="520" y="-260" fill="{G}"/></g></g>
<path d="M256,118 C222,190 178,300 160,452 L352,452 C334,300 290,190 256,118Z" fill="#fff"/><path d="M256,166 C232,226 196,322 181,452 L331,452 C316,322 280,226 256,166Z" fill="{N}"/>'''
rnd=random.Random(4)
B=svg(''.join(ster(x,y,r,k) for x,y,r,k in ((88,96,15,'#fff'),(150,56,9,Y),(420,84,16,Y),(362,48,8,'#fff'),(446,180,9,'#fff'),(60,188,9,Y)))+f'<path d="M0,402 Q256,366 512,402V512H0Z" fill="#0b4423"/>'+f'<clipPath id="gr"><path d="M0,0H512V440Q256,452 0,440Z"/></clipPath><g clip-path="url(#gr)">{kop}</g>'+f'<g transform="translate(256,424)">{vlam(1.3)}</g><g transform="translate(256,432)">{blokken(52,19)}</g>',N)
# C: het echte schild als maan boven het kamp
im='data:image/png;base64,'+base64.b64encode(open('../../schild.png','rb').read()).decode()
tent=lambda x,y,s,k1,k2:f'<g transform="translate({x},{y}) scale({s})"><path d="M0,-100L-88,0H0Z" fill="{k1}"/><path d="M0,-100L88,0H0Z" fill="{k2}"/><path d="M0,-72L-26,0H26Z" fill="{Y}"/><path d="M-5,-106L5,-106L0,-96Z" fill="#fff"/></g>'
C=svg(f'<circle cx="256" cy="200" r="172" fill="#fff"/><image href="{im}" x="128" y="82" width="256" height="223"/>'+''.join(ster(*q) for q in ((50,70,13,Y),(462,64,13,'#fff'),(38,190,8,'#fff'),(474,186,9,Y)))+''.join(den(x,400,h,'#0b4423') for x,h in ((20,170),(92,120),(420,120),(492,175)))+f'<path d="M0,388 Q256,346 512,388V512H0Z" fill="{G}"/>'+tent(134,424,1.02,R,'#c4120d')+tent(378,424,1.02,'#fff','#d5dde8')+f'<g transform="translate(256,436)">{vlam(1.02)}</g><g transform="translate(256,440)">{blokken(46,17)}</g>',N)
L={'A':A,'A2':A2,'B':B,'C':C}
if __name__=='__main__':
    for k,s in L.items(): open(k+'.svg','w').write(s)
    rij=''.join(f'<div style="text-align:center"><div style="width:330px;height:330px;border-radius:74px;overflow:hidden">{s}</div><div style="display:flex;gap:22px;align-items:center;justify-content:center;margin-top:16px"><div style="width:64px;height:64px;border-radius:15px;overflow:hidden">{s}</div><div style="width:40px;height:40px;border-radius:9px;overflow:hidden">{s}</div><b style="font:700 20px sans-serif">{k}</b></div></div>' for k,s in L.items())
    with sync_playwright() as p:
        b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox']);q=b.new_page(viewport={'width':1460,'height':470});q.set_content(f'<body style="margin:20px;background:#b9c4d2;display:flex;gap:28px">{rij}<style>svg{{display:block;width:100%;height:100%}}</style>');q.screenshot(path='vel.png')
