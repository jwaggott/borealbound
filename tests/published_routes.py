from browser_support import notebook,click,section,complete_trip
with notebook() as page:
    complete_trip(page,days=2);section(page,'Journal');click(page,'Send journal')
    assert page.locator('.route-option').count()==3
    page.get_by_text('Trip preferences',exact=True).click()
    page.get_by_label('Region',exact=True).select_option('Ontario');click(page,'Update preferences')
    click(page,'See more researched options');assert page.locator('.route-option').count()==6
    assert page.get_by_role('heading',name='St. Nora to Sherborne Lake').is_visible()
    assert page.locator('.route-facts').count()==3
    page.get_by_text('Trip preferences',exact=True).click()
    page.get_by_label('Longest carry to plan for in metres (optional)',exact=True).fill('350');click(page,'Update preferences')
    assert page.locator('.route-option').count()==1
    assert page.get_by_role('heading',name='Herb, Ernest, Gun and Raven Lakes').is_visible()
    page.get_by_text('Trip preferences',exact=True).click()
    page.get_by_label('Region',exact=True).select_option('Atlantic Canada')
    page.get_by_label('Longest carry to plan for in metres (optional)',exact=True).fill('0');click(page,'Update preferences')
    assert page.locator('.route-option').count()==1
    assert page.get_by_role('heading',name='Kejimkujik Lake shoreline').is_visible()
    assert page.get_by_text('Depends on itinerary',exact=True).is_visible()
    page.set_viewport_size({'width':390,'height':844});assert page.locator('body').evaluate('(el)=>el.scrollWidth<=window.innerWidth')
print('PASS: preferences after suggestions, published facts, expandable results, carry filtering and mobile')
