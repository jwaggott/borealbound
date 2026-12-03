from playwright.sync_api import sync_playwright
with sync_playwright() as p:
 b=p.chromium.launch(headless=True,executable_path='/usr/bin/chromium',args=['--no-sandbox'])
 page=b.new_page(viewport={'width':1440,'height':1000})
 errors=[]
 page.on('pageerror',lambda e:errors.append(str(e)))
 page.goto('http://localhost:3000')
 def visit(name):
  areas={'Trip room':'trip','Equipment shed':'gear','Camp kitchen':'food','Camp office':'office','Canoe dock':'dock'}
  if name in areas:
   if not page.locator('dialog').is_visible():page.get_by_role('button',name='My trip',exact=True).click()
   page.locator('.workspace-nav [data-area="'+areas[name]+'"]').click()
  else:page.get_by_role('button',name=name,exact=True).click()
 def close(): page.get_by_role('button',name='Back to camp').click()
 visit('Trip room')
 page.get_by_label('Trip name',exact=True).fill('Summer canoe trip')
 page.get_by_label('Trip name',exact=True).press('Tab'); close(); page.reload(); visit('My trip')
 assert page.locator('#content').get_by_role('heading',name='Summer canoe trip').is_visible()
 close(); visit('Equipment shed'); page.get_by_label('Tents and shelter',exact=True).check(); close()
 visit('Camp office'); page.get_by_label('Transport',exact=True).fill('200'); visit('Save costs and logistics'); close()
 visit('Canoe dock')
 assert page.locator('.summary p').filter(has_text='$200.00').is_visible()
 assert page.locator('.summary p').filter(has_text='1 of 12 starter items').is_visible()
 with page.expect_download() as dl: visit('Export trip')
 assert dl.value.suggested_filename=='boreal-bound-trip.json'
 page.keyboard.press('Escape'); page.screenshot(path='/tmp/boreal-desktop.png')
 page.set_viewport_size({'width':390,'height':844}); visit('Camp kitchen')
 page.get_by_label('Breakfasts',exact=True).fill('Oatmeal'); visit('Save food plan')
 assert page.locator('body').evaluate('(el)=>el.scrollWidth <= window.innerWidth')
 page.screenshot(path='/tmp/boreal-mobile.png')
 assert not errors,errors
 print('PASS: persistence, navigation, gear, budget, export, mobile form and browser errors')
 b.close()
