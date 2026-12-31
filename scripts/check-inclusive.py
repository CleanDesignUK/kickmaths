"""Run with Python Playwright from the repository root. Use disposable browser data only."""
import functools, http.server, os, threading
from playwright.sync_api import sync_playwright

server = http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(http.server.SimpleHTTPRequestHandler,directory='dist'))
threading.Thread(target=server.serve_forever,daemon=True).start()
url=f'http://127.0.0.1:{server.server_port}/play/'
driver=sync_playwright().start()
browser=driver.chromium.launch(executable_path=os.getenv('CHROMIUM') or None)
errors=[]
def click(action):
    page.locator(f'[data-action="{action}"]:visible').first.click()
def training(unit,y=5,width=320):
    global page
    if browser.contexts: browser.contexts[0].close()
    page=browser.new_context(viewport={'width':width,'height':568}).new_page()
    page.on('pageerror',lambda e:errors.append(str(e)))
    page.set_default_timeout(6000)
    page.goto(url+'?skill='+unit)
    click('new-player')
    page.fill('#player-name','Test')
    page.select_option('#player-year',str(y))
    page.locator('#profile-form button[type=submit]').click()
    assert draft()['q']['skillId']==unit
def draft():
    return page.evaluate("JSON.parse(localStorage['kickmaths.round.v1']).rounds[0]")
def field(selector,value):
    page.locator(selector).evaluate("(e,v)=>{e.value=v;e.dispatchEvent(new Event('input',{bubbles:true}))}",str(value))
def submit():
    page.locator('#answer-form').evaluate("f=>f.requestSubmit()")
def incomplete():
    assert page.locator('#answer-error').inner_text() and not draft()['rows']

training('add10',1)
field('#answer',draft()['q']['answer'])
click('pause')
page.locator('#own-pace').check()
click('no-clock')
assert draft()['duration']==0
click('resume')
submit()
page.wait_for_timeout(1600)
assert draft()['phase']=='feedback' and draft()['rows'][0]['correct']
click('next')
page.reload()
click('resume')
click('pause')
assert page.locator('#own-pace').is_checked()
page.set_viewport_size({'width':568,'height':320})
click('resume')
assert page.evaluate('document.documentElement.scrollWidth<=innerWidth+1')
print('Pace, pause, short screens and reload passed',flush=True)

training('coordinate4',4)
field('#answer','2')
submit()
incomplete()
field('#answer',','.join(map(str,draft()['q']['answer'])))
submit()
assert draft()['rows'][0]['correct']
training('colAdd3',4)
field('#digit-0','1')
submit()
incomplete()
training('chartBuild3',3)
field('[data-bar="0"]',21)
field('[data-bar="1"]',5)
submit()
incomplete()
for unit,action in [('draw3','draw-point'),('chartBuild4','plot-point')]:
    training(unit)
    btn=page.locator(f'[data-action="{action}"]').first
    btn.focus()
    btn.press('Enter')
    assert btn.evaluate('e=>e===document.activeElement')
    submit()
    incomplete()
    click('draw-clear')
    assert not draft()['drawing']
print('Incomplete answers, keyboard grids and reset passed',flush=True)

training('add10')
field('#answer','3')
page.evaluate("""()=>{const k='kickmaths.round.v1',s=JSON.parse(localStorage[k]);s.rounds[0].clockElapsed=179.95;localStorage[k]=JSON.stringify(s)}""")
page.reload()
click('resume')
click('continue-untimed')
assert draft()['answer']=='3' and draft()['duration']==0 and not draft()['rows']
print('Timeout retained unfinished work',flush=True)

training('add10')
# Keep the old tab's timer from autosaving while the new tab loads.
# Otherwise the new tab can become stale before it even enters its answer.
click('pause')
tab=page.context.new_page()
tab.goto(url)
tab.locator('[data-action="resume"]').first.click()
tab.locator('#answer').evaluate("e=>{e.value='7';e.dispatchEvent(new Event('input',{bubbles:true}))}")
assert draft()['answer']=='7' and not tab.locator('#save-alert').count()
# Simulate a late input event from the old draft.
field('#answer','2')
assert draft()['answer']=='7'
page.locator('#save-alert').wait_for()
click('reload-game')
click('resume')
assert draft()['answer']=='7'
print('Stale draft prevented',flush=True)

training('add10')
page.evaluate("localStorage.setItem('kickmaths.data.v1','broken')")
page.reload()
page.locator('[data-action="raw-backup"]').first.wait_for()
assert page.evaluate("localStorage.getItem('kickmaths.data.v1')")=='broken'
print('Unreadable progress protected',flush=True)
assert not errors,errors
browser.close()
driver.stop()
server.shutdown()
