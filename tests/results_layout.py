"""Trip suggestions put the routes ahead of secondary research and filter controls."""
from browser_support import notebook,complete_trip,click
with notebook() as page:
 complete_trip(page);click(page,'Send journal')
 assert page.locator('#suggestions-title').evaluate('(el)=>el.tagName')=='H1'
 assert page.locator('.route-option').first.get_by_role('heading',level=2).bounding_box()['y']<780
 assert page.locator('.matching-limits').bounding_box()['y']>page.locator('.route-option').first.bounding_box()['y']
 count=page.locator('.route-option').count()
 click_label=page.get_by_text('Trip preferences',exact=True);click_label.click()
 assert page.locator('#route-preferences').is_visible();click_label.click()
 page.get_by_text('Driving distance and cost',exact=True).click();assert page.locator('#result-filters').is_visible()
 page.get_by_text('Driving distance and cost',exact=True).click();assert page.locator('.route-option').count()==count
 page.get_by_text('What has and hasn’t been matched',exact=True).click()
 assert page.get_by_text('Your gear and menu are attached to the plan.',exact=False).is_visible()
 for width in [320,390,768,1440]:
  page.set_viewport_size({'width':width,'height':900});assert page.evaluate('document.documentElement.scrollWidth<=innerWidth'),width
print('PASS: routes visible earlier, one main suggestions heading, usable refinements, accessible matching limitations and responsive layout')
