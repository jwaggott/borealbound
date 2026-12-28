import json
from browser_support import notebook,click,section,complete_trip
with notebook(width=390,height=844) as page:
    complete_trip(page,people=4,days=2);click(page,'Send journal')
    page.locator('.route-option').filter(has=page.get_by_role('heading',name='Herb, Ernest, Gun and Raven Lakes',exact=True)).get_by_role('button',name='Use this trip',exact=True).click()
    assert page.locator('.selected-route-review').count()==0
    page.get_by_label('Day 1 travel notes',exact=True).fill('Keep our landing notes')
    section(page,'Costs')
    for name,value in [('Transport','100'),('Permits and campsites','50'),('Rentals','0'),('Food','50'),('Other','0')]:page.get_by_label(name,exact=True).fill(value)
    page.get_by_label('Transport',exact=True).fill('-1')
    assert page.locator('#apply-route-cost').is_disabled()
    page.get_by_label('Transport',exact=True).fill('100')
    click(page,'Use estimate for selected trip')
    section(page,'Trip');page.get_by_label('Group size',exact=True).fill('6');page.get_by_label('Days on trip',exact=True).fill('3')
    section(page,'Journal')
    assert page.locator('.selected-route-review').get_by_text('Your 3-day plan is outside',exact=False).is_visible()
    assert page.get_by_label('Day 1 travel notes',exact=True).input_value()=='Keep our landing notes'
    section(page,'Costs')
    assert page.get_by_text('Review costs after changes to your group size, trip length.',exact=True).is_visible()
    assert page.locator('#apply-route-cost').is_disabled()
    assert page.get_by_label('Transport',exact=True).input_value()=='100'
    page.get_by_label('I reviewed these amounts for the updated trip',exact=True).check();click(page,'Use estimate for selected trip')
    assert page.locator('#cost-review').count()==0
    click(page,'Review journal →')
    with page.expect_download() as dl:click(page,'Export journal')
    saved=json.load(open(dl.value.path()));assert saved['generatedPlan']['review']['route'];assert not saved['generatedPlan']['review']['costs']
    assert saved['office']['estimateContext']['people']==6
    with page.expect_download() as dl:click(page,'Download readable journal')
    report=open(dl.value.path()).read();assert 'Review selected route' in report;assert 'Keep our landing notes' in report
    click(page,'Send journal');page.locator('.route-option').first.get_by_role('button',name='Use this trip',exact=True).click()
    assert page.locator('.selected-route-review').count()==0
    click(page,'Trip suggestions');page.get_by_text('Trip preferences',exact=True).click();page.get_by_label('Portage preference',exact=True).select_option('Avoid portages');click(page,'Update preferences');click(page,'Trip plan')
    assert page.locator('.selected-route-review').get_by_text('current region, water or portage preferences',exact=False).is_visible()
    page.evaluate('''()=>{const state=JSON.parse(localStorage.getItem('boreal-bound-trip-v1'));state.trip.routeId='removed-route';state.ui.journalView='plan';localStorage.setItem('boreal-bound-trip-v1',JSON.stringify(state));}''')
    page.reload();assert page.get_by_role('heading',name='Update saved route',exact=True).is_visible();assert page.locator('.journal-entries').is_visible()
    for width in [320,390,768,1440]:
        page.set_viewport_size({'width':width,'height':950});assert page.locator('body').evaluate('(e)=>e.scrollWidth<=innerWidth'),width
print('PASS: stale route and cost review, explicit acknowledgement, preserved notes and amounts, matching HTML/JSON warnings, preference changes, removed-route recovery and responsive layout')
