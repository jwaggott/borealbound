import json
from browser_support import notebook,click,section,complete_trip
with notebook() as page:
    complete_trip(page,people=4,days=3)
    section(page,'Journal')
    assert page.locator('.route-option').count()==0
    click(page,'Send journal')
    assert page.locator('.route-option').count()==3
    page.locator('.route-option').first.get_by_role('button',name='Use this trip').click()
    assert page.locator('.selected-trip').is_visible()
    section(page,'Costs');page.get_by_label('Transport',exact=True).fill('125')
    click(page,'Review journal →')
    assert page.get_by_text('Your journal has changed since it was last sent.',exact=False).is_visible()
    click(page,'Send journal');click(page,'Journal entries')
    assert page.get_by_text('Entered group costs: $125.00.',exact=False).is_visible()
    with page.expect_download() as dl:click(page,'Export journal')
    exported=json.load(open(dl.value.path()))
    assert exported['office']['transport']=='125'
    assert len(exported['generatedPlan']['equipment'])>25
    assert len(exported['generatedPlan']['meals'])==3
    assert exported['generatedPlan']['groceries']
    section(page,'Trip')
    page.get_by_role('button',name='4. Travel and budget',exact=True).click()
    page.get_by_label('Preferred region',exact=True).select_option('Quebec');click(page,'Continue');click(page,'Add to journal')
    section(page,'Journal');click(page,'Send journal')
    assert page.locator('.route-option').count()==0
    assert page.get_by_text('No researched matches yet',exact=False).is_visible()
print('PASS: explicit journal submission, explained matches, destination selection, stale-result detection, structured export and unsupported-region handling')
