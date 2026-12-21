"""Play four games per synthetic pupil in the local build. See docs/CLASSROOM-PLAY.md."""
from playwright.sync_api import sync_playwright
import threading, http.server, os, functools, tempfile, json
from pathlib import Path
logs = Path(tempfile.mkdtemp(prefix='kickmaths-'))
print('Browser results', logs)
from concurrent.futures import ThreadPoolExecutor

class Quiet(http.server.SimpleHTTPRequestHandler):

    def log_message(self, *args):
        pass
server = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Quiet, directory=os.path.abspath('dist')))
threading.Thread(target=server.serve_forever, daemon=True).start()
url = f'http://127.0.0.1:{server.server_port}/play/'

def run(y):
    with sync_playwright() as pw:
        b = pw.chromium.launch(executable_path=os.getenv('CHROMIUM') or None)
        for level in range(3):
            name = f'{y}-{level}'
            page = b.new_page(viewport={'width': 1280, 'height': 870}, reduced_motion='reduce')
            page.set_default_timeout(12000)
            errs = []
            page.on('pageerror', lambda e: errs.append(str(e)))

            def loc(s):
                return page.locator(s).first

            def click(a):
                loc(f'[data-action="{a}"]:visible').click()

            def read():
                return page.evaluate("JSON.parse(localStorage['kickmaths.round.v1']).rounds[0]")

            def field(s, x):
                loc(s).fill(str(x))

            def answer(q, ok):
                a = q['answer']
                f = q.get('format')
                if loc('.choice').count():
                    i = next((i for i, v in enumerate(q['options']) if (str(v) == str(a)) == ok))
                    page.locator('.choice').nth(i).click()
                    return
                if loc('.column-digit').count():
                    t = str(a).split(' r ')[0].replace('.', '')
                    n = page.locator('.column-digit').count()
                    if not ok:
                        t = '1' if t != '1' else '2'
                    for i, v in enumerate(t.zfill(n)):
                        field('#digit-' + str(i), v)
                    if loc('#division-remainder').count():
                        field('#division-remainder', str(a).split(' r ')[-1] if ' r ' in str(a) else 0)
                elif f in ('fraction', 'mixed'):
                    v = str(a).split(' ')
                    if len(v) > 1:
                        field('#fraction-whole', v[0])
                    num, den = (v[-1] + '/1').split('/')[:2]
                    field('#fraction-numerator', num if ok else 1)
                    field('#fraction-denominator', den if ok else 17)
                elif f == 'clock':
                    page.select_option('#clock-hour', str(a[0] if ok else a[0] % 12 + 1))
                    page.select_option('#clock-minute', str(a[1]))
                elif f == 'bars':
                    for i, v in enumerate(a):
                        field(f'[data-bar="{i}"]', v if ok else 1)
                elif f in ['drawing', 'plot']:
                    points = a if f == 'plot' else [(0, 0), (1, 0), (1, 1), (0, 1)][:q['visual']['sides']]
                    for x, z in points:
                        loc(f'[data-x="{x}"][data-y="{z}"]').click()
                elif f == 'angle':
                    field('#angle-control', a if ok else 11)
                elif f == 'pair':
                    field('#answer', ','.join(map(str, a)) if ok else '97,98')
                else:
                    field('#answer', a if ok else 2 if str(a) == '1' else 1)
                loc('.shoot-button').click()
            out = open(logs / (name + '.jsonl'), 'w')
            try:
                page.add_init_script(f'let testSeed={y * 32};Math.random=()=>((testSeed=1664525*testSeed+1013904223>>>0)/4294967296)')
                page.clock.set_fixed_time('2026-12-21T12:00:00Z')
                page.goto(url)
                click('new-player')
                field('#player-name', 'Trial' + name)
                page.select_option('#player-year', str(y))
                page.select_option('#training-clock', '0')
                loc('#profile-form button[type=submit]').click()
                click('pause')
                page.check('#own-pace')
                click('resume')
                for game in range(4):
                    if game == 3:
                        page.clock.set_fixed_time('2026-12-23T12:00:00Z')
                    if game:
                        click('harder-game' if game == 2 and level == 2 else 'next-match')
                    for i in range(read()['target']):
                        r = read()
                        q = r['q']
                        mode = ['whcwhrccwwhr', 'ccwhccwcccwc', 'cccccccccccc'][level][i]
                        if game == 2 and level == 2 and (i == 0):
                            mode = 'w'
                        before = loc('#question-host').inner_text()
                        if mode in 'hr':
                            click('ask-coach')
                            if loc('[data-action=cue-choice]').count():
                                click('cue-choice')
                        if mode == 'r':
                            click('reveal-working')
                        else:
                            answer(q, mode in 'ch')
                        after = read()
                        assert after['attempts'] == i + 1, (q, loc('#answer-error').inner_text())
                        row = after['rows'][-1]
                        if mode in 'ch':
                            assert row['correct'], (q, row['typed'])
                        if mode == 'h':
                            assert row['assisted']
                        if level == 2 and game == 2 and (i == 1):
                            assert row['reason'] == 'return'
                        if loc('.cue-review summary').count():
                            loc('.cue-review summary').click()
                        text = loc('#question-host').inner_text()
                        if mode != 'c':
                            assert loc('.lesson-guide').is_visible(), q
                        print(json.dumps([game, i, mode, row['reason'], q, before, text], ensure_ascii=False), file=out, flush=True)
                        if i == 2 and game == 1:
                            loc('#question-host').screenshot(path=logs / (name + '.png'))
                        click('next')
                    print(name, game, loc('.results h1').inner_text(), errs, flush=True)
                loc('.parents-top').click()
                loc('.family-overview').wait_for()
                assert not errs, errs
            except Exception as e:
                print('FAIL', name, str(e)[:460], errs, flush=True)
                page.screenshot(path=logs / ('fail' + name + '.png'))
                raise
            finally:
                out.close()
                page.close()
        b.close()
with ThreadPoolExecutor(3) as pool:
    list(pool.map(run, range(1, 7)))
server.shutdown()
