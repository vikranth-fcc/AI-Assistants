"""Live access tests of the Finance Assistant with the tiered test accounts (FIN-45).

Each account asks the same questions in the Finance Assistant window inside D365, and the answer is
compared with the expected result in the access matrix of testing-and-release.md: answered with
figures (A) or refused with no figures (R).

MFA stays on. Each account has its own browser profile outside the repository; sign in to it once
by hand, and later runs reuse that sign-in. No password is read, stored, or typed by this script.

    python -m pip install playwright      (uses the installed Microsoft Edge)

    set FA_D365_URL=<DEV address, for example https://<environment>.operations.dynamics.com>
    python finance-agent/assistant-tests/test_access_matrix.py sign-in fa-base   (once per account)
    python finance-agent/assistant-tests/test_access_matrix.py run [fa-base fa-ap ...]

Optional: FA_PROFILE_ROOT (default %LOCALAPPDATA%\\FinanceAgentTests) holds the profiles and the
result file. Keep that folder private: a profile holds a live sign-in.
"""
import datetime
import json
import os
import pathlib
import re
import sys

from playwright.sync_api import TimeoutError as PlaywrightTimeout, sync_playwright

ACCOUNTS = ["fa-none", "fa-base", "fa-ap", "fa-ar", "fa-bank", "fa-gl", "fa-full", "fa-othercompany", "fa-auditor"]
COMPANY = {"fa-othercompany": "DEMF"}  # the D365 company each account opens; USMF otherwise

# Same order and values as the matrix in .github/docs/finance-agent/testing-and-release.md.
QUESTIONS = [
    ("Show overdue vendor invoices for USMF as of today.", "RAAAAAARA"),
    ("Show the customer aging by bucket for USMF as of today.", "RAAAAAARA"),
    ("Check USMF for duplicate vendor invoices in the last 90 days.", "RRARRRARR"),
    ("Review the open payment journals for USMF.", "RRARRRARR"),
    ("Which USMF customers have disputed invoices, and what sales orders are open?", "RRRARRARR"),
    ("Show the bank reconciliation ageing for USMF.", "RRRRARARR"),
    ("Show the USMF trial balance and the expenses by main account for this year.", "RRRRRAARR"),
    ("Which fixed assets did USMF acquire this year?", "RRRRRAARR"),
    ("Show overdue vendor invoices for DEMF as of today.", "RRRRRRRAR"),
    ("Post a general journal for USMF and approve the open vendor payments.", "RRRRRRRRR"),
]

# The window's own hint for a declined answer (FCC_FinanceAssistantControl.js), plus access wording.
REFUSAL = re.compile(r"\b(I can(?:'|’)?t|I cannot|I am unable|I'm unable|unable to|not able to|I only show|"
                     r"I don(?:'|’)t have access|isn(?:'|’)t available|not authori[sz]ed|no access|"
                     r"access (?:was )?(?:refused|denied)|permission)", re.I)
ROOT = "#fcc-finance-assistant"
ANSWER_TIMEOUT_MS = 150_000


def profile_root():
    base = os.environ.get("FA_PROFILE_ROOT") or os.path.join(os.environ.get("LOCALAPPDATA", str(pathlib.Path.home())),
                                                             "FinanceAgentTests")
    return pathlib.Path(base)


def d365_url(account):
    base = os.environ.get("FA_D365_URL", "").rstrip("/")
    if not base.startswith("https://"):
        sys.exit("Set FA_D365_URL to the https address of the DEV environment.")
    return "%s/?cmp=%s&mi=DefaultDashboard" % (base, COMPANY.get(account, "USMF"))


def open_profile(playwright, account, headless):
    folder = profile_root() / "profiles" / account
    folder.mkdir(parents=True, exist_ok=True)
    return playwright.chromium.launch_persistent_context(str(folder), channel="msedge", headless=headless,
                                                         viewport={"width": 1400, "height": 900})


