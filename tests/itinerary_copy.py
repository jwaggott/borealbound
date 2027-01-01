from browser_support import notebook,click,complete_trip
import json
with notebook(width=390,height=844) as page:
 complete_trip(page,days=3);click(page,'Send journal')
 page.locator('.route-option').first.get_by_role('button',name='Use this trip',exact=True).click()
 assert page.locator('[data-copy-day]').count()==0
 page.get_by_label('Day 1 start',exact=True).fill('Our launch')
 page.get_by_label('Night 1 campsite',exact=True).fill('<Camp & point>')
 page.get_by_label('Night 1 booking status',exact=True).select_option('booked')
 page.get_by_label('Day 1 travel notes',exact=True).fill('Stop before the long carry.')
 button=page.get_by_role('button',name='Use night 1 campsite for day 1 finish',exact=True)
 assert '<Camp & point>' in button.inner_text()
 button.focus();button.press('Enter')
 finish=page.get_by_label('Day 1 finish',exact=True)
 assert finish.input_value()=='<Camp & point>'
 assert finish.evaluate('(node)=>document.activeElement===node')
 assert page.locator('[data-preview-day="0"]').inner_text()=='Our launch → <Camp & point>'
 page.locator('.itinerary-day').nth(1).locator('summary').click()
 click(page,'Use day 1 finish for day 2 start')
 assert page.get_by_label('Day 2 start',exact=True).input_value()=='<Camp & point>'
 # These are explicit copies, not linked fields that overwrite later edits.
 page.get_by_label('Night 1 campsite',exact=True).fill('Replacement camp')
 assert finish.input_value()=='<Camp & point>'
 assert page.get_by_label('Day 2 start',exact=True).input_value()=='<Camp & point>'
 assert page.get_by_label('Night 1 booking status',exact=True).input_value()=='unconfirmed'
 finish.fill('');click(page,'Use night 1 campsite for day 1 finish')
 assert finish.input_value()=='Replacement camp'
 page.get_by_label('Night 2 campsite',exact=True).fill('Camp B')
 page.locator('.itinerary-day').nth(2).locator('summary').click()
 click(page,'Use night 2 campsite for day 3 start')
 assert page.get_by_label('Day 3 start',exact=True).input_value()=='Camp B'
 assert page.get_by_label('Day 3 finish',exact=True).input_value()==''
 assert page.locator('[data-copy-day="2"][data-copy-field="finish"]').count()==0
 page.reload()
 assert page.get_by_label('Day 1 finish',exact=True).input_value()=='Replacement camp'
 assert page.get_by_label('Day 1 travel notes',exact=True).input_value()=='Stop before the long carry.'
 assert page.locator('[data-preview-day="1"]').inner_text().startswith('<Camp & point> →')
 with page.expect_download() as download:click(page,'Download backup')
 saved=json.load(open(download.value.path()))
 assert saved['generatedPlan']['itinerary'][1]['start']=='<Camp & point>'
 assert saved['generatedPlan']['itinerary'][2]['start']=='Camp B'
 assert saved['generatedPlan']['itinerary'][0]['booking']=='unconfirmed'
 for width in [320,390,768,1440]:
  page.set_viewport_size({'width':width,'height':950});assert page.evaluate('document.documentElement.scrollWidth<=innerWidth'),width
print('PASS: explicit place shortcuts, keyboard focus, live previews, unchanged manual entries, booking review, reload, exports and mobile layouts')
