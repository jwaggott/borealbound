from browser_support import notebook,section
with notebook(width=390,height=844) as page:
 assert page.locator('#trip-starters').is_visible()
 page.locator('[data-start-days="2"]').click()
 assert page.get_by_label('Days on trip',exact=True).input_value()=='2'
 page.get_by_label('Trip name (optional)',exact=True).fill('Weekend with friends')
 page.locator('#close').click()
 assert page.locator('#trip-starters').is_hidden()
 page.reload();page.locator('#begin-planning').click()
 assert page.get_by_label('Days on trip',exact=True).input_value()=='2'
 assert page.get_by_label('Trip name (optional)',exact=True).input_value()=='Weekend with friends'
 page.locator('#close').click()
 for width in [320,390,768,1440]:
  page.set_viewport_size({'width':width,'height':900});assert page.evaluate('document.documentElement.scrollWidth<=innerWidth'),width
 assert page.locator('.site-header').evaluate('(el)=>getComputedStyle(el).position')=='static'
print('PASS: concrete landing choices, prefilled duration, returning-plan layout, preserved notes and responsive screens')
