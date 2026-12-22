"""Replay the reported question as a saved synthetic round. No production profile is touched."""
from playwright.sync_api import sync_playwright
import http.server, threading, functools, os, sys

class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*args):
        pass

server=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Quiet,directory='dist'))
threading.Thread(target=server.serve_forever,daemon=True).start()
root='https://kickmaths.co.uk' if '--live' in sys.argv else f'http://127.0.0.1:{server.server_port}'
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=os.getenv('CHROMIUM') or None,args=['--no-sandbox'],proxy={'server':os.environ['HTTPS_PROXY']} if '--live' in sys.argv and os.getenv('HTTPS_PROXY') else None)
    for width,mode in [(320,'guided'),(390,'reveal'),(1280,'independent'),(1280,'guided')]:
        p=browser.new_page(viewport={'width':width,'height':800},reduced_motion='reduce',ignore_https_errors=True)
        errors=[]
        p.on('pageerror',lambda e:errors.append(str(e)))
        p.set_default_timeout(25000 if '--live' in sys.argv else 5000)
        loc=p.locator
        def click(action):
            loc(f'[data-action="{action}"]:visible').first.click()
        def read():
            return p.evaluate("JSON.parse(localStorage['kickmaths.round.v1']).rounds[0]")
        def enter(selector,value):
            field=loc(selector)
            field.click()
            if field.evaluate('e=>e.readOnly'):
                for digit in value:
                    loc(f'[data-key="{digit}"]:visible').first.click()
            else:
                field.fill(value)
        p.goto(root+'/play/?skill=contextDiv5')
        click('new-player')
        p.fill('#player-name','QA')
        p.select_option('#player-year','5')
        loc('#profile-form button[type=submit]').click()
        loc('#question-host').wait_for()
        click('pause')
        # Use the released pool, selecting a known case instead of randomising it.
        p.evaluate("""async()=>{
          const {questionPool}=await import('../engine.mjs');
          const q=questionPool('contextDiv5').find(x=>x.expression.startsWith('1249 ')&&x.prompt.includes('full'));
          if(!q||q.answer!==178)throw Error('Missing regression fixture');
          const key='kickmaths.round.v1',state=JSON.parse(localStorage[key]),r=state.rounds[0];
          r.selection.q=r.q=q;
          localStorage[key]=JSON.stringify(state);
        }""")
        p.reload()
        click('resume')
        loc('.division-practice').wait_for()
        assert p.evaluate('document.documentElement.scrollWidth<=innerWidth+1')
        assert not loc('#answer').input_value()
        if mode!='independent':
            click('ask-coach')
            assert '12' in loc('#division-tip').inner_text()
            assert '178' not in loc('#question-host').inner_text()
        if mode=='guided':
            enter('[data-work="story-1"]','2')
            click('check-division')
            assert 'too much' in loc('#division-tip').inner_text()
        if mode!='reveal':
            for key,digit in [('story-1','1'),('rem-carry-2','5'),('story-2','7'),('rem-carry-3','5'),('story-3','8'),('story-rem','3')]:
                selector=f'[data-work="{key}"]'
                enter(selector,digit)
                assert read()['work'][key]==digit
                if mode=='guided':
                    click('check-division')
                    if key=='rem-carry-2':assert '54' in loc('#division-tip').inner_text()
                    if key=='rem-carry-3':assert '59' in loc('#division-tip').inner_text()
                if key=='story-2':
                    click('pause')
                    p.reload()
                    click('resume')
                    assert loc(selector).input_value()==digit
            assert read()['attempts']==0 and loc('#answer').input_value()==''
            enter('#answer','178')
            if width<600:loc('[data-key=shoot]:visible').first.click()
            else:loc('#answer').press('Enter')
        else:
            click('reveal-working')
        row=read()['rows'][-1]
        assert row['correct']==(mode!='reveal') and row['assisted']==(mode!='independent')
        if mode=='reveal':
            text=loc('.lesson-guide').inner_text()
            assert all(x in text for x in ['12 ÷ 7','54 ÷ 7','59 ÷ 7','178 full boxes'])
        assert not errors,errors
        print(width,mode,'passed',flush=True)
        p.close()
    browser.close()
server.shutdown()
