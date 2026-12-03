"""Fresh visitor, returning visitor, and uninterrupted preparation flow."""
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    browser=p.chromium.launch(headless=True,executable_path='/usr/bin/chromium',args=['--no-sandbox'])
    page=browser.new_page(viewport={'width':1440,'height':1100})
    errors=[]
    page.on('pageerror',lambda e:errors.append(str(e)))
    page.goto('http://localhost:3000')
    def click(name):
        areas={'Trip':'trip','Gear':'gear','Meals':'food','Costs':'office','Summary':'dock'}
        if name in areas:
            if not page.locator('#workspace').is_visible():page.get_by_role('button',name='My notebook',exact=True).click()
            page.locator('.workspace-nav [data-area="'+areas[name]+'"]').click()
        else:page.get_by_role('button',name=name,exact=True).click()
    assert page.get_by_role('heading',name='Plan a canoe trip.').is_visible()
    assert page.get_by_text('Answer a few questions about your group',exact=False).is_visible()
    assert page.get_by_role('button',name='About',exact=True).count()==0
    assert page.locator('footer, .places, .camp, dialog').count()==0
    assert page.get_by_text('Your plans save on this device.',exact=True).count()==0
    page.screenshot(path='/tmp/boreal-welcome-desktop.png',full_page=True)
    click('Start planning →')
    page.get_by_label('Trip name',exact=True).fill('Weekend paddle')
    click('Continue')
    assert page.locator('#content h1').evaluate('(el)=>el===document.activeElement')
    click('Close notebook')
    page.reload()
    click('Continue planning →')
    assert page.get_by_role('heading',name='Experience',exact=True).is_visible()
    click('Continue');click('Continue');click('Continue');click('Find trip ideas')
    page.locator('.route-option').first.get_by_role('button',name='Plan here').click()
    assert page.get_by_role('heading',name='Get your gear together.').is_visible()
    page.get_by_label('Tents and shelter',exact=True).check()
    click('Continue to meals →')
    page.get_by_label('Breakfasts',exact=True).fill('Oatmeal')
    # No save click is needed before visiting the next area.
    click('Continue to costs →')
    page.get_by_label('Transport',exact=True).fill('125')
    click('Review your trip →')
    assert page.locator('#content').get_by_role('heading',name='Weekend paddle').is_visible()
    assert page.get_by_text('Oatmeal',exact=False).is_visible()
    assert page.locator('.summary p').filter(has_text='$125.00').is_visible()
    click('Close notebook');page.reload();click('Continue to your summary →')
    assert page.locator('#content').get_by_role('heading',name='Weekend paddle').is_visible()
    click('Close notebook')
    # A second fresh device is introduced to the product on mobile too.
    mobile=browser.new_page(viewport={'width':390,'height':844},reduced_motion='reduce')
    mobile.goto('http://localhost:3000')
    assert mobile.get_by_role('button',name='Start planning →',exact=True).is_visible()
    assert mobile.locator('body').evaluate('(el)=>el.scrollWidth<=window.innerWidth')
    mobile.screenshot(path='/tmp/boreal-welcome-mobile.png',full_page=True)
    mobile.get_by_role('button',name='Start planning →',exact=True).click()
    assert mobile.locator('[name="destination"], #use-destination, #own-route').count()==0
    assert mobile.locator('.how-it-works').count()==0
    for _ in range(4):mobile.get_by_role('button',name='Continue',exact=True).click()
    mobile.get_by_role('button',name='Find trip ideas',exact=True).click()
    assert mobile.locator('#own-route').count()==0
    mobile.locator('.route-option').first.get_by_role('button',name='Plan here').click()
    assert mobile.get_by_role('heading',name='Get your gear together.').is_visible()
    assert not errors,errors
    print('PASS: introduction, resume after refresh, focus management, destination-to-preparation flow, autosave, mobile, no destination shortcut and reduced motion')
    browser.close()
