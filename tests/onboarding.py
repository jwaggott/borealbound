from browser_support import notebook,click,section,complete_trip,fill_experience
with notebook() as page:
    assert page.get_by_role('heading',name='Plan a canoe trip.').is_visible()
    click(page,'Start planning →')
    assert page.locator('footer,.places,.camp,dialog,[name="destination"],[name="season"],[name="flexibility"],[name="maxDrive"],[name="group"]').count()==0
    section(page,'Journal');assert not page.get_by_role('button',name='Send journal',exact=True).is_enabled()
    section(page,'Trip');click(page,'Add to journal')
    assert page.get_by_role('heading',name='Trip details',exact=True).is_visible()
    page.get_by_label('Trip name (optional)',exact=True).fill('Weekend paddle')
    page.get_by_label('Group size',exact=True).fill('0')
    page.get_by_label('Days on trip',exact=True).fill('3')
    page.get_by_label('TBD — I haven’t picked a date',exact=True).check();click(page,'Add to journal')
    assert page.get_by_role('heading',name='Trip details',exact=True).is_visible()
    page.get_by_label('Group size',exact=True).fill('4');click(page,'Add to journal')
    click(page,'Add to journal');assert page.get_by_role('heading',name='Trip details',exact=True).is_visible()
    assert page.locator('#questions .field-help').count()==0
    assert page.get_by_text('Previous answer:',exact=False).count()==0
    page.get_by_label('Longest canoe trip completed',exact=True).select_option('days-2-3')
    click(page,'Close notebook');page.reload();click(page,'Continue planning →')
    assert page.get_by_role('heading',name='Trip details',exact=True).is_visible()
    assert page.get_by_label('Longest canoe trip completed',exact=True).input_value()=='days-2-3'
    fill_experience(page);click(page,'Add to journal');assert page.get_by_role('button',name='Send journal',exact=True).is_visible()
    assert page.locator('.gear-section').count()==0
with notebook(width=390,height=844) as page:
    complete_trip(page);section(page,'Gear');click(page,'Continue to meals →')
    assert page.locator('.meal-day').count()==3
    assert page.locator('body').evaluate('(el)=>el.scrollWidth<=window.innerWidth')
print('PASS: mandatory entries, no blank submissions, concrete experience, partial-answer persistence, single-section flow and mobile')
