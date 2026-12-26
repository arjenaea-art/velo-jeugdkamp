import json,subprocess,time,urllib.request
from playwright.sync_api import sync_playwright
srv=subprocess.Popen(['node','mock.js']);time.sleep(1.2)
def T(o={}): return json.load(urllib.request.urlopen(urllib.request.Request('http://localhost:8124/test',json.dumps(o).encode())))
def A(o): return json.load(urllib.request.urlopen(urllib.request.Request('http://localhost:8124/api',json.dumps(o).encode())))
FAKE="""PushManager.prototype.subscribe=async function(o){const k=o.applicationServerKey;const s={endpoint:'https://fcm.googleapis.com/fcm/send/testtelefoon-%s',options:{applicationServerKey:k.buffer||k},unsubscribe:async()=>{window.__s=null;return true}};window.__s=s;return s};PushManager.prototype.getSubscription=async function(){return window.__s||null};"""
try:
  code=T()['code'];EP='https://fcm.googleapis.com/fcm/send/testtelefoon-1'
  print('fout endpoint',A({'code':code,'actie':'meld_aan','naam':'X','endpoint':'https://evil.example/aaaaaaaaaaaaaaaa'}),'| foute code',A({'code':'x','actie':'meld_haal','endpoint':EP}))
  with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox']);err=[]
    c=b.new_context(viewport={'width':390,'height':844},device_scale_factor=1.5,has_touch=True,is_mobile=True,permissions=['notifications']);c.add_init_script(FAKE%1)
    q=c.new_page();q.set_default_timeout(5000);q.on('pageerror',lambda e:err.append(str(e)));q.on('console',lambda m:m.type!='info' and print('  console',m.text[:150]))
    q.goto('http://localhost:8124/#code='+code);q.wait_for_timeout(1500)
    print('zonder naam geen kaart',q.locator('.pluim').count());q.click('#ik');q.click('#w-lijst >> text=Noor');q.wait_for_timeout(400);q.screenshot(path='k1.png')
    q.click('main .pluim [data-m=aan]');q.wait_for_timeout(1500);print('kaart weg',q.locator('main .pluim').count(),'ruw',q.evaluate("localStorage.getItem('velokamp-meld')")[:60])
    d=c.new_cdp_session(q);vs=[];d.on('ServiceWorker.workerRegistrationUpdated',lambda e:vs.extend(e['registrations']));d.send('ServiceWorker.enable');q.wait_for_timeout(400);rid=vs[0]['registrationId']
    def seintje():
        d.send('ServiceWorker.deliverPushMessage',{'origin':'http://localhost:8124','registrationId':rid,'data':''});q.wait_for_timeout(900)
        return q.evaluate("navigator.serviceWorker.ready.then(r=>r.getNotifications()).then(n=>n.map(x=>[x.title,x.body,x.icon.split('/').pop(),x.data]))")
    print('PROEF',seintje())
    for alles in ('','Tess, noor'):
        T({'alles':alles});print('=== alles:',alles)
        for nu in ('2027-01-06','2027-01-08','2027-02-07','2027-02-09'):
            T({'nu':nu});r=T({'dag':1});print(nu,'pushes',len(r['push']),all(x['geldig'] for x in r['push']))
            if r['push']:
                for m in seintje():print('    ',m)
            q.evaluate("navigator.serviceWorker.ready.then(r=>r.getNotifications()).then(n=>n.forEach(x=>x.close()))")
    q.reload();q.wait_for_timeout(1500);q.evaluate("localStorage.setItem('velokamp-meld',JSON.stringify({...JSON.parse(localStorage.getItem('velokamp-meld')),alles:undefined}))");q.reload();q.wait_for_timeout(1800);q.click('#ik');print('dialoog:',q.inner_text('#d-wie .pluim p'));q.click('#d-wie [data-m=proef]');q.wait_for_timeout(500);print(seintje());q.click('#d-wie .sluit')
    T({'nu':'2026-12-27'});print('niets te doen: pushes',len(T({'dag':1})['push']))
    print('verkeerd status',end=' ');T({'nu':'2027-01-06','antw':410});r=T({'dag':1});print('telefoon opgeruimd',len(r['rijen'])-1);T({'antw':201})
    q.click('#ik');q.click('#w-lijst >> text=Sam');q.wait_for_timeout(600);print('andere naam',T({'dag':1})['rijen'][1][1:3])
    q.click('#ik');q.wait_for_timeout(300);q.screenshot(path='k2.png');q.click('#d-wie [data-m=proef]');q.wait_for_timeout(500);print('proef opnieuw',seintje()[0][0])
    q.click('#d-wie [data-m=uit]');q.wait_for_timeout(500);print('uit',len(T({'dag':1})['rijen'])-1,'kaart in dialoog',q.inner_text('#d-wie .pluim'))
    q.click('#d-wie .sluit');q.goto('http://localhost:8124/?x=1#taak=belronde');q.wait_for_timeout(1500);print('taak opent',q.evaluate("document.querySelector('#d-taak').open"),q.input_value('#t-titel'))
    print('ERR',err)
finally: srv.kill()
