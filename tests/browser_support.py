from contextlib import contextmanager
from playwright.sync_api import sync_playwright
import os,tempfile
from pathlib import Path
BASE=os.environ.get('BOREAL_URL','http://localhost:3000')
@contextmanager
def notebook(width=1440,height=1000,reduced_motion='reduce'):
    with sync_playwright() as p:
        browser=p.chromium.launch(headless=True,executable_path=os.environ.get('CHROMIUM_PATH','/usr/bin/chromium'),args=['--no-sandbox'])
        page=browser.new_page(viewport={'width':width,'height':height},reduced_motion=reduced_motion)
        errors=[];page.on('pageerror',lambda error:errors.append(str(error)));page.goto(BASE)
        yield page
        assert not errors,errors
        browser.close()
def click(page,name):page.get_by_role('button',name=name,exact=True).click()
def section(page,name):
    if page.locator('#workspace').is_hidden():page.locator('#begin-planning').click()
    click(page,name)
def fill_experience(page):
    page.get_by_label('Longest canoe trip completed',exact=True).select_option('days-2-3')
    page.get_by_label('Longest portage completed',exact=True).select_option('carry-250-499')
    page.get_by_label('Whitewater paddled',exact=True).select_option('ww-none')
def complete_trip(page,people=4,days=3):
    if page.locator('#workspace').is_hidden():click(page,'Start planning →')
    page.get_by_label('Group size',exact=True).fill(str(people))
    page.get_by_label('Days on trip',exact=True).fill(str(days))
    page.get_by_label('TBD — I haven’t picked a date',exact=True).check()
    fill_experience(page);click(page,'Add to journal')

def artifact_path(filename):
    directory=Path(os.environ.get('BOREAL_ARTIFACT_DIR',tempfile.gettempdir()))
    directory.mkdir(parents=True,exist_ok=True)
    return str(directory/filename)
