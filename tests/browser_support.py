from contextlib import contextmanager
from playwright.sync_api import sync_playwright
BASE='http://localhost:3000'
@contextmanager
def notebook(width=1440,height=1000,reduced_motion='reduce'):
    with sync_playwright() as p:
        browser=p.chromium.launch(headless=True,executable_path='/usr/bin/chromium',args=['--no-sandbox'])
        page=browser.new_page(viewport={'width':width,'height':height},reduced_motion=reduced_motion)
        errors=[];page.on('pageerror',lambda error:errors.append(str(error)));page.goto(BASE)
        yield page
        assert not errors,errors
        browser.close()
def click(page,name):page.get_by_role('button',name=name,exact=True).click()
def section(page,name):
    if page.locator('#workspace').is_hidden():click(page,'My notebook')
    click(page,name)
def fill_experience(page):
    page.get_by_label('Overnight canoe trips completed',exact=True).select_option('one-two')
    page.get_by_label('What have you carried on a portage?',exact=True).select_option('pack')
    page.get_by_label('Moving-water practice',exact=True).select_option('none')
def complete_trip(page,people=4,days=3):
    if page.locator('#workspace').is_hidden():click(page,'Start planning →')
    page.get_by_label('Who’s coming?',exact=True).select_option('Friends')
    page.get_by_label('Group size',exact=True).fill(str(people))
    page.get_by_label('Days on the water',exact=True).fill(str(days))
    page.get_by_label('TBD — I haven’t picked a date',exact=True).check()
    click(page,'Continue');fill_experience(page);click(page,'Add to journal')
