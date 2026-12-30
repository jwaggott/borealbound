from browser_support import notebook,click,complete_trip
with notebook(width=390,height=844) as page:
 complete_trip(page,days=7);click(page,'Send journal')
 page.get_by_text('Trip preferences',exact=True).click();page.get_by_label('Region',exact=True).select_option('Western Canada');click(page,'Update preferences')
 assert page.locator('.route-option').count()==1
 route=page.locator('.route-option');assert 'Bowron Lake full canoe circuit' in route.inner_text()
 assert '116 km including portages' in route.inner_text()
 assert 'wilderness canoeing experience' in route.inner_text()
 route.get_by_text('Route research and next checks',exact=True).click();assert 'Class I river sections' in route.inner_text()
 page.get_by_text('Trip preferences',exact=True).click();page.get_by_label('Water preference',exact=True).select_option('Lakes');click(page,'Update preferences')
 assert page.locator('.route-option').count()==0
 assert 'mixed lake-and-river travel' in page.locator('.empty').inner_text()
 page.get_by_text('Trip preferences',exact=True).click();page.get_by_label('Water preference',exact=True).select_option('Either');page.get_by_label('Longest carry to plan for in metres (optional)',exact=True).fill('10000');click(page,'Update preferences')
 assert page.locator('.route-option').count()==0
 assert 'lack the published carry information' in page.locator('.empty').inner_text()
 page.get_by_text('Trip preferences',exact=True).click();page.get_by_label('Longest carry to plan for in metres (optional)',exact=True).fill('');click(page,'Update preferences')
 assert page.locator('.route-option').count()==1
 page.locator('.route-option').get_by_role('button',name='Use this trip',exact=True).click()
 assert page.get_by_role('link',name='Check circuit reservations and requirements with BC Parks ↗',exact=True).is_visible()
 assert page.get_by_label('Launch location',exact=True).input_value()==''
 assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
print('PASS: western published outline, distance qualification, experience and river cautions, water preference, unknown carry exclusion and booking source')
