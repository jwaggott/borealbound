from browser_support import notebook,click,complete_trip
with notebook(width=390,height=844) as page:
 complete_trip(page,days=2);click(page,'Send journal')
 assert page.locator('.route-comparison').count()==0
 controls=page.locator('[data-compare-route]')
 names=controls.evaluate_all('(nodes)=>nodes.map(node=>node.getAttribute("aria-label"))')
 page.get_by_role('checkbox',name=names[0],exact=True).check()
 assert page.locator('#comparison-status').inner_text().startswith('1 of 3')
 page.get_by_role('checkbox',name=names[1],exact=True).check()
 assert page.locator('.route-comparison tbody tr').count()==2
 for heading in ['Route','Distance','Duration','Carries','Access']:
  assert page.locator('.route-comparison').get_by_role('columnheader',name=heading,exact=True).count()==1
 page.get_by_role('checkbox',name=names[2],exact=True).check()
 click(page,'See more researched options')
 fourth=page.locator('[data-compare-route]').nth(3)
 assert fourth.is_disabled()
 page.get_by_role('checkbox',name=names[1],exact=True).uncheck()
 assert fourth.is_enabled()
 fourth_name=fourth.get_attribute('aria-label');fourth.check()
 page.reload()
 assert page.get_by_role('checkbox',name=fourth_name,exact=True).is_checked()
 assert page.locator('.route-comparison tbody tr').count()==3
 # Updating preferences collapses expanded results, but compared cards stay reachable.
 page.get_by_text('Trip preferences',exact=True).click();click(page,'Update preferences')
 assert page.get_by_role('checkbox',name=fourth_name,exact=True).is_visible()
 for link in page.locator('.route-comparison tbody a').all():
  assert page.locator(link.get_attribute('href')).count()==1
 assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
 region=page.get_by_role('region',name='Selected route facts',exact=True)
 region.focus();assert region.evaluate('(node)=>document.activeElement===node')
 assert region.evaluate('(node)=>node.scrollWidth>node.clientWidth')
 # Filters change the comparison to matching routes only; no hidden unmatched choice leaks in.
 page.get_by_text('Trip preferences',exact=True).click()
 page.get_by_label('Region',exact=True).select_option('Quebec');click(page,'Update preferences')
 assert page.locator('.route-comparison').count()==0
 assert page.locator('.route-option').count()==0
print('PASS: selected comparison, three-route limit, reload, filtered choices, reachable cards and mobile keyboard scrolling')
