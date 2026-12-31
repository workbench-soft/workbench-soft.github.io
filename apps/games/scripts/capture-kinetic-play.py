from pathlib import Path
import re
import subprocess
import time
import xml.etree.ElementTree as ET

OUTPUT = Path('kinetic-store-shots')


def adb(*args):
    return subprocess.check_output(['adb', *args], timeout=22)


def demo(*args):
    adb('shell', 'am', 'broadcast', '-a', 'com.android.systemui.demo', '-e', 'command', *args)


def elements():
    adb('shell', 'uiautomator', 'dump', '/sdcard/kinetic-shots.xml')
    return ET.fromstring(adb('exec-out', 'cat', '/sdcard/kinetic-shots.xml')).iter('node')


def find(text):
    for _ in range(8):
        for node in elements():
            labels = (node.get('text', ''), node.get('content-desc', ''))
            if any(label.casefold().startswith(text.casefold()) for label in labels):
                return node
        time.sleep(1)
    labels = sorted({node.get('text') or node.get('content-desc') for node in elements()} - {None, ''})
    print('Visible labels:', labels, flush=True)
    raise RuntimeError(f'Could not find {text}')


def tap(text):
    node = find(text)
    left, top, right, bottom = map(int, re.findall(r'\d+', node.attrib['bounds']))
    adb('shell', 'input', 'tap', str((left + right) // 2), str((top + bottom) // 2))


def shot(name):
    time.sleep(1)
    path = OUTPUT / f'{name}.png'
    path.write_bytes(adb('exec-out', 'screencap', '-p'))
    print(f'Captured {path}', flush=True)


OUTPUT.mkdir(exist_ok=True)
adb('shell', 'settings', 'put', 'global', 'sysui_demo_allowed', '1')
demo('enter')
try:
    demo('clock', '-e', 'hhmm', '1200')
    demo('battery', '-e', 'level', '100', '-e', 'plugged', 'false')
    demo('notifications', '-e', 'visible', 'false')
    find('Free workshop 2D')
    shot('01-menu')
    tap('Free workshop 2D')
    find('Main menu')
    tap('Open Parts')
    tap('Find or filter parts')
    shot('03-parts-library')
    tap('Brass ball')
    adb('shell', 'input', 'tap', '650', '1020')
    time.sleep(1)
    shot('02-workshop')
finally:
    demo('exit')