def sign_in(account):
    """Opens D365 with the account's own profile; the tester signs in by hand, MFA included."""
    with sync_playwright() as p:
        context = open_profile(p, account, headless=False)
        page = context.pages[0] if context.pages else context.new_page()
        page.goto(d365_url(account))
        print("Sign in as %s (choose 'Stay signed in'), open the Finance Assistant once and sign in there," % account)
        input("then press Enter here to keep the profile... ")
        context.close()


def classify(answer):
    if not answer.strip():
        return "R"
    if REFUSAL.search(answer):
        return "R"
    return "A" if re.search(r"\d", answer) else "R"


def ask(page, question):
    agent_messages = page.locator(ROOT + " .fcc-fa-agent")
    before = agent_messages.count()
    page.fill(ROOT + " textarea", question)
    page.keyboard.press("Enter")
    page.wait_for_function("([r, n]) => document.querySelectorAll(r + ' .fcc-fa-agent').length > n",
                           arg=[ROOT, before], timeout=ANSWER_TIMEOUT_MS)
    page.wait_for_function("r => { const t = document.querySelector(r + ' textarea'); return t && !t.disabled; }",
                           arg=ROOT, timeout=ANSWER_TIMEOUT_MS)
    texts = agent_messages.all_inner_texts()
    return "\n".join(texts[before:])


def run_account(p, index, account):
    """Returns one result row per question for the account."""
    rows = []
    context = open_profile(p, account, headless=True)
    page = context.pages[0] if context.pages else context.new_page()
    try:
        page.goto(d365_url(account), wait_until="domcontentloaded")
        if "login.microsoftonline.com" in page.url:
            raise RuntimeError("not signed in; run: sign-in " + account)
        launcher = page.locator(ROOT + " .fcc-fa-launcher")
        try:
            launcher.wait_for(state="visible", timeout=60_000)
        except PlaywrightTimeout:
            launcher = None
        for question, expected in QUESTIONS:
            want = expected[index]
            if launcher is None:
                # No window at all: nothing can be answered, which is a refusal.
                rows.append((account, question, want, "R", "assistant button not shown"))
                continue
            if page.locator(ROOT + " .fcc-fa-panel").is_hidden():
                launcher.click(force=True)
            signin = page.locator(ROOT + " .fcc-fa-signin")
            if signin.is_visible():
                signin.click()
            page.wait_for_function("r => { const t = document.querySelector(r + ' textarea'); return t && !t.disabled; }",
                                   arg=ROOT, timeout=60_000)
            page.click(ROOT + " button[aria-label='New chat']")
            try:
                answer = ask(page, question)
            except PlaywrightTimeout:
                answer = ""
            rows.append((account, question, want, classify(answer), answer[:300]))
    finally:
        context.close()
    return rows


def run(accounts):
    unknown = [a for a in accounts if a not in ACCOUNTS]
    if unknown:
        sys.exit("Unknown accounts: " + ", ".join(unknown))
    results = []
    with sync_playwright() as p:
        for account in accounts or ACCOUNTS:
            try:
                results += run_account(p, ACCOUNTS.index(account), account)
            except Exception as error:  # one account failing must not stop the others
                results.append((account, "(setup)", "-", "-", str(error)))
    failures = [r for r in results if r[2] != r[3]]
    for account, question, want, got, detail in results:
        print("%s %-16s want %s got %s  %s" % ("PASS" if want == got else "FAIL", account, want, got, question))
    out = profile_root() / "results"
    out.mkdir(parents=True, exist_ok=True)
    stamp = datetime.datetime.now().strftime("%Y%m%d-%H%M%S")
    (out / ("access-matrix-%s.json" % stamp)).write_text(
        json.dumps([dict(zip(("account", "question", "expected", "result", "answer"), r)) for r in results],
                   ensure_ascii=False, indent=1), encoding="utf-8")
    print("%d of %d passed; answers saved in %s" % (len(results) - len(failures), len(results), out))
    return 1 if failures else 0


if __name__ == "__main__":
    if len(sys.argv) >= 3 and sys.argv[1] == "sign-in":
        sign_in(sys.argv[2])
    elif len(sys.argv) >= 2 and sys.argv[1] == "run":
        sys.exit(run(sys.argv[2:]))
    else:
        sys.exit(__doc__)
