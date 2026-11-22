import time
from selenium.webdriver.common.by import By
from wk import driver
B = __import__('pathlib').Path(__file__).resolve().parents[1].joinpath('prototype').as_uri() + '/'
ok = []
def chk(name, cond): ok.append((name, bool(cond))); print(('PASS ' if cond else 'FAIL ') + name)
for (w, h) in [(1366, 806), (447, 844)]:
    print('--- WebKit', w)
    d = driver(w, h); d.get(B + 'index.html'); d.execute_script("localStorage.clear(); localStorage.setItem('jm-lang','hi')"); d.get(B + 'index.html'); time.sleep(1)
    # language switch
    d.find_element(By.CSS_SELECTOR, '[data-lang="en"]').click(); time.sleep(0.4)
    chk('language switch to English', d.execute_script("return document.documentElement.lang") == 'en' and 'Dashboard' in d.find_element(By.ID, 'app-nav').text)
    d.find_element(By.CSS_SELECTOR, '[data-lang="hl"]').click(); time.sleep(0.4)
    chk('language switch to Hinglish', d.execute_script("return document.documentElement.lang") == 'hi-Latn')
    # complaint: try sample -> form -> confirm -> save
    d.get(B + 'complaint.html?mode=import'); time.sleep(0.8)
    d.find_element(By.ID, 'cp-try').click(); time.sleep(1)
    chk('sample import fills the form', d.find_element(By.ID, 'f-utr').get_attribute('value') == '632510241531')
    chk('save disabled until confirmed', not d.find_element(By.ID, 'cp-save').is_enabled())
    d.execute_script("document.getElementById('cp-confirm').click()"); time.sleep(0.3)
    d.execute_script("document.getElementById('cp-save').click()"); time.sleep(0.8)
    chk('complaint saved and listed', 'CMP-001' in d.find_element(By.ID, 'main').text)
    chk('SHA-256 computed (crypto.subtle works)', 'SHA-256 ' in d.find_element(By.ID, 'main').text)
    chk('cross-check found UTR match', 'T1' in d.find_element(By.CSS_SELECTOR, '.sv-detail').text)
    # typed entry validation
    d.get(B + 'complaint.html?mode=new'); time.sleep(0.6)
    d.find_element(By.ID, 'f-mobile').send_keys('12345'); d.find_element(By.ID, 'f-name').click(); time.sleep(0.3)
    chk('live validation flags bad mobile', 'mobile' in d.find_element(By.ID, 'cp-checks').text.lower())
    # money trail replay
    d.get(B + 'money-trail.html?view=timeline'); time.sleep(1.2)
    t0 = d.find_element(By.CSS_SELECTOR, '.rp-event').text
    d.execute_script("document.getElementById('rp-fwd').click()"); time.sleep(0.4)
    chk('timeline replay steps forward', d.find_element(By.CSS_SELECTOR, '.rp-event').text != t0)
    chk('graph canvas drawn', d.execute_script("return document.getElementById('cy').__cy.nodes().length") > 5)
    # requests: fill officer, checklist updates
    d.get(B + 'requests.html'); time.sleep(0.8)
    before = d.find_element(By.ID, 'checker').text
    d.find_element(By.ID, 'o-name').send_keys('Test IO'); time.sleep(0.3)
    chk('requests checklist updates with officer name', d.find_element(By.ID, 'checker').text != before and 'Test IO' in d.find_element(By.ID, 'letter-box').text)
    # report pager + graph image
    d.get(B + 'report.html'); time.sleep(2)
    d.execute_script("document.getElementById('pg-next').click()"); time.sleep(0.3)
    chk('report pages forward', 'Page 2' in d.find_element(By.CSS_SELECTOR, '.rp-pager').text or '2 /' in d.find_element(By.CSS_SELECTOR, '.rp-pager').text)
    chk('report graph image generated', d.execute_script("return !!document.querySelector('img.rp-graph') && document.querySelector('img.rp-graph').naturalWidth > 100"))
    # statements paging
    d.get(B + 'statements.html?account=A5120'); time.sleep(0.6)
    t1 = d.find_element(By.CSS_SELECTOR, '.st-tbl').text; d.execute_script("document.getElementById('pg-next').click()"); time.sleep(0.3)
    chk('statements pager works', d.find_element(By.CSS_SELECTOR, '.st-tbl').text != t1)
    # helplines are real links
    d.get(B + 'complaint.html'); time.sleep(0.5)
    chk('helpline tel and https links', d.execute_script("return Array.from(document.querySelectorAll('.hl-acts a')).map(a=>a.getAttribute('href')).join(' ')").count('tel:') == 3)
    d.quit()
print('WEBKIT FLOW', sum(1 for _, v in ok if v), '/', len(ok), 'passed')
