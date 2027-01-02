import re
import subprocess
import time
import xml.etree.ElementTree as ET
from pathlib import Path

OUTPUT = Path('kinetic-store-shots')


def adb(*args):
    return subprocess.check_output(['adb', *args], timeout=22)


def demo(*args):
    adb(
        'shell',
        'am',
        'broadcast',
        '-a',
        'com.android.systemui.demo',
        '-e',
        'command',
        *args,
    )


def elements():
    adb('shell', 'uiautomator', 'dump', '/sdcard/kinetic-shots.xml')
    return ET.fromstring(adb('exec-out', 'cat', '/sdcard/kinetic-shots.xml')).iter('node')


def find(text, attempts=8, *, exact=False):
    target = text.casefold()
    for _ in range(attempts):
        try:
            nodes = list(elements())
        except (subprocess.CalledProcessError, ET.ParseError):
            time.sleep(1)
            continue
        nodes.sort(key=lambda item: item.get('clickable') != 'true')
        for node in nodes:
            labels = (
                node.get('text', '').casefold(),
                node.get('content-desc', '').casefold(),
            )
            if target in labels or (not exact and any(label.startswith(target) for label in labels)):
                return node
        time.sleep(1)
    if attempts == 1:
        return None
    labels = sorted({node.get('text') or node.get('content-desc') for node in elements()} - {None, ''})
    print('Visible labels:', labels, flush=True)
    raise RuntimeError(f'Could not find {text}')


def tap(text, *, exact=False):
    node = find(text, exact=exact)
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
    if find('Got it', 1) is not None:
        tap('Got it')
    tap('Parts', exact=True)
    if find('Find or filter parts', 1) is not None:
        tap('Find or filter parts')
    find('Brass ball')
    shot('03-parts-library')
    tap('Brass ball')
    adb('shell', 'input', 'tap', '650', '1020')
    time.sleep(1)
    shot('02-workshop')
finally:
    demo('exit')
