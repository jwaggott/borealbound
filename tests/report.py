from browser_support import artifact_path
import subprocess
from pathlib import Path
from browser_support import notebook,click,complete_trip
with notebook(width=390,height=844) as page:
    complete_trip(page,people=4,days=2);click(page,'Send journal');page.locator('.route-option').first.get_by_role('button',name='Use this trip',exact=True).click()
    page.get_by_label('Night 1 campsite',exact=True).fill('Site 12')
    page.get_by_label('Day 1 travel notes',exact=True).fill('Lunch by the landing\n<img src=x onerror=alert(1)>')
    with page.expect_download() as dl:click(page,'Download readable journal')
    path=Path(dl.value.path());html=path.read_text()
    for text in ['Day-by-day plan','Site 12','Meals and cooking','Grocery list','Gear and packing','Costs and transportation','Unconfirmed']:
        assert text in html,text
    assert '<img src=x' not in html
    page.evaluate('window.print=()=>{window.testPrinted=true}')
    click(page,'Print journal');assert page.evaluate('window.testPrinted')
    assert page.locator('#print-journal').is_hidden()
    page.emulate_media(media='print')
    assert page.locator('#print-journal').is_visible()
    assert page.locator('body > main').is_hidden()
    page.pdf(path=artifact_path('boreal-full-journal.pdf'),format='Letter',prefer_css_page_size=True)
    text=subprocess.check_output(['pdftotext',artifact_path('boreal-full-journal.pdf'),'-']).decode()
    for value in ['Site 12','Gear and packing','Meals and cooking','Grocery list','Costs and transportation','Cook the oats']:
        assert value in text,value
    page.emulate_media(media='screen');page.evaluate('window.dispatchEvent(new Event("afterprint"))');assert page.locator('#print-journal').count()==0
    assert page.get_by_label('Night 1 campsite',exact=True).input_value()=='Site 12'
    page.set_content(html)
    assert page.locator('.journal-document').is_visible()
    assert page.locator('img,script,iframe,link').count()==0
    assert page.locator('.report-notes').filter(has_text='<img src=x').count()==1
print('PASS: offline readable journal, safe notes, all sections printed to PDF, cleanup and original notebook preservation')
