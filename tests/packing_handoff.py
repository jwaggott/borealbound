from browser_support import notebook,click,section,complete_trip
import json
with notebook(width=390,height=844) as page:
 complete_trip(page,people=4,days=2);section(page,'Gear')
 page.locator('[data-plan-review="gear"]').check()
 canoe=page.locator('.gear-item').filter(has=page.get_by_role('heading',name='Canoes',exact=True))
 canoe.get_by_text('Who is bringing this?',exact=True).click();page.get_by_label('Canoes owner',exact=True).fill('Sam <lead>')
 assert not page.locator('[data-plan-review="gear"]').is_checked()
 page.get_by_label('Canoes arrangement',exact=True).select_option('Rent');page.get_by_label('Canoes quantity packed',exact=True).fill('1')
 page.get_by_text('Packing handoff',exact=True).click()
 group=page.locator('#packing-handoff-body section').filter(has=page.get_by_role('heading',name='Sam <lead>',exact=True))
 assert '2 planned, 1 marked packed, 1 still to pack' in group.inner_text()
 with page.expect_download() as download:click(page,'Download packing handoff')
 html=open(download.value.path()).read();assert 'Sam &lt;lead&gt;' in html and '<lead>' not in html
 other=page.context.browser.new_page(viewport={'width':320,'height':844});other.set_content(html)
 assert other.locator('script,img,iframe,link').count()==0
 assert other.evaluate('document.documentElement.scrollWidth<=innerWidth');other.close()
 page.get_by_label('Spare paddles arrangement',exact=True).select_option('Not needed')
 assert 'Spare paddles' not in page.locator('#packing-handoff-body').inner_text()
 page.get_by_label('Spare paddles quantity needed',exact=True).fill('2')
 assert page.get_by_label('Spare paddles arrangement',exact=True).input_value()=='Not arranged'
 page.get_by_label('PFDs or lifejackets quantity needed',exact=True).fill('');page.get_by_label('PFDs or lifejackets quantity needed',exact=True).press('Tab')
 assert page.get_by_label('PFDs or lifejackets quantity needed',exact=True).input_value()=='4'
 page.reload();assert page.get_by_label('Canoes quantity packed',exact=True).input_value()=='1'
 page.get_by_text('Packing handoff',exact=True).click();assert page.get_by_role('heading',name='Sam <lead>',exact=True).is_visible()
 # Malformed saved values do not hide PFDs or mark them packed; raw data stays recoverable.
 page.evaluate('''()=>{const key='boreal-bound-trip-v1',s=JSON.parse(localStorage.getItem(key));s.gearPlan.items.pfds={needed:false,packed:true,name:'wrong'};localStorage.setItem(key,JSON.stringify(s));}''');page.reload()
 assert page.get_by_label('PFDs or lifejackets quantity needed',exact=True).input_value()=='4'
 assert page.get_by_label('PFDs or lifejackets quantity packed',exact=True).input_value()=='0'
 section(page,'Journal')
 with page.expect_download() as download:click(page,'Export journal')
 saved=json.load(open(download.value.path()));pfd=next(item for item in saved['generatedPlan']['equipment'] if item['id']=='pfds')
 assert pfd['needed']==4 and pfd['packed']==0 and pfd['name']=='PFDs or lifejackets'
 assert saved['gearPlan']['items']['pfds']['needed'] is False
 for width in [320,390,768,1440]:
  page.set_viewport_size({'width':width,'height':950});assert page.evaluate('document.documentElement.scrollWidth<=innerWidth'),width
print('PASS: responsibility groups, review invalidation, independent packed counts, safe download, explicit exclusion, default restoration, legacy recovery and canonical exports')
