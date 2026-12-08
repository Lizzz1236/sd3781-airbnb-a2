from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from threading import Thread
import datetime
import json
import shutil

from playwright.sync_api import sync_playwright

APP = Path(__file__).resolve().parents[1]
OUT = APP / 'validation'
OUT.mkdir(exist_ok=True)

class QuietHandler(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass

server = ThreadingHTTPServer(('127.0.0.1', 0), partial(QuietHandler, directory=str(APP / 'dist')))
thread = Thread(target=server.serve_forever, daemon=True)
thread.start()
base = f'http://127.0.0.1:{server.server_address[1]}/'
report = {'checks': [], 'external_requests': [], 'page_errors': [], 'failed_requests': [], 'http_errors': []}

with sync_playwright() as p:
    browser = p.chromium.launch(executable_path=shutil.which('chromium'), headless=True, args=['--no-sandbox'])
    context = browser.new_context(viewport={'width': 1440, 'height': 1000})
    def route_request(route):
        if not route.request.url.startswith((base, 'data:', 'blob:')):
            report['external_requests'].append(route.request.url)
            route.abort()
        else:
            route.continue_()
    context.route('**/*', route_request)
    page = context.new_page()
    page.on('pageerror', lambda error: report['page_errors'].append(str(error)))
    page.on('requestfailed', lambda request: report['failed_requests'].append(request.url))
    page.on('response', lambda response: report['http_errors'].append({'status': response.status, 'url': response.url}) if response.status >= 400 else None)
    def check(name, value):
        assert value, name
        report['checks'].append(name)
    def images_ok():
        page.evaluate('window.scrollTo(0, document.body.scrollHeight)')
        page.wait_for_timeout(120)
        return page.evaluate('Array.from(document.images).every(i => i.complete && i.naturalWidth > 0)')
    def home():
        page.goto(base + '#home')
        page.wait_for_selector('.stay-tile')
    home()
    check('Ten approved stay cards', page.locator('.stay-tile').count() == 10)
    check('Home local images', images_ok())
    check('No hidden style-guide entry', page.locator('.guide-trigger').count() == 0)
    page.evaluate('window.scrollTo(0,0)')
    page.screenshot(path=str(OUT / 'home-desktop.png'), full_page=True)
    page.get_by_role('button', name='Search', exact=True).click()
    check('Empty date validation', page.get_by_role('alert').inner_text() == 'Choose both check-in and check-out dates.')
    tomorrow = datetime.date.today() + datetime.timedelta(days=10)
    checkout = tomorrow + datetime.timedelta(days=3)
    page.get_by_label('Check-in', exact=True).fill(tomorrow.isoformat())
    page.get_by_label('Check-out', exact=True).fill(checkout.isoformat())
    page.get_by_role('button', name='Increase children', exact=True).click()
    page.get_by_role('button', name='Search', exact=True).click()
    check('Search applied with valid dates', page.locator('.search-applied').count() == 1)
    check('Guest control updated', page.get_by_label('children count', exact=True).inner_text() == '1')
    page.get_by_role('button', name='Hanok', exact=True).click()
    check('Hanok filter', page.locator('.stay-tile').count() == 1)
    page.get_by_role('button', name='All styles', exact=True).click()
    page.locator('.stay-tile[href="#detail/stay2572/overview"]').click()
    page.wait_for_selector('.r6-mosaic')
    check('Three-night total preserved across navigation', page.get_by_test_id('trip-total').inner_text() == 'HK$3,600')
    page.get_by_role('button', name='Enlarge Living room · window nook', exact=True).click()
    page.wait_for_selector('.photo-view[open]')
    check('Photo tour open', page.locator('.photo-view[open]').count() == 1)
    page.get_by_role('button', name='Next photo', exact=True).click()
    check('Photo tour advance', '2 / 3' in page.locator('.photo-foot').inner_text())
    page.keyboard.press('Escape')
    check('Escape closes photo tour', page.locator('.photo-view').count() == 0)
    page.goto(base + '#detail/stay2572/rooms')
    page.wait_for_selector('.stay-room-layout')
    check('Approved inline room photos', page.get_by_test_id('stay-room-photo').count() == 3)
    check('Only approved kitchen image', page.locator('[data-room="Full kitchen"] .space-reference-image').count() == 1)
    page.get_by_test_id('space-reference-enlarge').first.click()
    page.wait_for_selector('.space-reference-dialog[open]')
    page.keyboard.press('Escape')
    check('Space enlargement and Escape', page.locator('.space-reference-dialog').count() == 0)
    page.screenshot(path=str(OUT / 'stay-rooms-desktop.png'), full_page=True)
    page.get_by_role('button', name='Add room photos for STAY 2572', exact=True).click()
    check('Local photo editor available with explicit consent', page.get_by_role('button', name='Add photo', exact=True).is_disabled())
    page.get_by_role('button', name='Done', exact=True).click()
    page.goto(base + '#booking/stay2572/review')
    page.get_by_role('button', name='Continue as guest', exact=True).click()
    page.wait_for_selector('#guest-name')
    page.get_by_role('button', name='Complete demo checkout', exact=True).click()
    check('Guest form validation', page.get_by_role('alert').inner_text() == 'Please correct the highlighted fields.')
    page.get_by_role('button', name='Use test guest', exact=True).click()
    page.get_by_role('radio', name='TEST card').check()
    page.get_by_role('checkbox', name='I’ve reviewed my trip details.').check()
    page.get_by_role('button', name='Complete demo checkout', exact=True).click()
    page.wait_for_selector('.confirmation')
    check('Test checkout completes with no charge', page.get_by_text('No booking created. No charge.', exact=True).count() == 1)
    page.goto(base + '#detail/stay2572/chat')
    page.wait_for_selector('#host-message')
    page.get_by_label('Your message', exact=True).fill('Local smoke-test message')
    page.get_by_role('button', name='Save message locally', exact=True).click()
    check('Local message saved', page.locator('.msg').inner_text() == 'Local smoke-test message')
    page.reload()
    page.wait_for_selector('.msg')
    check('Local message persists', page.locator('.msg').inner_text() == 'Local smoke-test message')
    page.goto(base + '#detail/lotte-seoul/chat')
    page.wait_for_selector('#host-message')
    check('Messages are property-isolated', page.locator('.msg').count() == 0)
    page.goto(base + '#detail/stay2572/chat')
    page.get_by_role('button', name='Clear chat', exact=True).click()
    page.get_by_role('button', name='Clear messages', exact=True).click()
    check('Local chat clears', page.locator('.msg').count() == 0)
    home()
    page.get_by_role('button', name='Demo profile', exact=True).click()
    page.get_by_role('button', name='Use sample profile', exact=True).click()
    check('Optional fictional profile without login', page.get_by_text('Sample profile active', exact=True).count() == 1)
    page.get_by_role('button', name='Close demo profile', exact=True).click()
    catalog = json.loads((APP / 'src/lib/r6CatalogData.json').read_text())
    for stay in catalog:
        for tab in ['overview', 'rooms', 'amenities', 'location', 'host', 'chat']:
            page.goto(base + f'#detail/{stay["id"]}/{tab}')
            page.wait_for_selector('.chat-card' if tab == 'chat' else '.title-line')
            check(f'Route and local images: {stay["id"]}/{tab}', images_ok())
            check(f'No horizontal overflow: {stay["id"]}/{tab}', page.evaluate('document.documentElement.scrollWidth <= innerWidth'))
    page.goto(base + '#booking/stay2572/confirmed')
    check('Direct confirmation route guarded', page.get_by_role('alert').inner_text() == 'Review your trip and complete guest details to continue.')
    page.goto(base + '#detail/not-a-stay/overview')
    check('Unknown listing escape route', page.get_by_role('heading', name='Stay not found', exact=True).count() == 1)
    for width in [390, 768]:
        page.set_viewport_size({'width': width, 'height': 844})
        home()
        check(f'Home fits {width}px viewport', page.evaluate('document.documentElement.scrollWidth <= innerWidth'))
        check(f'Home images at {width}px', images_ok())
        page.screenshot(path=str(OUT / f'home-{width}.png'), full_page=True)
        page.goto(base + '#detail/stay2572/rooms')
        page.wait_for_selector('.stay-room-layout')
        check(f'Rooms fit {width}px viewport', page.evaluate('document.documentElement.scrollWidth <= innerWidth'))
        check(f'Room images at {width}px', images_ok())
        page.screenshot(path=str(OUT / f'stay-rooms-{width}.png'), full_page=True)
    check('No external asset or runtime requests', not report['external_requests'])
    check('No browser JavaScript errors', not report['page_errors'])
    check('No failed network requests', not report['failed_requests'])
    check('No HTTP asset errors', not report['http_errors'])
    browser.close()
server.shutdown()
server.server_close()
report['result'] = 'PASS'
report['check_count'] = len(report['checks'])
(OUT / 'browser-report.json').write_text(json.dumps(report, indent=2) + '\n')
print(f'PASS: {len(report["checks"])} browser checks; localhost only; test server stopped.')
