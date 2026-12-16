"""Website structure: one menu, four pages, and no link that leads nowhere."""
import re
from conftest import ROOT
W = ROOT / "dashboard"
HTML = (W / "index.html").read_text(encoding="utf8"); JS = (W / "app.js").read_text(encoding="utf8")

def test_pages_and_links():
    ids = re.findall(r'\bid="([\w-]+)"', HTML); views = re.findall(r'id="view-(\w+)"', HTML)
    assert len(ids) == len(set(ids)) and views == ["map", "districts", "budget", "about"]
    links = set(re.findall(r'href="#([\w-]+)"', HTML + JS)) | set(re.findall(r'go\("([\w-]+)"\)', JS))
    assert links <= set(ids) | set(views)

def test_every_text_has_kannada():
    kn = JS.split("const TX=")[1].split("const TN=")[0]
    assert [k for k in set(re.findall(r'data-t="(\w+)"', HTML)) if not re.search(r'[{,\s]' + k + ':"', kn)] == []

def test_script_finds_its_elements():
    assert [i for i in set(re.findall(r'\$\("([\w-]+)"\)', JS)) if f'id="{i}"' not in HTML + JS] == []
