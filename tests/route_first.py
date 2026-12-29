from browser_support import artifact_path
from browser_support import notebook,click,section,complete_trip
with notebook(width=390,height=844) as page:
    complete_trip(page,people=4,days=3)
    assert page.locator('.journal-entries').is_visible()
    assert page.locator('.gear-section').count()==0
    assert not page.evaluate('JSON.parse(localStorage.getItem("boreal-bound-trip-v1")).ui.gearVisited')
    assert page.get_by_role('button',name='Send journal',exact=True).is_visible()
    click(page,'Send journal')
    assert page.locator('.route-option').count()==2
    assert page.locator('.route-fit').count()==2
    assert page.locator('.destination-research article').count()==3
    assert page.locator('.route-option .eyebrow').all_text_contents()==['Published route outline · Ontario']*2
    section(page,'Trip');page.get_by_label('Days on trip',exact=True).fill('2')
    section(page,'Journal')
    assert page.get_by_text('Your journal has changed since it was last sent.',exact=False).is_visible()
    assert page.locator('[data-select-route]:disabled').count()==2
    click(page,'Send journal');click(page,'See more researched options')
    assert page.locator('.route-option').count()==6
    for width in [320,390,768,1440]:
        page.set_viewport_size({'width':width,'height':950})
        assert page.locator('body').evaluate('(el)=>el.scrollWidth<=window.innerWidth'),width
    page.set_viewport_size({'width':1440,'height':1000})
    page.screenshot(path=artifact_path('boreal-route-options.png'),full_page=True)
    page.locator('.route-option').first.get_by_role('button',name='Use this trip',exact=True).click()
    assert page.get_by_role('heading',name='Before booking',exact=True).is_visible()
    assert page.get_by_role('link',name='Check campsites and book with the municipality',exact=False).is_visible()
    section(page,'Gear');assert page.locator('.gear-section').count()==6
    section(page,'Journal');page.reload();assert page.locator('.selected-trip').is_visible()
print('PASS: direct journal search, specific routes, experience checks, stale-selection block, booking next steps, optional packing, reload and responsive results')
