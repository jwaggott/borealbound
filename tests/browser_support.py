from contextlib import contextmanager
from playwright.sync_api import sync_playwright
BASE='http://localhost:3000'
@contextmanager
def notebook(width=1440, height=1000, reduced_motion='reduce'):
    with sync_playwright() as p:
        browser=p.chromium.launch(headless=True,executable_path='/usr/bin/chromium',args=['--no-sandbox'])
        page=browser.new_page(viewport={'width':width,'height':height},reduced_motion=reduced_motion)
        errors=[]
        page.on('pageerror',lambda error:errors.append(str(error)))
        page.goto(BASE)
        yield page
        assert not errors,errors
        browser.close()
def click(page,name):page.get_by_role('button',name=name,exact=True).click()
def section(page,name):
    if page.locator('#workspace').is_hidden():click(page,'My notebook')
    click(page,name)
def complete_trip(page,people=4,days=3,region='Ontario'):
    if page.locator('#workspace').is_hidden():click(page,'Start planning →')
    page.get_by_label('Group size',exact=True).fill(str(people));click(page,'Continue');click(page,'Continue')
    page.get_by_label('Days on the water',exact=True).fill(str(days));click(page,'Continue')
    page.get_by_label('Preferred region',exact=True).select_option(region);click(page,'Continue');click(page,'Add to journal')
