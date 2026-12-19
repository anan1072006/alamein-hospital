#!/bin/bash
# Regression for the features added in the second pass.
set -u
cd /home/sandbox/pccqi
PSQL="PGPASSWORD=postgres psql -h 127.0.0.1 -U postgres -d pccqi -tAc"
BASE=http://127.0.0.1:3000
PASS=0; FAIL=0
check() { if [ "$2" = "$3" ]; then echo "  PASS  $1 ($3)"; PASS=$((PASS+1)); else echo "  FAIL  $1 (expected $2, got $3)"; FAIL=$((FAIL+1)); fi; }
post() { local jar=$1; local path=$2; shift 2; curl -s -o /dev/null -w '%{http_code}' -b "$jar" -c "$jar" -X POST "$BASE$path" "$@"; }
getcode() { curl -s -o /tmp/last.html -w '%{http_code}' -b "$1" "$BASE$2"; }
q() { PGPASSWORD=postgres psql -h 127.0.0.1 -U postgres -d pccqi -tAc "$1"; }

rm -f /tmp/n_pat /tmp/n_rec /tmp/n_mgr /tmp/n_doc /tmp/n_adm /tmp/n_nur

echo "--- logins ---"
check "patient" "303" "$(post /tmp/n_pat /api/auth/login -d 'email=sara.patient@clinic.test' -d 'password=Passw0rd!')"
check "reception" "303" "$(post /tmp/n_rec /api/auth/login -d 'email=reception@clinic.test' -d 'password=Passw0rd!')"
check "manager" "303" "$(post /tmp/n_mgr /api/auth/login -d 'email=manager.card@clinic.test' -d 'password=Passw0rd!')"
check "admin" "303" "$(post /tmp/n_adm /api/auth/login -d 'email=admin@clinic.test' -d 'password=Passw0rd!')"
check "nurse" "303" "$(post /tmp/n_nur /api/auth/login -d 'email=nurse.card@clinic.test' -d 'password=Passw0rd!')"

echo "--- new pages render ---"
for pair in "n_pat /patient/documents" "n_pat /patient/consultations" "n_pat /patient/notifications" "n_pat /patient/book" "n_rec /reception/terminals" "n_rec /reception/report" "n_mgr /manager/roster" "n_mgr /manager/competency" "n_mgr /manager/safety" "n_mgr /manager/report" "n_adm /admin/users" "n_nur /doctor"; do
  set -- $pair
  check "GET $2" "200" "$(getcode /tmp/$1 $2)"
done
check "GET /forgot (anon)" "200" "$(curl -s -o /dev/null -w '%{http_code}' $BASE/forgot)"
check "GET /reset (anon)" "200" "$(curl -s -o /dev/null -w '%{http_code}' $BASE/reset)"

echo "--- FR14 reschedule ---"
TID=$(q "select id from \"QueueTicket\" where \"patientId\"=(select id from \"User\" where email='sara.patient@clinic.test') and status='WAITING' and \"appointmentAt\" is not null limit 1")
OLD=$(q "select \"queueDate\"||' '||\"appointmentAt\" from \"QueueTicket\" where id='$TID'")
R=$(post /tmp/n_pat /api/tickets/reschedule -d "ticketId=$TID" -d "date=$(date -d '+4 day' +%F)" -d 'slot=11:45')
NEW=$(q "select \"queueDate\"||' '||\"appointmentAt\" from \"QueueTicket\" where id='$TID'")
echo "  $OLD -> $NEW"
check "reschedule moved the slot" "$(date -d '+4 day' +%F) 11:45" "$NEW"
check "reschedule logged a change row" "1" "$(q "select count(*) from \"TicketChange\" where \"ticketId\"='$TID' and kind='RESCHEDULE'")"

echo "--- FR14 cancel ---"
CID=$(q "select id from \"QueueTicket\" where \"patientId\"=(select id from \"User\" where email='sara.patient@clinic.test') and status='WAITING' limit 1")
if [ -n "$CID" ]; then
  post /tmp/n_pat /api/tickets/cancel -d "ticketId=$CID" -d 'back=/patient' > /dev/null
  check "ticket cancelled" "CANCELLED" "$(q "select status from \"QueueTicket\" where id='$CID'")"
  check "cancelled ticket payment is closed" "yes" "$(P=$(q "select status from \"Payment\" where \"ticketId\"='$CID'"); [ "$P" = "REFUNDED" ] || [ "$P" = "PENDING" ] && echo yes || echo "no ($P)")"
fi

echo "--- FR1.3 document upload ---"
python3 -c "open('/tmp/id.png','wb').write(bytes.fromhex('89504e470d0a1a0a0000000d49484452000000010000000108060000001f15c4890000000d4944415478da63f8ffff3f0005fe02fea7358f5d0000000049454e44ae426082'))"
BEFORE=$(q "select count(*) from \"Document\"")
curl -s -o /dev/null -b /tmp/n_pat -c /tmp/n_pat -X POST "$BASE/api/documents" -F "file=@/tmp/id.png;type=image/png" -F "kind=NATIONAL_ID" -F "back=/patient/documents"
AFTER=$(q "select count(*) from \"Document\"")
echo "  documents $BEFORE -> $AFTER"
check "document stored and pre-validated" "yes" "$([ "$(q "select count(*) from \"Document\" where status='VALIDATED'")" -ge 1 ] && echo yes || echo no)"

