"""Run against npm start. Requires Playwright and an installed Chromium."""
from playwright.sync_api import sync_playwright
import json
with sync_playwright() as p:
    b=p.chromium.launch(headless=True,executable_path='/usr/bin/chromium',args=['--no-sandbox'])
    page=b.new_page(viewport={'width':1440,'height':1000})
    errors=[]
    page.on('pageerror',lambda e:errors.append(str(e)))
    page.goto('http://localhost:3000')
    def click(name):
        areas={'Trip room':'trip','Equipment shed':'gear','Camp kitchen':'food','Camp office':'office','Canoe dock':'dock'}
        if name in areas:
            if not page.locator('dialog').is_visible():page.get_by_role('button',name='My trip',exact=True).click()
            page.locator('.workspace-nav [data-area="'+areas[name]+'"]').click()
        else:page.get_by_role('button',name=name,exact=True).click()
    def close():click('Back to camp')
    click('Trip room')
    page.get_by_label('Trip name',exact=True).fill('July trip')
    page.get_by_label('Group size',exact=True).fill('0')
    click('Continue')
    assert page.get_by_role('heading',name='Your group',exact=True).is_visible()
    page.get_by_label('Group size',exact=True).fill('6')
    click('Continue')
    page.get_by_label('Canoe trip experience').select_option('Some trips behind us')
    click('Continue')
    page.get_by_label('Days on the water').fill('4')
    page.get_by_label('Season',exact=True).select_option('Summer')
    click('Continue')
    page.get_by_label('Starting city').fill('Toronto')
    page.get_by_label('Budget per person in CAD').fill('300')
    click('Continue')
    page.get_by_label('Camping style').select_option('One basecamp')
    page.get_by_label('Anything else?').fill('<script>alert(1)</script>')
    click('Find trip ideas')
    assert page.locator('.route-option').count()==3
    assert page.locator('.route-option').first.get_by_role('heading',name='Joeperry and Pearson Lakes').is_visible()
    page.locator('.route-option').first.get_by_role('button',name='Plan here').click()
    assert page.get_by_role('heading',name='Get your gear together.').is_visible()
    click('Continue to meals →')
    assert page.get_by_text('24 person-days',exact=False).is_visible()
    page.get_by_label('Breakfasts').fill('Oatmeal')
    click('Continue to costs →')
    assert page.get_by_text('Group budget target: $1,800.00').is_visible()
    page.get_by_label('Transport',exact=True).fill('150')
    click('Review your trip →');close();page.reload();click('My trip')
    assert page.get_by_text('<script>alert(1)</script>',exact=True).is_visible()
    assert page.get_by_text('Oatmeal',exact=False).is_visible()
    with page.expect_download() as dl:click('Export trip')
    data=json.load(open(dl.value.path()))
    assert data['trip']['routeId']=='bon-echo-joeperry'
    assert data['trip']['experience']=='Some trips behind us'
    assert data['office']['transport']=='150'
    close();click('Trip room');click('Adjust my answers');click('Continue');click('Continue');click('Continue')
    page.get_by_label('Preferred region').select_option('Quebec')
    click('Continue');click('Find trip ideas')
    assert page.locator('.route-option').count()==0
    assert page.get_by_text('No researched matches yet',exact=False).is_visible()
    close();page.set_viewport_size({'width':390,'height':844});click('Trip room');click('Adjust my answers')
    assert page.locator('body').evaluate('(el)=>el.scrollWidth<=window.innerWidth')
    page.screenshot(path='/tmp/boreal-questionnaire-mobile.png')
    assert not errors,errors
    # Malformed browser storage must not prevent opening the planner.
    close();page.evaluate("localStorage.setItem('boreal-bound-trip-v1',JSON.stringify({trip:null,gear:{}}))")
    page.reload();click('Trip room')
    assert page.get_by_role('heading',name='Your group').is_visible()
    print('PASS: five-stage questionnaire, validation, route selection, shared trip context, saved data, export, empty matches, escaping, mobile and malformed storage')
    b.close()
