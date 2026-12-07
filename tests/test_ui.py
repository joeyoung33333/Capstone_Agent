"""Runs tests/ui/ui_checks.html, the click-checks for the UI design page (documentation/ui_design.html), in headless
Chrome. The page drives the design in a frame and writes a PASS or FAIL line per check, then DONE and the count;
Chrome's virtual time runs its timers fast, and every host name fails, so no font or other fetch can slow a check.
Skipped where Chrome isn't installed, as on Cloud Build.
"""

import html
import re
import shutil
import subprocess
import tempfile
from pathlib import Path

import pytest

CHECKS = Path(__file__).parent / "ui" / "ui_checks.html"
MAC_CHROME = Path("/Applications/Google Chrome.app/Contents/MacOS/Google Chrome")


def find_chrome():
    if MAC_CHROME.exists():
        return str(MAC_CHROME)
    for name in ("google-chrome", "chromium"):
        path = shutil.which(name)
        if path:
            return path
    return None


def run_checks(chrome):
    """The lines the checks page wrote into its <pre id="out">, and the script errors Chrome logged (any page, even
    while one loads).
    """
    with tempfile.TemporaryDirectory() as profile:
        page = subprocess.run(
            [chrome, f"--user-data-dir={profile}", "--headless=new", "--disable-gpu", "--allow-file-access-from-files",
             "--host-resolver-rules=MAP * ~NOTFOUND", "--enable-logging=stderr", "--virtual-time-budget=3000000",
             "--window-size=1400,1000", "--dump-dom", CHECKS.as_uri()],
            capture_output=True, text=True, timeout=180)
    errors = [line for line in page.stderr.splitlines() if "Uncaught" in line]
    found = re.search(r'<pre id="out">(.*?)</pre>', page.stdout, re.S)
    if not found:
        return [], errors
    return html.unescape(found.group(1)).splitlines(), errors


def test_the_ui_design_passes_its_click_checks():
    chrome = find_chrome()
    if chrome is None:
        pytest.skip("Chrome isn't installed")
    lines, errors = run_checks(chrome)
    failed = [line for line in lines if line.startswith("FAIL")]
    assert lines and lines[-1].startswith("DONE"), "the checks didn't finish:\n" + "\n".join(lines[-5:])
    assert not failed, "\n".join(failed)
    assert not errors, "\n".join(errors)