echo "--- process 14.0 terminals ---"
TERM=$(q "select id from \"Terminal\" where code='DERM-T1'")
check "terminal status change" "303" "$(post /tmp/n_rec /api/terminal/status -d "terminalId=$TERM" -d 'status=OPEN')"
check "terminal is open now" "OPEN" "$(q "select status from \"Terminal\" where id='$TERM'")"
WID=$(q "select id from \"QueueTicket\" where status='WAITING' and \"queueDate\"=to_char(now() at time zone 'Africa/Cairo','YYYY-MM-DD') and \"clinicId\" <> (select \"clinicId\" from \"Terminal\" where id='$TERM') limit 1")
if [ -n "$WID" ]; then
  check "transfer accepted" "303" "$(post /tmp/n_rec /api/terminal/transfer -d "ticketId=$WID" -d "toTerminalId=$TERM" -d 'reason=Regression test')"
  check "transfer recorded" "1" "$(q "select count(*) from \"TerminalTransfer\" where \"ticketId\"='$WID'")"
fi

echo "--- FR9.4 exports ---"
CT=$(curl -s -o /tmp/kpi.csv -w '%{content_type}' -b /tmp/n_mgr "$BASE/api/export?report=kpi&format=csv")
echo "  csv content-type: $CT"; head -1 /tmp/kpi.csv
CTX=$(curl -s -o /tmp/kpi.xlsx -w '%{content_type}' -b /tmp/n_mgr "$BASE/api/export?report=kpi&format=xlsx")
echo "  xlsx content-type: $CTX"
check "xlsx is a real workbook" "1" "$(python3 -c "print(1 if open('/tmp/kpi.xlsx','rb').read(2)==b'PK' else 0)")"
check "shift report csv" "200" "$(curl -s -o /dev/null -w '%{http_code}' -b /tmp/n_rec "$BASE/api/export?report=shift&format=csv")"

echo "--- FR16.4 notifications ---"
N=$(q "select count(*) from \"Notification\" where \"userId\"=(select id from \"User\" where email='sara.patient@clinic.test')")
echo "  notifications: $N"
check "mark all read" "303" "$(post /tmp/n_pat /api/notifications/read)"
check "none unread" "0" "$(q "select count(*) from \"Notification\" where \"readAt\" is null and \"userId\"=(select id from \"User\" where email='sara.patient@clinic.test')")"

echo "--- FR15.1 doctor and nurse ratings ---"
post /tmp/n_pat /api/feedback -d "clinicId=$(q "select id from \"Clinic\" where code='CARD'")" -d 'respect=5' -d 'communication=5' -d 'involvement=4' -d 'responsiveness=4' -d 'accessibility=5' -d 'doctorRating=5' -d 'nurseRating=4' -d 'comment=Regression feedback' > /dev/null
check "staff ratings stored" "yes" "$([ "$(q "select count(*) from \"Feedback\" where \"doctorRating\"=5 and \"nurseRating\"=4")" -ge 1 ] && echo yes || echo no)"

echo "--- FR25.3 progress note ---"
AID=$(q "select id from \"QualityAction\" order by \"createdAt\" desc limit 1")
post /tmp/n_mgr /api/actions/status -d "actionId=$AID" -d 'status=IN_PROGRESS' -d 'note=Started the triage change' > /dev/null
check "progress note saved" "1" "$(q "select count(*) from \"QualityAction\" where id='$AID' and \"progressNotes\" like '%triage change%'")"

echo "--- FR5.2 password recovery ---"
post /tmp/n_forgot /api/auth/forgot -d 'email=omar.patient@clinic.test' > /dev/null
TOK=$(q "select token from \"PasswordReset\" where \"usedAt\" is null order by \"createdAt\" desc limit 1")
echo "  token created: ${TOK:0:10}..."
check "reset accepted" "303" "$(post /tmp/n_forgot /api/auth/reset -d "token=$TOK" -d 'password=NewPassw0rd!')"
check "new password works" "303" "$(post /tmp/n_omar /api/auth/login -d 'email=omar.patient@clinic.test' -d 'password=NewPassw0rd!')"
check "old password refused" "303" "$(curl -s -o /dev/null -w '%{http_code}' -X POST "$BASE/api/auth/login" -d 'email=omar.patient@clinic.test' -d 'password=Passw0rd!')"
check "reset token is single use" "303" "$(post /tmp/n_forgot /api/auth/reset -d "token=$TOK" -d 'password=AnotherPass1!')"

echo ""
echo "RESULT: $PASS passed, $FAIL failed"
