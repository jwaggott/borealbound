from browser_support import notebook,click,section,complete_trip
with notebook() as page:
    complete_trip(page,people=5,days=2);section(page,'Gear')
    assert page.get_by_label('PFDs or lifejackets quantity needed').input_value()=='5'
    assert page.get_by_label('Bailers or manual pumps quantity needed').input_value()=='3'
    page.get_by_text('Group setup · 5 people',exact=True).click()
    page.get_by_label('Number of canoes',exact=True).fill('2');page.get_by_label('Number of canoes',exact=True).press('Tab')
    assert page.get_by_label('Bailers or manual pumps quantity needed').input_value()=='2'
    page.get_by_label('PFDs or lifejackets quantity packed').fill('5')
    assert page.locator('#packing-progress').inner_text().startswith('1 of')
    page.get_by_label('Spare paddles arrangement',exact=True).select_option('Not needed')
    assert page.get_by_label('Spare paddles quantity needed',exact=True).input_value()=='0'
    page.get_by_label('Spare paddles arrangement',exact=True).select_option('Already own')
    assert page.get_by_label('Spare paddles quantity needed',exact=True).input_value()=='2'
    click(page,'Continue to meals →')
    assert page.locator('.meal-day').count()==2
    page.get_by_label('Day 1 breakfast people eating',exact=True).fill('2');page.get_by_label('Day 1 breakfast people eating',exact=True).press('Tab')
    click(page,'Grocery list')
    oats=page.locator('.grocery-row').filter(has_text='Rolled oats')
    assert oats.get_by_text('160 g',exact=True).is_visible()
    oats.get_by_role('checkbox').check()
    page.locator('.meal-notes summary').click();page.locator('#food-notes [name="dietary_needs"]').fill('Label notes '+('x'*1500))
    with page.expect_download() as download:click(page,'Download grocery list')
    html=open(download.value.path()).read();assert '160 g' in html and 'Boreal Bound · Grocery list' in html
    other=page.context.browser.new_page(viewport={'width':320,'height':900});other.set_content(html)
    assert other.locator('script,img,iframe,link').count()==0
    assert other.evaluate('document.documentElement.scrollWidth<=innerWidth');other.close()
    click(page,'Daily menu')
    page.get_by_label('Day 1 breakfast people eating',exact=True).fill('3');page.get_by_label('Day 1 breakfast people eating',exact=True).press('Tab')
    click(page,'Grocery list')
    oats=page.locator('.grocery-row').filter(has_text='Rolled oats')
    assert oats.get_by_text('240 g',exact=True).is_visible()
    assert not oats.get_by_role('checkbox').is_checked()
    click(page,'Daily menu')
    portions=page.get_by_label('Day 1 breakfast people eating',exact=True)
    portions.fill('');portions.press('Tab')
    assert page.get_by_label('Day 1 breakfast people eating',exact=True).input_value()=='5'
    page.evaluate('''()=>{const key='boreal-bound-trip-v1',s=JSON.parse(localStorage.getItem(key));s.mealPlan.servings['0-breakfast']=true;s.mealPlan.packed.oats='Infinity';localStorage.setItem(key,JSON.stringify(s));}''');page.reload()
    assert page.get_by_label('Day 1 breakfast people eating',exact=True).input_value()=='5'
    click(page,'Grocery list')
    oats=page.locator('.grocery-row').filter(has_text='Rolled oats')
    assert oats.get_by_text('400 g',exact=True).is_visible()
    assert not oats.get_by_role('checkbox').is_checked()
    click(page,'Food preferences')
    page.get_by_label('Menu preference',exact=True).select_option('vegan')
    page.get_by_label('Gluten-containing grains',exact=True).check();page.get_by_label('Milk',exact=True).check()
    page.get_by_label('Use only no-cook meals',exact=True).check();click(page,'Apply food preferences')
    assert page.get_by_label('Day 1 Breakfast',exact=True).input_value()=='seed-breakfast'
    assert page.get_by_label('Day 1 Dinner',exact=True).input_value()=='cold-dinner'
    page.get_by_label('Day 1 Dinner',exact=True).select_option('none')
    assert page.locator('.meal-day').first.get_by_text('This meal is excluded from your grocery list.').is_visible()
    page.reload()
    assert page.get_by_label('Day 1 Dinner',exact=True).input_value()=='none'
    click(page,'Grocery list')
    assert page.get_by_text('Milk powder',exact=True).count()==0
    assert page.get_by_text('Rolled oats',exact=True).count()==0
print('PASS: editable gear assumptions, packing counts, generated meals, scaled groceries, stale packed amounts, exclusions, no-cook choices and saved meal edits')
