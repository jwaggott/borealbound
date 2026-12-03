from browser_support import notebook,click,section,complete_trip
with notebook() as page:
    complete_trip(page,days=2)
    section(page,'Journal');click(page,'Send journal')
    assert page.locator('.route-option').count()==3
    click(page,'See more researched options')
    assert page.locator('.route-option').count()==6
    assert page.get_by_role('heading',name='St. Nora to Sherborne Lake').is_visible()
    assert page.locator('.route-facts').count()==3
    click(page,'Journal entries');click(page,'Edit trip')
    page.get_by_label('Longest carry to plan for in metres (optional)',exact=True).fill('350')
    click(page,'Add to journal');section(page,'Journal');click(page,'Send journal')
    assert page.locator('.route-option').count()==1
    assert page.get_by_role('heading',name='Herb, Ernest, Gun and Raven Lakes').is_visible()
    click(page,'Journal entries');click(page,'Edit trip')
    page.get_by_role('button',name='4. Travel and budget',exact=True).click()
    page.get_by_label('Preferred region',exact=True).select_option('Atlantic Canada');click(page,'Continue')
    page.get_by_label('Longest carry to plan for in metres (optional)',exact=True).fill('0')
    click(page,'Add to journal');section(page,'Journal');click(page,'Send journal')
    assert page.locator('.route-option').count()==1
    assert page.get_by_role('heading',name='Kejimkujik Lake shoreline').is_visible()
    assert page.get_by_text('Depends on itinerary',exact=True).is_visible()
    page.set_viewport_size({'width':390,'height':844})
    assert page.locator('body').evaluate('(el)=>el.scrollWidth<=window.innerWidth')
    page.screenshot(path='/tmp/boreal-specific-route-mobile.png',full_page=True)
print('PASS: three-first shortlist, expandable results, source-backed facts, 350 m carry filter, Atlantic no-portage option and mobile facts')
