from browser_support import notebook,click,complete_trip
import json
with notebook(width=390,height=844) as page:
 complete_trip(page,people=4,days=2);click(page,'Send journal');page.locator('.route-option').first.get_by_role('button',name='Use this trip',exact=True).click()
 malformed={'transport':' ','permits':False,'rentals':[],'food':'0x10','other':{}}
 page.evaluate('''(costs)=>{const key='boreal-bound-trip-v1',s=JSON.parse(localStorage.getItem(key));s.office={...costs,notes:'Keep this legacy travel note'};s.trip.budget=true;s.ui.journalView='review';s.itineraries[s.trip.routeId]={access:{launch:'A'.repeat(300),returnType:'same-access'}};localStorage.setItem(key,JSON.stringify(s));}''',malformed)
 page.reload()
 section=page.locator('.journal-entries section').filter(has=page.get_by_role('heading',name='Costs and transportation',exact=True))
 assert 'No cost estimates entered yet.' in section.inner_text()
 assert 'Group target' not in section.inner_text()
 with page.expect_download() as download:click(page,'Export journal')
 saved=json.load(open(download.value.path()));assert saved['office']['transport']==' '
 assert saved['generatedPlan']['costs']['entered']==0
 assert all(entry['amount'] is None for entry in saved['generatedPlan']['costs']['categories'])
 with page.expect_download() as readable:click(page,'Download readable journal')
 html=open(readable.value.path()).read()
 other=page.context.browser.new_page(viewport={'width':390,'height':844});other.set_content(html)
 costs=other.locator('.journal-document section').filter(has=other.get_by_role('heading',name='Costs and transportation',exact=True))
 assert costs.locator('tbody tr td:last-child').all_text_contents()==['Not estimated']*5
 assert 'Keep this legacy travel note' in costs.inner_text()
 for width in [320,390]:
  other.set_viewport_size({'width':width,'height':844});assert other.evaluate('document.documentElement.scrollWidth<=innerWidth'),width
 other.close()
 page.evaluate('''()=>{const key='boreal-bound-trip-v1',s=JSON.parse(localStorage.getItem(key));s.office={transport:'0',permits:'25',rentals:[],food:' ',other:false};s.trip.budget='50';localStorage.setItem(key,JSON.stringify(s));}''');page.reload()
 section=page.locator('.journal-entries section').filter(has=page.get_by_role('heading',name='Costs and transportation',exact=True))
 assert 'Entered group costs: $25.00.' in section.inner_text() and '2 of 5 categories' in section.inner_text() and 'Group target: $200.00.' in section.inner_text()
 with page.expect_download() as download:click(page,'Export journal')
 saved=json.load(open(download.value.path()));assert saved['generatedPlan']['costs']['categories'][0]['amount']==0 and saved['generatedPlan']['costs']['complete'] is False
 click(page,'Edit costs')
 assert page.get_by_label('Transport',exact=True).input_value()=='0'
 assert page.get_by_label('Rentals',exact=True).input_value()==''
 assert page.get_by_text('Fuel, parking and shuttle or pickup charges.',exact=True).is_visible()
 assert page.get_by_label('Food',exact=True).get_attribute('aria-describedby')=='cost-help-food'
print('PASS: strict legacy cost display, true zero, shared JSON breakdown, preserved raw notes, valid budget calculation and wrapping long access entries')
