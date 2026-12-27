"""Run with Python 3, Playwright and Chromium. Tests use an isolated local origin."""
import os
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from threading import Thread

from playwright.sync_api import sync_playwright


class Handler(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


def test(page, url):
    errors = []
    page.on("pageerror", lambda error: errors.append(str(error)))
    page.goto(url)
    page.tap("#sound")
    # Two stars on the first board, three on the next variation.
    page.evaluate("Math.random=()=>0.01")
    page.tap("[data-track=math]")
    page.tap("[data-chapter=math01]")
    assert page.locator(".m-cell svg").count() == 2
    assert page.locator("#m-check").is_hidden()
    page.tap('.m-numbers [data-v="2"]')
    assert page.locator(".m-status.ok").is_visible()
    assert page.evaluate("step===0 && progress().completed===1 && progress().mistakes[0]===0")
    page.tap("#m-change")
    assert page.locator(".m-cell svg").count() == 3
    for _ in range(2):
        page.tap('.m-numbers [data-v="2"]')
    assert page.locator("#m-check").is_hidden()
    assert page.evaluate("step===0 && progress().mistakes[0]===1")
    page.tap('.m-numbers [data-v="3"]')
    assert page.locator(".m-status.ok").is_visible()
    page.tap("#m-check")
    assert page.evaluate("step===1")

    # Each single selection must work without confirmation. Paired choices
    # and the number pad on a board that also needs moves must wait.
    counts = page.evaluate("""() => {
      const logic={carrots:[2,4,5],train:[0,2,3,4,5],mail:[0,2,3],picnic:[1],
        lantern:[0,1,2,3,4],garden:[0,1,2,3,4]};
      let singles=0, manual=0;
      function expect(ok){if(!ok)throw Error(chapterId+' step '+step)}
      for(const [id,steps] of Object.entries(logic)){
        selectChapter(id);
        for(let i=0;i<6;i++){
          start(i);
          if(!steps.includes(i)){
            expect(!$('#check').hidden);
            if(['garden','lantern'].includes(id)){
              $('#board button').click();
              expect(!solved && $('#feedback').hidden && $('#check').disabled);
            }
            manual++;
            continue;
          }
          expect($('#check').hidden);
          const options=()=>document.querySelectorAll('#board button');
          for(let n=0;n<options().length&&!solved;n++){
            const button=options()[n];
            if(button.disabled)continue;
            button.click();
            expect(step===i&&!$('#feedback').hidden);
          }
          expect(solved&&!$('#check').hidden&&!$('#check').disabled);
          singles++;
        }
      }
      for(const c of Object.values(ForestMath.all)){
        selectChapter(c.id);
        for(let i=0;i<6;i++){
          start(i);
          if(![1,2,3,4,5,6,10,14,18,25].includes(c.n)){
            expect(!$('#m-check').hidden);
            if([7,8,21,23].includes(c.n)){
              $('.m-stage [data-m=a]').click();
              expect($('.m-status').hidden);
            }
            continue;
          }
          expect($('#m-check').hidden);
          const buttons=()=>document.querySelectorAll('.m-stage [data-m=a]');
          for(let n=0;n<buttons().length;n++){
            buttons()[n].click();
            expect(step===i&&!$('.m-status').hidden);
            if($('.m-status.ok'))break;
            expect($('#m-check').hidden);
          }
          expect($('.m-status.ok')&&!$('#m-check').hidden&&progress().completed>i);
          singles++;
        }
      }
      return {singles,manual};
    }""")
    assert counts["singles"] == 82
    assert not errors, errors
    print("Passed", counts["singles"], "single-choice tasks at", page.viewport_size)


if __name__ == "__main__":
    root = Path(__file__).resolve().parents[1]
    with ThreadingHTTPServer(("127.0.0.1", 0), partial(Handler, directory=str(root))) as http:
        url = f"http://127.0.0.1:{http.server_port}/"
        Thread(target=http.serve_forever, daemon=True).start()
        try:
            with sync_playwright() as pw:
                browser = pw.chromium.launch(executable_path=os.environ.get("CHROMIUM_PATH"))
                for width in (320, 393, 1024):
                    tab = browser.new_page(viewport={"width": width, "height": 780},
                                           is_mobile=True, has_touch=True, locale="zh-CN")
                    test(tab, url)
                    tab.close()
                browser.close()
        finally:
            http.shutdown()
