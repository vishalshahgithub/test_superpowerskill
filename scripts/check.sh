#!/usr/bin/env bash
# Runs tests.html and ui-tests.html headless and verifies markup/CSP consistency.
# Exit 0 only if every check passes. Override the browser with BROWSER=/path/to/exe.
set -u
cd "$(dirname "$0")/.." || exit 1
ROOT=$(pwd)
fail=0

find_browser() {
  if [ -n "${BROWSER:-}" ]; then
    if [ -x "$BROWSER" ] || command -v "$BROWSER" >/dev/null 2>&1; then echo "$BROWSER"; return 0; fi
    return 1
  fi
  local p
  for p in "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe" \
           "C:/Program Files/Microsoft/Edge/Application/msedge.exe" \
           "C:/Program Files/Google/Chrome/Application/chrome.exe"; do
    if [ -f "$p" ]; then echo "$p"; return 0; fi
  done
  for p in google-chrome google-chrome-stable chromium chromium-browser; do
    if command -v "$p" >/dev/null 2>&1; then command -v "$p"; return 0; fi
  done
  return 1
}

to_url() {
  local path="$ROOT/$1"
  if command -v cygpath >/dev/null 2>&1; then path=$(cygpath -m "$path"); fi
  case "$path" in /*) echo "file://$path" ;; *) echo "file:///$path" ;; esac
}

BROWSER_BIN=$(find_browser) || { echo "FAIL: no browser found (set BROWSER=/path/to/chrome-or-edge)" >&2; exit 1; }
echo "Browser: $BROWSER_BIN"

flags=(--headless=new --disable-gpu --dump-dom)
if [ -n "${CI:-}" ] || [ "$(id -u 2>/dev/null)" = "0" ]; then flags+=(--no-sandbox); fi
tmo=()
if command -v timeout >/dev/null 2>&1; then tmo=(timeout 60); fi

run_page() {
  local page=$1 dom summary
  dom=$("${tmo[@]}" "$BROWSER_BIN" "${flags[@]}" "$(to_url "$page")" 2>/dev/null | tr -d '\r')
  summary=$(printf '%s\n' "$dom" | grep -o 'id="summary">[^<]*' | head -n1 | sed 's/^id="summary">//')
  if [ -z "$summary" ]; then echo "FAIL $page: no summary line found (browser failed, hung, or page broke)"; return 1; fi
  echo "$page: $summary"
  if ! printf '%s' "$summary" | grep -Eq '^[0-9]+ passed, 0 failed$'; then
    echo "FAIL $page: failures reported"
    printf '%s\n' "$dom" | grep -o 'FAIL[^<]*'
    return 1
  fi
}

run_page tests.html || fail=1
run_page ui-tests.html || fail=1

# Markup drift: MARKUP string in ui-tests.html must equal <main> block of index.html.
copy=$(sed -n '/MARKUP-BEGIN/,/MARKUP-END/p' ui-tests.html | grep -E "^'" | sed -E "s/^'(.*)',?\$/\1/" | tr -d '\r')
orig=$(sed -n '/^<main>/,/^<\/main>/p' index.html | tr -d '\r')
if [ -z "$orig" ] || [ -z "$copy" ]; then
  echo "FAIL markup: could not extract markup from index.html and/or ui-tests.html"; fail=1
elif diff <(printf '%s\n' "$orig") <(printf '%s\n' "$copy") >/dev/null; then
  echo "markup: ui-tests.html copy matches index.html"
else
  echo "FAIL markup: ui-tests.html MARKUP differs from index.html <main>:"
  diff <(printf '%s\n' "$orig") <(printf '%s\n' "$copy"); fail=1
fi

# CSP presence (cannot be tested in-page: fetch/XHR of index.html is blocked on file://).
csp=$(grep -i 'http-equiv="Content-Security-Policy"' index.html || true)
for d in "default-src 'none'" "script-src 'self'" "style-src 'self'" "base-uri 'none'" "form-action 'none'"; do
  if ! printf '%s' "$csp" | grep -qF "$d"; then echo "FAIL csp: index.html CSP meta missing: $d"; fail=1; fi
done
[ $fail -eq 0 ] && echo "csp: present"

if [ $fail -eq 0 ]; then echo "ALL CHECKS PASSED"; else echo "CHECKS FAILED"; fi
exit $fail
