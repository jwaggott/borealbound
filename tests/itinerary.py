import json
from browser_support import notebook,click,section,complete_trip
with notebook(width=390,height=844) as page:
    complete_trip(page,people=4,days=3);click(page,'Send journal')
    page.locator('.route-option').first.get_by_role('button',name='Use this trip',exact=True).click()
    assert page.locator('.itinerary-day').count()==3
    assert page.get_by_label('Night 3 campsite',exact=True).count()==0
    page.get_by_label('Day 1 start',exact=True).fill('Our launch')
    page.get_by_label('Night 1 campsite',exact=True).fill('Site 12')
    page.get_by_label('Night 1 booking status',exact=True).select_option('booked')
    assert page.locator('#itinerary-progress').inner_text()=='0 of 3 days with start and finish · 1 of 2 overnight sites entered · 1 marked booked'
    page.get_by_label('Day 1 finish',exact=True).fill('Site 12')
    assert page.locator('#itinerary-progress').inner_text().startswith('1 of 3 days with start and finish')
    page.get_by_label('Day 1 paddling distance',exact=True).fill('7.5')
    assert page.locator('#itinerary-distance').inner_text().startswith('7.5 km entered across 1 of 3 days')
    page.get_by_label('Day 1 travel notes',exact=True).fill('<img src=x onerror=alert(1)>\nRest at the portage')
    page.reload()
    assert page.get_by_label('Day 1 start',exact=True).input_value()=='Our launch'
    assert page.get_by_label('Night 1 booking status',exact=True).input_value()=='booked'
    page.get_by_label('Night 1 campsite',exact=True).fill('Site 18')
    assert page.get_by_label('Night 1 booking status',exact=True).input_value()=='unconfirmed'
    assert 'Check day-to-day connections · 1' in page.locator('#itinerary-connections').inner_text()
    page.get_by_label('Night 1 booking status',exact=True).select_option('booked')
    section(page,'Trip');page.get_by_label('Choose a date',exact=True).check();page.get_by_label('Departure date',exact=True).fill('2027-07-15')
    section(page,'Journal')
    assert page.get_by_label('Night 1 booking status',exact=True).input_value()=='unconfirmed'
    assert page.get_by_text('Day 1 · 2027-07-15',exact=True).is_visible()
    section(page,'Costs')
    assert page.locator('#apply-route-cost').is_disabled()
    page.get_by_label('Transport',exact=True).fill('125')
    assert 'Entered subtotal' in page.locator('#cost-summary').inner_text()
    assert page.locator('#cost-summary strong').first.inner_text()=='$125.00'
    for label,value in [('Permits and campsites','50'),('Rentals','0'),('Food','100'),('Other','0')]:page.get_by_label(label,exact=True).fill(value)
    assert 'Estimated group total' in page.locator('#cost-summary').inner_text()
    assert page.locator('#cost-summary strong').first.inner_text()=='$275.00'
    assert 'Per person' in page.locator('#cost-summary').inner_text()
    assert page.locator('#cost-summary strong').nth(1).inner_text()=='$68.75'
    click(page,'Use estimate for selected trip');click(page,'Review journal →')
    with page.expect_download() as dl:click(page,'Download backup')
    saved=json.load(open(dl.value.path()))
    assert saved['version']==3
    assert len(saved['generatedPlan']['review']['itinerary'])==1
    assert saved['generatedPlan']['review']['itinerary'][0].startswith('Day 1 finishes')
    assert saved['generatedPlan']['itinerary'][0]['start']=='Our launch'
    assert saved['generatedPlan']['itinerary'][0]['distanceKm']==7.5
    assert saved['generatedPlan']['itinerary'][0]['date']=='2027-07-15'
    assert saved['generatedPlan']['itinerary'][0]['booking']=='unconfirmed'
    assert saved['generatedPlan']['itinerary'][2]['campsite'] is None
    assert saved['generatedPlan']['costs']['perPerson']==68.75
    assert saved['generatedPlan']['selectedRoute']['sources']
    for width in [320,390,768,1440]:
        page.set_viewport_size({'width':width,'height':950})
        assert page.locator('body').evaluate('(el)=>el.scrollWidth<=window.innerWidth'),width
    click(page,'Send journal')
    page.locator('.route-option').nth(1).get_by_role('button',name='Use this trip',exact=True).click()
    assert page.get_by_label('Day 1 start',exact=True).input_value()==''
    section(page,'Costs');assert page.get_by_text('These amounts came from a different selected route.',exact=False).is_visible()
print('PASS: dated daily plans, night count, safe saved notes, booking reconfirmation, cost totals, complete-estimate gating, route-specific notes, exports and responsive layouts')
