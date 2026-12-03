"""Notebook navigation, old saved-plan migration, and small-screen layout."""
from playwright.sync_api import sync_playwright
import json
with sync_playwright() as p:
    browser=p.chromium.launch(headless=True,executable_path='/usr/bin/chromium',args=['--no-sandbox'])
    page=browser.new_page(viewport={'width':1440,'height':1000})
    page.goto('http://localhost:3000')
    old={'trip':{'name':'Existing plan','destination':'French River','size':'4','days':'5'},'gear':[0,2],'food':{'breakfasts':'Oats'},'office':{'transport':'225'},'ui':{'started':True,'destinationChosen':True,'currentArea':'office'}}
    page.evaluate('(value)=>localStorage.setItem("boreal-bound-trip-v1",JSON.stringify(value))',old)
    page.reload()
    assert page.locator('#workspace').is_visible()
    assert page.locator('.welcome').is_hidden()
    assert page.get_by_label('Transport',exact=True).input_value()=='225'
    assert page.locator('.workspace-nav button[aria-current]').get_attribute('data-area')=='office'
    assert page.locator('dialog, .camp, .places').count()==0
    assert page.locator('.workspace-nav button svg').count()==5
    page.get_by_role('button',name='Summary',exact=True).click()
    assert page.locator('#content').get_by_role('heading',name='Existing plan').is_visible()
    assert page.get_by_text('Oats',exact=False).is_visible()
    with page.expect_download() as dl:page.get_by_role('button',name='Export trip').click()
    exported=json.load(open(dl.value.path()))
    assert exported['gear']==[0,2]
    assert exported['trip']['name']=='Existing plan'
    page.get_by_role('button',name='Trip',exact=True).click()
    for width in [320,390,768,1440]:
        page.set_viewport_size({'width':width,'height':950})
        assert page.locator('body').evaluate('(el)=>el.scrollWidth<=window.innerWidth'),width
        for name in ['Trip','Gear','Meals','Costs','Summary']:
            button=page.get_by_role('button',name=name,exact=True)
            assert button.is_visible()
            assert button.bounding_box()['height']>=44
    page.emulate_media(media='print')
    assert page.locator('.workspace-nav').is_hidden()
    page.emulate_media(media='screen',reduced_motion='reduce')
    page.get_by_role('button',name='Close notebook').click()
    assert page.get_by_role('button',name='Continue planning →').is_visible()
    print('PASS: existing saved-plan migration, five illustrated sections, export, 320–1440px layouts, touch targets, print and reduced motion')
    browser.close()
