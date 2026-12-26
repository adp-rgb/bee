"""Static structural/responsive contract checks; not browser rendering."""
import re, unittest
from html.parser import HTMLParser
from pathlib import Path
HTML=(Path(__file__).resolve().parents[1]/'index.html').read_text()
CSS=re.search(r'<style id="planner-css">([\s\S]*?)</style>', HTML)[1]
class Tags(HTMLParser):
 def __init__(self):super().__init__();self.tags=[];self.feed(HTML)
 def handle_starttag(self,tag,attrs):self.tags.append((tag,dict(attrs)))
class ResponsiveContract(unittest.TestCase):
 def test_single_accessible_workspace_menu(self):
  tags=Tags().tags
  matches=[a for t,a in tags if t=='button' and a.get('id')=='bee-menu-toggle']
  self.assertEqual(len(matches),1)
  self.assertEqual(matches[0]['aria-controls'],'bee-workspace-nav')
  self.assertEqual(matches[0]['aria-expanded'],'false')
  self.assertEqual(matches[0]['type'],'button')
  self.assertEqual(len([1 for t,a in tags if t=='nav' and a.get('id')=='bee-workspace-nav']),1)
 def test_all_15_routes_use_unique_existing_targets(self):
  tags=Tags().tags
  links=[a for t,a in tags if 'data-work' in a]
  self.assertEqual(set(a['data-work'] for a in links),{'overview','qualifying','buzzer','competition','study','topics','daily-revision','revision','mastery','reports','planner','preparation','journey','mock','resources'})
  self.assertEqual(len(links),15)
  ids=[a['id'] for t,a in tags if 'id' in a]
  for a in links:self.assertIn(a['href'][1:],ids)
  self.assertEqual(len(ids),len(set(ids)))
 def test_mobile_rules_scoped_and_scrollable_disclosure(self):
  self.assertTrue(CSS.lstrip().startswith('/*'))
  self.assertIn('#bee-menu-toggle{display:none}',CSS)
  self.assertIn('@media screen and (max-width:900px)',CSS)
  self.assertIn('.workspace-sidebar nav{display:none;max-height:',CSS)
  self.assertIn('overflow-y:auto;overscroll-behavior:contain',CSS)
  self.assertIn('.workspace-sidebar[data-menu-open] nav{display:grid;',CSS)
  self.assertIn('min-height:48px',CSS)
  self.assertIn('@media screen and (max-width:480px)',CSS)
  self.assertIn('grid-template-columns:1fr',CSS)
 def test_responsive_planner_fields_and_cards(self):
  self.assertIn('minmax(min(165px,100%),1fr)',CSS)
  self.assertIn('minmax(min(180px,100%),1fr)',CSS)
  self.assertIn('.sp-config :is(select,input){width:100%;box-sizing:border-box}',CSS)
  self.assertIn('.sp-config,.sp-week{grid-template-columns:1fr}',CSS)
  self.assertIn('.workspace-layout #bee-main .mastery-stats{grid-template-columns:repeat(2,minmax(0,1fr))!important}',CSS)
 def test_print_is_scoped_and_no_new_external_requests(self):
  self.assertIn('@media print',CSS)
  self.assertIn('body:has(#planner-panel:not([data-workspace-hidden])) .workspace-sidebar',CSS)
  self.assertIn('#planner-panel .sp-no-print{display:none!important}',CSS)
  self.assertIn('break-inside:avoid',CSS)
  self.assertEqual(CSS.count('{'),CSS.count('}'))
  for name in ['planner-core','planner-ui','mobile-menu']:
   js=re.search(r'<script id="'+name+r'">([\s\S]*?)</script>',HTML)[1]
   self.assertNotRegex(js,r'\b(fetch|XMLHttpRequest|WebSocket)\s*\(')
if __name__=='__main__':unittest.main()
