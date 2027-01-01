import json
from browser_support import notebook,click,section
with notebook() as page:
    old={'trip':{'name':'Existing plan','destination':'French River','size':'4','days':'5'},'gear':[0,2],'food':{'breakfasts':'Oats'},'office':{'transport':'225'},'ui':{'started':True,'destinationChosen':True,'currentArea':'office'}}
    page.evaluate('(value)=>localStorage.setItem("boreal-bound-trip-v1",JSON.stringify(value))',old);page.reload()
    section(page,'Costs')
    assert page.get_by_label('Transport',exact=True).input_value()=='225'
    section(page,'Journal')
    assert not page.get_by_role('button',name='Send journal',exact=True).is_enabled()
    assert page.locator('.journal-entries p').filter(has_text='Oats').is_visible()
    with page.expect_download() as dl:click(page,'Download backup')
    saved=json.load(open(dl.value.path()));assert saved['gear']==[0,2];assert saved['food']['breakfasts']=='Oats';assert saved['trip']['name']=='Existing plan'
    for width in [320,390,768,1440]:
        page.set_viewport_size({'width':width,'height':950})
        for name in ['Gear','Meals','Journal']:
            section(page,name)
            assert page.locator('body').evaluate('(el)=>el.scrollWidth<=window.innerWidth'),(width,name)
        assert page.get_by_role('button',name='Trip',exact=True).bounding_box()['height']>=44
    click(page,'Close notebook')
    assert page.get_by_role('button',name='Continue planning →').is_visible()
print('PASS: older saved journals, old notes, export compatibility, mobile and desktop sections, and touch targets')
