from browser_support import notebook,section,complete_trip,click
with notebook(width=390,height=844) as page:
 complete_trip(page,days=2);section(page,'Gear')
 gear=page.locator('[data-plan-review="gear"]');assert not gear.is_checked();gear.check()
 page.get_by_label('PFDs or lifejackets quantity packed',exact=True).fill('4');assert gear.is_checked()
 page.get_by_label('PFDs or lifejackets arrangement',exact=True).select_option('Rent');assert not gear.is_checked();gear.check()
 page.get_by_text('Group setup · 4 people',exact=True).click();page.get_by_label('Number of canoes',exact=True).fill('3');page.get_by_label('Number of canoes',exact=True).press('Tab')
 # Boat setup is represented through the effective equipment quantities.
 assert not page.locator('[data-plan-review="gear"]').is_checked()
 click(page,'Continue to meals →');food=page.locator('[data-plan-review="food"]');food.check()
 page.get_by_label('Day 1 breakfast people eating',exact=True).fill('2');page.get_by_label('Day 1 breakfast people eating',exact=True).press('Tab')
 assert not page.locator('[data-plan-review="food"]').is_checked();page.locator('[data-plan-review="food"]').check()
 click(page,'Grocery list');page.locator('[data-grocery]').first.check();assert page.locator('[data-plan-review="food"]').is_checked()
 section(page,'Trip');page.get_by_label('Group size',exact=True).fill('6')
 section(page,'Meals');assert not page.locator('[data-plan-review="food"]').is_checked()
 section(page,'Gear');assert not page.locator('[data-plan-review="gear"]').is_checked()
 page.reload();assert not page.locator('[data-plan-review="gear"]').is_checked()
 assert page.get_by_label('PFDs or lifejackets quantity packed',exact=True).input_value()=='4'
 assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
print('PASS: explicit reviews, live invalidation, packing preservation, meal changes, group changes and reload')
