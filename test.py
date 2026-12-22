"""Run from the repository root with Playwright and Chromium."""
from playwright.sync_api import sync_playwright
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
import threading, shutil

class Quiet(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass

server = ThreadingHTTPServer(('127.0.0.1', 0), Quiet)
threading.Thread(target=server.serve_forever, daemon=True).start()
url = 'http://127.0.0.1:%s/docs/' % server.server_port
with sync_playwright() as p:
    b = p.chromium.launch(executable_path=shutil.which('chromium'))
    t = b.new_page(locale='nb-NO',viewport={'width':375,'height':812})
    t.set_default_timeout(3500)
    errors = []
    t.on('pageerror',lambda e: (errors.append(e),print(e)))
    t.goto(url)
    js = t.evaluate
    js('navigator.serviceWorker.ready.then(()=>true)')
    js('localStorage.seconds=JSON.stringify({xp:451,rounds:1,days:0,best:[500,0,0,0,0,0],sound:false})')
    t.reload()
    t.click('[aria-label=Meny]')
    with t.expect_navigation():
        t.get_by_text('Update game').click()
    assert js('data.xp===451 && data.best[0]===500')
    t.clock.install()
    t.click('.play')
    t.click('[aria-label=Tilbake]')
    t.clock.run_for(3100)
    assert not t.locator('.board').count()
    for i in range(6):
        js('selectMode(%s);start()'%i)
        t.clock.run_for(3000)
        assert t.locator('#time').count()
        assert t.locator("#bar").bounding_box()["height"]==5
        print(i,t.inner_text('#prompt'))
        if i==0:
            for _ in range(5):
                js("document.querySelector('.hit').click()")
                t.clock.run_for(150)
            assert js('score===55')
            js("document.querySelector('.board button:not(.hit)').click()")
            assert js('combo===0')
        elif i==5:
            for j in range(1,6):
                t.clock.fast_forward(10000)
                assert js('segment')==j
            assert js('new Set(order).size')==5
        else:
            if i==1: t.clock.run_for(2500)
            js("document.querySelector('.target,.board button').click()")
        t.clock.fast_forward(int(js('end-performance.now()'))-100)
        assert t.locator('.board').count()
        t.clock.fast_forward(150)
        assert t.locator('.metrics').count()
        if i==0:
            with t.expect_download() as download:
                t.get_by_text("Resultatkort").click()
            assert download.value.suggested_filename.endswith(".png")
        js('home()')
    js('weekPage();start()')
    t.clock.run_for(3000)
    js('score=600')
    t.clock.fast_forward(60100)
    assert js('data.weekly.claimed')
    js('home();challenge();start()')
    t.clock.run_for(3000)
    js('score=600')
    t.clock.fast_forward(60100)
    assert js('data.days===1 && streak()===1')
    t.goto(url+'#duell-3-134-550')
    t.get_by_text('Ta utfordringen').wait_for()
    js('home();profile();stats();news();menu()')
    t.context.set_offline(True)
    t.reload()
    assert js('data.rounds===9')
    t.click('[aria-label=Meny]')
    t.get_by_text('Update game').click()
    t.get_by_text('Kunne ikke').wait_for()
    assert not errors,errors
    print('PASS')
    t.context.set_offline(False)
    t.get_by_text('Språk · English').click()
    t.get_by_text('Start game').wait_for()
    assert js('data.rounds===9')
    for i in range(6):
        js('selectMode(%s);start()'%i)
        t.clock.run_for(3100)
        assert t.text_content('#points')=='0 points'
        assert 'Stage' in t.inner_text('#hint') or 'Find' in t.inner_text('#hint')
        js('home()')
    js('stats()')
    assert '9 rounds · 1 daily win' in t.inner_text('body')
    js('menu()')
    t.get_by_text('Language · Norsk').click()
    t.get_by_text('Start spill').wait_for()
    assert not errors
    print('Bilingual PASS')
    # Boundary tests use a fixed board and the simulated monotonic clock.
    js("mode=0;start();clearTimeout(timer);begin()")
    js("end=performance.now()+5010;document.querySelector('.hit').click()")
    assert js('score===10')
    t.clock.run_for(175)
    assert js("main.classList.contains('rush')")
    js("document.querySelector('.hit').click();if(!document.querySelector('.success'))document.querySelector('.hit').click()")
    assert js('score===30')
    t.clock.fast_forward(5000)
    assert js("data.history.at(-1).average>=0 && document.querySelector('.grade').textContent==='D'")
    js("home();mode=4;start();clearTimeout(timer);begin()")
    box=t.locator('.target').bounding_box()
    t.mouse.click(box['x']+box['width']/2,box['y']+box['height']/2)
    assert js('score===20')
    js("home();mode=2;start();clearTimeout(timer);begin();stageHits=12")
    for prompt in ['Finn partallet','Trykk i stigende rekkefølge']:
        js("""name=>{
            for(let i=0;i<100;i++){
                next()
                if(document.querySelector('#prompt').textContent===name)return
            }
            throw Error(name)
        }""",prompt)
        js("""()=>{const a=[...document.querySelectorAll('.board button')]
            if(a.length===4)a.sort((b,c)=>b.textContent-c.textContent).forEach(b=>b.click())
            else a.find(b=>Number(b.textContent)%2===0).click()
        }""")
        assert js("!!document.querySelector('.success')")
    js("home();mode=5;start();clearTimeout(timer);begin();end=performance.now()+50015;combo=3;misses=0")
    t.clock.run_for(80)
    assert js('segment===1 && misses===0 && combo===3')
    js('home()')
    assert not errors
    print('Gameplay PASS')
    js("mode=1;start();clearTimeout(timer);begin();stageHits=12;end=performance.now()+28000;state=1000;next()")
    assert t.locator('.board button').count()==16
    assert 'omvendt' in t.inner_text('#prompt')
    seq=[]
    lit=False
    for _ in range(70):
        t.clock.run_for(50)
        pos=js("Array.from(document.querySelectorAll('.board button')).findIndex(b=>b.classList.contains('hit'))")
        if pos>=0 and not lit: seq.append(pos)
        lit=pos>=0
        if 'baklengs' in t.inner_text('#prompt'): break
    assert len(seq)==5
    for pos in reversed(seq):
        js("i=>document.querySelectorAll('.board button')[i].click()",pos)
    assert js('correct===1 && misses===0 && responseTimes[0]<500')
    js('home()')
    assert not errors
    print('Memory PASS')
