from browser_support import notebook,click,complete_trip
import json
with notebook(width=390,height=844) as page:
 complete_trip(page,days=2);click(page,'Send journal')
 page.locator('.route-option').first.get_by_role('button',name='Use this trip',exact=True).click()
 assert not page.get_by_label('Take-out location',exact=True).is_visible()
 page.get_by_label('Launch location',exact=True).fill('<Our launch>')
 page.get_by_label('Where do you finish?',exact=True).select_option('same-access')
 assert 'Take-out: <Our launch>' in page.locator('#same-access-note').inner_text()
 assert page.locator('#access-status').inner_text().startswith('Launch and return entered')
 click(page,'Use launch location for day 1 start')
 assert page.get_by_label('Day 1 start',exact=True).input_value()=='<Our launch>'
 page.locator('.itinerary-day').nth(1).locator('summary').click();click(page,'Use take-out location for day 2 finish')
 assert page.get_by_label('Day 2 finish',exact=True).input_value()=='<Our launch>'
 page.get_by_label('Where do you finish?',exact=True).select_option('one-way')
 page.get_by_label('Take-out location',exact=True).fill('Landing B')
 page.get_by_label('Return arrangement',exact=True).fill('Sam books the shuttle. Driver meets us at Landing B.')
 assert page.locator('#access-connections').is_visible()
 assert 'different label' in page.locator('#access-connections').inner_text()
 # Existing daily fields stay intact; clearing permits an explicit updated copy.
 assert page.get_by_label('Day 2 finish',exact=True).input_value()=='<Our launch>'
 page.get_by_label('Day 2 finish',exact=True).fill('');click(page,'Use take-out location for day 2 finish')
 assert page.locator('#access-connections').is_hidden()
 page.get_by_label('Where do you finish?',exact=True).select_option('same-access')
 assert page.get_by_label('Take-out location',exact=True).is_disabled()
 page.get_by_label('Where do you finish?',exact=True).select_option('one-way')
 assert page.get_by_label('Take-out location',exact=True).input_value()=='Landing B'
 assert page.get_by_label('Return arrangement',exact=True).input_value().startswith('Sam books')
 page.get_by_text('Parking and access notes',exact=True).click()
 page.get_by_label('Access notes',exact=True).fill('Pick up the parking permit before leaving town.')
 page.reload()
 assert page.get_by_label('Launch location',exact=True).input_value()=='<Our launch>'
 assert page.get_by_label('Take-out location',exact=True).input_value()=='Landing B'
 with page.expect_download() as download:click(page,'Export journal')
 saved=json.load(open(download.value.path()))
 assert saved['generatedPlan']['access']['takeout']=='Landing B'
 assert saved['generatedPlan']['review']['access']==[]
 with page.expect_download() as readable:click(page,'Download readable journal')
 text=open(readable.value.path()).read();assert 'Launch and return' in text and 'Sam books the shuttle' in text and '&lt;Our launch&gt;' in text
 # Route-specific transport plans do not leak into a new route.
 click(page,'Journal entries');click(page,'Send journal');page.locator('.route-option').nth(1).get_by_role('button',name='Use this trip',exact=True).click()
 assert page.get_by_label('Launch location',exact=True).input_value()==''
 for width in [320,390,768,1440]:
  page.set_viewport_size({'width':width,'height':950});assert page.evaluate('document.documentElement.scrollWidth<=innerWidth'),width
print('PASS: conditional access fields, effective take-out, explicit daily copies, mismatch warnings, preserved arrangements, reload, exports and route isolation')
