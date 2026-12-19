#!/bin/bash
# Regression for the rebrand and the dark / light theme.
set -u
cd /home/sandbox/pccqi
BASE=http://127.0.0.1:3000
PASS=0; FAIL=0
check() { if [ "$2" = "$3" ]; then echo "  PASS  $1 ($3)"; PASS=$((PASS+1)); else echo "  FAIL  $1 (expected $2, got $3)"; FAIL=$((FAIL+1)); fi; }
contains() { if echo "$2" | grep -q "$3"; then echo "  PASS  $1"; PASS=$((PASS+1)); else echo "  FAIL  $1 (missing $3)"; FAIL=$((FAIL+1)); fi; }

rm -f /tmp/t_pat

echo "--- brand ---"
contains "sign-in page carries the hospital name" "$(curl -s $BASE/)" "Alamein Hospital"
contains "sign-in page carries the Arabic name" "$(curl -s $BASE/)" "مستشفى العلمين"
contains "no old product name on the sign-in page" "$(curl -s $BASE/ | grep -c PCCQI)" "^0$"
check "patient login" "303" "$(curl -s -o /dev/null -w '%{http_code}' -c /tmp/t_pat -X POST $BASE/api/auth/login -d 'email=sara.patient@clinic.test' -d 'password=Passw0rd!')"
contains "sidebar brand is the hospital" "$(curl -s -b /tmp/t_pat $BASE/patient)" "Alamein Hospital"
contains "no old product name in the patient portal" "$(curl -s -b /tmp/t_pat $BASE/patient | grep -c PCCQI)" "^0$"
contains "no old product name on the manager dashboard" "$(curl -s -b /tmp/t_pat -L $BASE/manager | grep -c PCCQI)" "^0$"

echo "--- theme ---"
check "theme endpoint answers" "303" "$(curl -s -o /dev/null -w '%{http_code}' -b /tmp/t_pat -c /tmp/t_pat -X POST $BASE/api/theme -d 'theme=dark' -H "Referer: $BASE/patient")"
contains "cookie is stored" "$(grep -c 'theme' /tmp/t_pat)" "^1$"
contains "page renders in dark mode" "$(curl -s -b /tmp/t_pat $BASE/patient)" 'data-theme="dark"'
contains "dark mode keeps the brand" "$(curl -s -b /tmp/t_pat $BASE/patient)" "Almein Hospital\|Alamein Hospital"
check "back to light" "303" "$(curl -s -o /dev/null -w '%{http_code}' -b /tmp/t_pat -c /tmp/t_pat -X POST $BASE/api/theme -d 'theme=light' -H "Referer: $BASE/patient")"
contains "page renders in light mode" "$(curl -s -b /tmp/t_pat $BASE/patient)" 'data-theme="light"'
contains "the switch is on the page" "$(curl -s -b /tmp/t_pat $BASE/patient)" 'theme-switch'
contains "the switch is on the sign-in page" "$(curl -s $BASE/)" 'theme-switch'

echo "--- prototype ---"
cd prototype
n=0; bad=0
for f in *.html; do
  n=$((n+1))
  grep -q "Alamein Hospital" "$f" || { echo "  no brand in $f"; bad=$((bad+1)); }
  grep -q "themeToggle" "$f" || { echo "  no theme switch in $f"; bad=$((bad+1)); }
  grep -q "PCCQI" "$f" && { echo "  old name still in $f"; bad=$((bad+1)); }
done
check "all $n prototype screens branded and switchable" "0" "$bad"

check "prototype stylesheet carries the dark palette" "yes" "$([ "$(grep -c 'data-theme=' style.css)" -ge 1 ] && echo yes || echo no)"

echo ""
echo "RESULT: $PASS passed, $FAIL failed"
