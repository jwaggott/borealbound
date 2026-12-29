from browser_support import notebook,click,complete_trip
with notebook(width=390,height=844) as page:
 complete_trip(page,days=3);click(page,'Send journal')
 page.locator('.route-option').first.get_by_role('button',name='Use this trip',exact=True).click()
 def next_step(label,field):
  click(page,'Journal entries');page.locator('.planning-next').get_by_role('button',name=label+' →',exact=True).click()
  assert page.get_by_label(field,exact=True).evaluate('(node)=>node===document.activeElement')
  assert page.get_by_label(field,exact=True).is_visible()
 next_step('Plan overnight stops','Night 1 campsite')
 page.get_by_label('Night 1 campsite',exact=True).fill('Camp A')
 next_step('Plan overnight stops','Night 2 campsite')
 page.get_by_label('Night 2 campsite',exact=True).fill('Camp B')
 next_step('Plan daily travel','Day 1 start')
 page.get_by_label('Day 1 start',exact=True).fill('Launch')
 next_step('Plan daily travel','Day 1 finish')
 page.get_by_label('Day 1 finish',exact=True).fill('Camp A')
 next_step('Plan daily travel','Day 2 start')
 page.get_by_label('Day 2 start',exact=True).fill('Camp A');page.get_by_label('Day 2 finish',exact=True).fill('Camp B')
 next_step('Plan daily travel','Day 3 start')
 page.get_by_label('Day 3 start',exact=True).fill('Camp B');page.get_by_label('Day 3 finish',exact=True).fill('Take-out')
 click(page,'Journal entries');page.locator('.planning-next').get_by_role('button',name='Review equipment →',exact=True).click()
 assert page.get_by_role('heading',name='Gear',exact=True).is_visible()
 page.locator('[data-plan-review="gear"]').check();click(page,'Continue to meals →')
 page.locator('[data-plan-review="food"]').check();click(page,'Continue to costs →')
 for label,value in [('Transport','80'),('Permits and campsites','40'),('Rentals','0'),('Food','90'),('Other','0')]:page.get_by_label(label,exact=True).fill(value)
 click(page,'Review journal →')
 assert page.locator('.planning-next').get_by_role('heading',name='Review your trip before booking',exact=True).is_visible()
 with page.expect_download() as download:click(page,'Export journal')
 import json
 saved=json.load(open(download.value.path()))
 assert saved['generatedPlan']['review']['equipment']==[] and saved['generatedPlan']['review']['meals']==[]

 assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
print('PASS: journal guidance opens and focuses the next missing campsite or travel field, then connects equipment, meals and costs to final review')
