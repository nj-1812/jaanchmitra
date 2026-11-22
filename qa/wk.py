import sys, time, base64
from selenium import webdriver
from selenium.webdriver.webkitgtk.options import Options
from selenium.webdriver.webkitgtk.service import Service
def driver(w, h):
    o = Options(); o.binary_location = '/usr/lib/x86_64-linux-gnu/webkit2gtk-4.1/MiniBrowser'
    o.add_argument('--automation'); o.add_argument('--geometry=%dx%d' % (w, h))
    d = webdriver.WebKitGTK(options=o, service=Service('/usr/bin/WebKitWebDriver'))
    try: d.set_window_rect(width=w, height=h)
    except Exception as e: pass
    return d
if __name__ == '__main__':
    d = driver(1366, 768)
    d.get('' + __import__('pathlib').Path(__file__).resolve().parents[1].joinpath('prototype').as_uri() + '/index.html'); time.sleep(2)
    print(d.execute_script("return [navigator.userAgent, innerWidth, innerHeight, document.documentElement.scrollHeight, document.querySelectorAll('#main *').length]"))
    d.save_screenshot('wk_index.png'); d.quit()
