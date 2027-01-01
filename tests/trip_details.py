import json
from browser_support import notebook,click,section,fill_experience
with notebook(reduced_motion='no-preference') as page:
    click(page,'Start planning →')
    page.get_by_label('Group size',exact=True).fill('4');page.get_by_label('Days on trip',exact=True).fill('3')
    page.get_by_label('Starting town or city (optional)',exact=True).fill('Toronto')
    page.get_by_label('Choose a date',exact=True).check()
    page.get_by_label('Departure date',exact=True).fill('2027-07-15')
    page.evaluate('''() => {window.testAnimationDurations=[];const animate=Element.prototype.animate;Element.prototype.animate=function(frames,options){window.testAnimationDurations.push(options.duration);return animate.call(this,frames,options);};}''')
    section(page,'Journal');section(page,'Trip')
    animations=page.evaluate('window.testAnimationDurations')
    assert 220 in animations
    fill_experience(page);click(page,'Add to journal');section(page,'Journal')
    assert page.get_by_text('3 days · 2027-07-15',exact=True).is_visible()
    click(page,'Send journal')
    first=page.locator('.route-option').first
    route_name=first.get_by_role('heading',level=2).inner_text()
    first.get_by_text('Add or update planning estimates',exact=True).click()
    form=first.locator('[data-estimate-route]')
    form.locator('[name="roadKm"]').fill('100');form.locator('[name="costPerPerson"]').fill('250.50')
    form.get_by_role('button',name='Save estimates for this trip').click()
    page.get_by_text('Driving distance and cost',exact=True).click()
    page.get_by_label('Maximum road distance (km)',exact=True).fill('150')
    page.get_by_label('Maximum cost per person (CAD)',exact=True).fill('300')
    page.get_by_label('Keep trips that don’t have estimates yet',exact=True).uncheck();click(page,'Apply estimate filters')
    assert page.locator('.route-option').count()==1
    assert page.get_by_role('heading',name=route_name,exact=True).is_visible()
    page.get_by_text('Driving distance and cost',exact=True).click()
    page.get_by_label('Maximum cost per person (CAD)',exact=True).fill('200');click(page,'Apply estimate filters')
    assert page.locator('.route-option').count()==0
    page.get_by_text('Driving distance and cost',exact=True).click();click(page,'Reset estimate filters')
    assert page.locator('.route-option').count()==2
    section(page,'Trip')
    page.get_by_label('TBD — I haven’t picked a date',exact=True).check()
    assert page.get_by_label('Departure date',exact=True).is_disabled()
    assert page.get_by_label('Departure date',exact=True).input_value()==''
    click(page,'Close notebook');page.reload();page.locator('#begin-planning').click();section(page,'Trip')
    assert page.get_by_label('TBD — I haven’t picked a date',exact=True).is_checked()
    section(page,'Journal');click(page,'Journal entries');assert page.get_by_text('3 days · Departure date TBD',exact=True).is_visible()
    click(page,'Send journal')
    first=page.locator('.route-option').first
    assert first.get_by_text('Not estimated',exact=True).count()==1
    with page.expect_download() as dl:click(page,'Download backup')
    saved=json.load(open(dl.value.path()));assert saved['trip']['dateTbd'] is True;assert saved['trip']['date']==''
    assert 'season' not in saved['trip'] and 'flexibility' not in saved['trip']
    section(page,'Trip')
    page.get_by_label('Group size',exact=True).fill('')
    section(page,'Journal');assert not page.get_by_role('button',name='Send journal',exact=True).is_enabled()
    section(page,'Trip');page.get_by_label('Group size',exact=True).fill('4')
    page.emulate_media(reduced_motion='reduce');section(page,'Gear')
    assert page.locator('#content').evaluate('(el)=>el.getAnimations().length')==0
    page.evaluate('''()=>{const key='boreal-bound-trip-v1',s=JSON.parse(localStorage.getItem(key));s.trip.size=true;s.trip.days=[2];localStorage.setItem(key,JSON.stringify(s));}''');page.reload()
    section(page,'Journal');assert not page.get_by_role('button',name='Send journal',exact=True).is_enabled()
    section(page,'Trip')
    page.get_by_label('Group size',exact=True).fill('4');page.get_by_label('Days on trip',exact=True).fill('2')
    click(page,'Add to journal');section(page,'Journal')
    assert page.get_by_role('button',name='Send journal',exact=True).is_enabled()
print('PASS: tangible required experience, date and explicit TBD, animated navigation, post-result estimate filters, unknown values, stale quotes and reduced motion')
