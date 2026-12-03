from browser_support import notebook,click,complete_trip
with notebook() as page:
    assert page.get_by_role('heading',name='Plan a canoe trip.').is_visible()
    assert page.locator('footer,.places,.camp,dialog,.how-it-works').count()==0
    click(page,'Start planning →')
    assert page.locator('[name="destination"],#use-destination').count()==0
    page.get_by_label('Trip name',exact=True).fill('Weekend paddle')
    page.get_by_label('Group size',exact=True).fill('0');click(page,'Continue')
    assert page.get_by_role('heading',name='Your group',exact=True).is_visible()
    page.get_by_label('Group size',exact=True).fill('4');click(page,'Continue')
    assert page.locator('#content h1').evaluate('(el)=>el===document.activeElement')
    click(page,'Close notebook');page.reload();click(page,'Continue planning →')
    assert page.get_by_role('heading',name='Experience',exact=True).is_visible()
    click(page,'Continue');click(page,'Continue');click(page,'Continue');click(page,'Add to journal')
    assert page.locator('.gear-section').count()==6
    assert page.locator('.route-option').count()==0
    assert page.get_by_role('button',name='Continue to meals →').is_visible()
with notebook(width=390,height=844) as page:
    complete_trip(page)
    assert page.locator('body').evaluate('(el)=>el.scrollWidth<=window.innerWidth')
    click(page,'Continue to meals →')
    assert page.locator('.meal-day').count()==3
    assert page.locator('.meal-card').first.get_by_role('combobox').input_value()=='oats'
    page.screenshot(path='/tmp/boreal-guided-meals-mobile.png',full_page=True)
print('PASS: purposeful landing, validation, resume, journal-first flow, category guidance and mobile menu')
