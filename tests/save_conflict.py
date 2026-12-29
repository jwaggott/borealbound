"""Two tabs must preserve the latest journal and offer a copy before reloading."""
import json,os
from playwright.sync_api import sync_playwright
BASE=os.environ.get('BOREAL_URL','http://localhost:4190')
with sync_playwright() as p:
 browser=p.chromium.launch(headless=True,executable_path=os.environ.get('CHROMIUM_PATH','/usr/bin/chromium'),args=['--no-sandbox'])
 context=browser.new_context(accept_downloads=True)
 first=context.new_page();first.goto(BASE)
 first.get_by_role('button',name='Start planning →',exact=True).click()
 first.get_by_label('Group size',exact=True).fill('4')
 second=context.new_page();second.goto(BASE)
 # Its initial resume writes UI state, which can legitimately change the journal.
 if first.locator('dialog[open]').count():first.locator('#load-latest-journal').click()
 second.get_by_label('Group size',exact=True).fill('6')
 first.get_by_role('dialog',name='Your journal changed in another tab').wait_for()
 assert json.loads(first.evaluate("localStorage.getItem('boreal-bound-trip-v1')"))['trip']['size']=='6'
 with first.expect_download() as download:first.locator('#download-tab-copy').click()
 snapshot=json.load(open(download.value.path()))
 assert snapshot['trip']['size']=='4'
 first.keyboard.press('Escape');assert first.locator('dialog[open]').count()==1
 first.locator('#load-latest-journal').click()
 assert first.get_by_label('Group size',exact=True).input_value()=='6'
 # A write that precedes the storage event is caught by the save check too.
 latest=first.evaluate("localStorage.getItem('boreal-bound-trip-v1')")
 first.evaluate("(raw)=>{const s=JSON.parse(raw);s.trip.size='8';localStorage.setItem('boreal-bound-trip-v1',JSON.stringify(s));}",latest)
 first.get_by_label('Group size',exact=True).fill('5')
 first.get_by_role('dialog',name='Your journal changed in another tab').wait_for()
 assert json.loads(first.evaluate("localStorage.getItem('boreal-bound-trip-v1')"))['trip']['size']=='8'
 first.set_viewport_size({'width':320,'height':800})
 assert first.locator('dialog').evaluate('(node)=>node.getBoundingClientRect().right<=innerWidth')
 browser.close()
 print('Two-tab journal protection, recovery copy and latest-version reload passed.')
