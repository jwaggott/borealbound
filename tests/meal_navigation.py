"""Meal days are directly selectable and do not lose portions or choices on navigation."""
from browser_support import notebook,complete_trip,section,click
with notebook() as page:
 complete_trip(page);section(page,'Meals')
 assert page.locator('.meal-day:visible').count()==1
 page.locator('[data-meal-day="1"]').click()
 assert page.get_by_role('heading',name='Day 2',exact=True).is_visible()
 portions=page.get_by_label('Day 2 breakfast people eating',exact=True)
 portions.fill('2');portions.press('Tab')
 page.get_by_label('Day 2 Dinner',exact=True).select_option('none')
 page.locator('[data-meal-day="0"]').click()
 assert page.get_by_label('Day 1 breakfast people eating',exact=True).input_value()=='4'
 page.locator('[data-meal-day="1"]').click()
 assert page.get_by_label('Day 2 breakfast people eating',exact=True).input_value()=='2'
 assert page.get_by_label('Day 2 Dinner',exact=True).input_value()=='none'
 click(page,'Grocery list');page.reload();section(page,'Meals')
 assert page.get_by_role('button',name='Grocery list',exact=True).get_attribute('aria-current')=='page'
 click(page,'Daily menu')
 assert page.get_by_label('Day 2 breakfast people eating',exact=True).is_visible()
 assert page.get_by_label('Day 2 Dinner',exact=True).input_value()=='none'
 click(page,'Food preferences');click(page,'Apply food preferences');page.reload();section(page,'Meals')
 assert page.get_by_role('button',name='Daily menu',exact=True).get_attribute('aria-current')=='page'
 for width in [320,390,768,1440]:
  page.set_viewport_size({'width':width,'height':900});assert page.evaluate('document.documentElement.scrollWidth<=innerWidth'),width
 section(page,'Trip');page.get_by_label('Days on trip',exact=True).fill('1');click(page,'Add to journal');section(page,'Meals')
 assert page.locator('[data-meal-day]').count()==1
 assert page.get_by_role('heading',name='Day 1',exact=True).is_visible()
 assert page.get_by_label('Day 1 breakfast people eating',exact=True).input_value()=='4'
print('PASS: direct meal-day navigation, per-day portions and exclusions, saved view, shortened-trip recovery and responsive layout')
