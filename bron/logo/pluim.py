from playwright.sync_api import sync_playwright
from PIL import Image
D='../../'
I='#14181a'
def pluim(mood):
    bg='#f7bd2d' if mood=='blij' else '#e8442f'
    v=''
    for h,k in((-34,'#dfe6f2'),(34,'#dfe6f2'),(-17,'#eef2f9'),(17,'#eef2f9'),(0,'#fff')):
        v+=f'<path transform="rotate({h} 60 84)" d="M56,74C50,56 48,34 51,21Q60,10 69,21C72,34 70,56 64,74Z" fill="{k}" stroke="#b9c4d8" stroke-width="1.4"/><path transform="rotate({h} 60 84)" d="M60,70V24" stroke="#b9c4d8" stroke-width="1.6"/>'
    v+='<path d="M37,50Q60,37 83,50" fill="none" stroke="#12883a" stroke-width="3.4" stroke-linecap="round"/><path d="M33,38Q60,22 87,38" fill="none" stroke="#12883a" stroke-width="3.4" stroke-linecap="round"/>'
    v+=f'<path d="M36,66Q60,56 84,66V80A24,27 0 0 1 36,80Z" fill="#fff8ea"/><path d="M35,63Q60,52 85,63L85,72Q60,61 35,72Z" fill="#d8251c"/>'
    if mood=='blij':
        v+=f'<ellipse cx="50" cy="82" rx="6.4" ry="7.6" fill="{I}"/><ellipse cx="70" cy="82" rx="6.4" ry="7.6" fill="{I}"/><circle cx="52.300" cy="79" r="2.500" fill="#fff"/><circle cx="72.300" cy="79" r="2.500" fill="#fff"/><path d="M53,93Q60,101 67,93Z" fill="#b51c14" stroke="{I}" stroke-width="2" stroke-linejoin="round"/><circle cx="42" cy="91" r="3.200" fill="#ffb3a0"/><circle cx="78" cy="91" r="3.200" fill="#ffb3a0"/>'
    else:
        v+=f'<circle cx="50" cy="84" r="7.600" fill="#fff" stroke="{I}" stroke-width="2"/><circle cx="70" cy="84" r="7.600" fill="#fff" stroke="{I}" stroke-width="2"/><circle cx="51.500" cy="85" r="3.600" fill="{I}"/><circle cx="68.500" cy="85" r="3.600" fill="{I}"/><path d="M40,73L57,80M80,73L63,80" stroke="{I}" stroke-width="4" stroke-linecap="round"/><path d="M54,99Q60,95 66,99" fill="none" stroke="{I}" stroke-width="2.600" stroke-linecap="round"/>'
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120"><circle cx="60" cy="60" r="60" fill="{bg}"/>{v}</svg>'
badge='<svg xmlns="http://www.w3.org/2000/svg" viewBox="20 5 80 105"><g fill="#fff">'+''.join(f'<path transform="rotate({h} 60 84)" d="M57,70C53,56 51,36 53,22Q60,12 67,22C69,36 67,56 63,70Z"/>' for h in(-34,-17,0,17,34))+'<path d="M38,74H82V82A22,25 0 0 1 38,82Z"/></g></svg>'
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox']);q=b.new_page()
    def png(s,n,f,w=None):
        q.set_viewport_size({'width':n,'height':n});q.set_content(f'<style>html,body{{margin:0;background:transparent}}svg{{display:block;width:{n}px;height:{n}px}}</style>'+s);q.screenshot(path=f,omit_background=True)
    for m in('blij','streng'):
        open(D+f'pluim-{m}.svg','w').write(pluim(m));png(pluim(m),192,D+f'pluim-{m}.png')
    png(badge,96,D+'pluim-badge.png')
o=Image.new('RGB',(860,300),'#556');x=10
for f,n in(('blij',280),('streng',280),('badge',96),('blij',64),('streng',64)):
    i=Image.open(D+f'pluim-{f}.png').resize((n,n),3);o.paste(i,(x,10),i);x+=n+10
o.save('p.png')
