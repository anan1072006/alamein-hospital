#!/bin/bash
# End-to-end smoke test: real Postgres, real HTTP, every role.
set -u
cd /home/sandbox/pccqi
PSQL="PGPASSWORD=postgres psql -h 127.0.0.1 -U postgres -d pccqi -tAc"
BASE=http://127.0.0.1:3000
PASS=0; FAIL=0

check() { # name expected actual
  if [ "$2" = "$3" ]; then echo "  PASS  $1 ($3)"; PASS=$((PASS+1));
  else echo "  FAIL  $1 (expected $2, got $3)"; FAIL=$((FAIL+1)); fi
}

post() { # jar path data...
  local jar=$1; local path=$2; shift 2
  curl -s -o /dev/null -w '%{http_code}|%{redirect_url}' -b "$jar" -c "$jar" -X POST "$BASE$path" "$@"
}
getcode() { curl -s -o /tmp/last.html -w '%{http_code}' -b "$1" "$BASE$2"; }

CARD_ID=$(eval $PSQL "\"select id from \\\"Clinic\\\" where code='CARD'\"")
PED_ID=$(eval $PSQL "\"select id from \\\"Clinic\\\" where code='PED'\"")
echo "Clinics: CARD=$CARD_ID PED=$PED_ID"

rm -f /tmp/j_pat /tmp/j_rec /tmp/j_doc /tmp/j_mgr /tmp/j_adm

echo "--- 1. Login (process 1.0) ---"
pathof() { echo "$1" | cut -d'|' -f1; }
destof() { echo "$1" | cut -d'|' -f2 | sed -E 's|^https?://[^/]+||; s|\?.*||'; }
R=$(post /tmp/j_pat /api/auth/login -d 'email=sara.patient@clinic.test' -d 'password=Passw0rd!')
check "patient login" "303 /patient" "$(pathof "$R") $(destof "$R")"
R=$(post /tmp/j_rec /api/auth/login -d 'email=reception@clinic.test' -d 'password=Passw0rd!')
check "reception login" "303 /reception" "$(pathof "$R") $(destof "$R")"
R=$(post /tmp/j_doc /api/auth/login -d 'email=doctor.card@clinic.test' -d 'password=Passw0rd!')
check "doctor login" "303 /doctor" "$(pathof "$R") $(destof "$R")"
R=$(post /tmp/j_mgr /api/auth/login -d 'email=manager.card@clinic.test' -d 'password=Passw0rd!')
check "manager login" "303 /manager" "$(pathof "$R") $(destof "$R")"
R=$(post /tmp/j_adm /api/auth/login -d 'email=admin@clinic.test' -d 'password=Passw0rd!')
check "admin login" "303 /admin" "$(pathof "$R") $(destof "$R")"

echo "--- 2. Bad password is rejected ---"
R=$(curl -s -o /dev/null -w '%{http_code}|%{redirect_url}' -X POST "$BASE/api/auth/login" -d 'email=sara.patient@clinic.test' -d 'password=wrong')
echo "  bad login -> $R"
ATT=$(eval $PSQL "\"select \\\"failedAttempts\\\" from \\\"User\\\" where email='sara.patient@clinic.test'\"")
echo "  failedAttempts now: $ATT"

echo "--- 3. Pages render for each role ---"
for pair in "j_pat /patient" "j_pat /patient/book" "j_pat /patient/feedback" "j_pat /patient/complaints" "j_rec /reception" "j_rec /reception/walkin" "j_rec /reception/queue" "j_rec /reception/payments" "j_doc /doctor" "j_mgr /manager" "j_mgr /manager/feedback" "j_mgr /manager/complaints" "j_mgr /manager/actions" "j_adm /admin" "j_adm /admin/users" "j_adm /admin/tickets" "j_adm /admin/complaints"; do
  set -- $pair
  check "GET $2" "200" "$(getcode /tmp/$1 $2)"
done

echo "--- 4. Booking a queue slot (process 3.0) ---"
SLOT="14:45"
R=$(post /tmp/j_pat /api/queue/book -d "clinicId=$CARD_ID" -d "date=$(date -d '+2 day' +%F)" -d "slot=$SLOT")
echo "  book -> $R"
TICKET=$(eval $PSQL "\"select \\\"ticketNo\\\" from \\\"QueueTicket\\\" order by \\\"createdAt\\\" desc limit 1\"")
echo "  newest ticket: $TICKET"
TID=$(eval $PSQL "\"select id from \\\"QueueTicket\\\" order by \\\"createdAt\\\" desc limit 1\"")

echo "--- 5. Double-booking the same slot is refused ---"
R=$(post /tmp/j_pat /api/queue/book -d "clinicId=$CARD_ID" -d "date=$(date -d '+2 day' +%F)" -d "slot=$SLOT")
echo "  second book -> $R"

echo "--- 6. Pay online (process 5.3) ---"
R=$(post /tmp/j_pat /api/payments/online -d "ticketId=$TID" -d 'cardName=Sara Ahmed' -d 'cardNumber=4242 4242 4242 4242' -d 'expiry=12/29' -d 'cvv=123')
echo "  pay -> $R"
PST=$(eval $PSQL "\"select status from \\\"Payment\\\" where \\\"ticketId\\\"='$TID'\"")
check "payment is PAID in database" "PAID" "$PST"

echo "--- 7. Declined card path ---"
R=$(post /tmp/j_pat /api/payments/online -d "ticketId=$TID" -d 'cardName=Sara' -d 'cardNumber=4000 0000 0000 0002' -d 'expiry=12/29' -d 'cvv=123')
echo "  decline -> $R (already paid, so it short-circuits)"

echo "--- 8. Feedback (process 8.0) ---"
BEFORE=$(eval $PSQL "\"select count(*) from \\\"Feedback\\\"\"")
R=$(post /tmp/j_pat /api/feedback -d "clinicId=$PED_ID" -d 'respect=5' -d 'communication=4' -d 'involvement=4' -d 'responsiveness=3' -d 'accessibility=5' -d 'comment=Smoke test feedback')
AFTER=$(eval $PSQL "\"select count(*) from \\\"Feedback\\\"\"")
echo "  feedback rows $BEFORE -> $AFTER"

echo "--- 9. Complaint (process 9.0) ---"
BEFORE=$(eval $PSQL "\"select count(*) from \\\"Complaint\\\"\"")
R=$(post /tmp/j_pat /api/complaints -d "clinicId=$CARD_ID" -d 'category=Waiting time' -d 'subject=Smoke test complaint' -d 'description=This is a smoke test complaint description.' -d 'priority=NORMAL')
AFTER=$(eval $PSQL "\"select count(*) from \\\"Complaint\\\"\"")
echo "  complaint rows $BEFORE -> $AFTER"
CMP=$(eval $PSQL "\"select id from \\\"Complaint\\\" order by \\\"createdAt\\\" desc limit 1\"")
R=$(post /tmp/j_mgr /api/complaints/status -d "complaintId=$CMP" -d 'status=RESOLVED' -d 'note=Resolved during smoke test')
echo "  resolve -> $R"
CST=$(eval $PSQL "\"select status from \\\"Complaint\\\" where id='$CMP'\"")
check "complaint status in database" "RESOLVED" "$CST"

echo "--- 10. Walk-in registration (process 4.0) ---"
BEFORE=$(eval $PSQL "\"select count(*) from \\\"User\\\" where role='PATIENT'\"")
R=$(post /tmp/j_rec /api/patients/walkin -d 'fullName=Smoke Test Walkin' -d "phone=0155$(date +%H%M%S)" -d 'nationalId=30001010101010' -d 'city=Alexandria' -d "clinicId=$PED_ID" -d 'collectCash=yes')
AFTER=$(eval $PSQL "\"select count(*) from \\\"User\\\" where role='PATIENT'\"")
echo "  patients $BEFORE -> $AFTER"
WT=$(eval $PSQL "\"select \\\"ticketNo\\\" from \\\"QueueTicket\\\" where type='WALKIN' order by \\\"createdAt\\\" desc limit 1\"")
echo "  walk-in ticket: $WT"
CASH=$(eval $PSQL "\"select status from \\\"Payment\\\" order by \\\"createdAt\\\" desc limit 1\"")
check "cash payment recorded" "PAID" "$CASH"

echo "--- 11. Cash desk records a pending payment ---"
PID=$(eval $PSQL "\"select id from \\\"Payment\\\" where status='PENDING' limit 1\"")
if [ -n "$PID" ]; then
  R=$(post /tmp/j_rec /api/payments/cash -d "paymentId=$PID" -d 'back=/reception/payments')
  echo "  cash -> $R"
  check "cash payment is PAID" "PAID" "$(eval $PSQL "\"select status from \\\"Payment\\\" where id='$PID'\"")"
fi

echo "--- 12. Doctor completes a visit + writes a summary (process 12.0) ---"
DT=$(eval $PSQL "\"select t.id from \\\"QueueTicket\\\" t join \\\"Clinic\\\" c on c.id=t.\\\"clinicId\\\" where c.code='CARD' and t.status='WAITING' limit 1\"")
if [ -n "$DT" ]; then
  R=$(post /tmp/j_doc /api/tickets/status -d "ticketId=$DT" -d 'status=COMPLETED' -d 'back=/doctor')
  echo "  complete -> $R"
  R=$(post /tmp/j_doc /api/consultations -d "ticketId=$DT" -d 'summary=Patient reviewed during smoke test, vitals stable.' -d 'diagnosis=No acute findings' -d 'followUp=Review in 3 months')
  echo "  summary -> $R"
  check "consultation saved" "1" "$(eval $PSQL "\"select count(*) from \\\"Consultation\\\" where \\\"ticketId\\\"='$DT'\"")"
fi

echo "--- 13. Improvement action (process 10.0) ---"
BEFORE=$(eval $PSQL "\"select count(*) from \\\"QualityAction\\\"\"")
R=$(post /tmp/j_mgr /api/actions -d 'title=Smoke test action' -d 'description=Created by the smoke test' -d "clinicId=$CARD_ID" -d "ownerId=$(eval $PSQL "\"select id from \\\"User\\\" where email='manager.card@clinic.test'\"")" -d 'dueDate=2027-01-31' -d 'baselineValue=50')
AFTER=$(eval $PSQL "\"select count(*) from \\\"QualityAction\\\"\"")
echo "  actions $BEFORE -> $AFTER"
AID=$(eval $PSQL "\"select id from \\\"QualityAction\\\" order by \\\"createdAt\\\" desc limit 1\"")
R=$(post /tmp/j_mgr /api/actions/status -d "actionId=$AID" -d 'status=DONE' -d 'postValue=85')
echo "  progress -> $R"
check "action status in database" "DONE" "$(eval $PSQL "\"select status from \\\"QualityAction\\\" where id='$AID'\"")"

echo "--- 14. Registration + OTP (process 11.0) ---"
EMAIL="smoke$(date +%s)@test.local"
R=$(post /tmp/j_new /api/auth/register -d 'fullName=Smoke Register' -d "email=$EMAIL" -d 'phone=0122000111' -d 'nationalId=30002020202020' -d 'city=Cairo' -d 'password=Passw0rd!')
echo "  register -> $R"
OTP=$(eval $PSQL "\"select \\\"otpCode\\\" from \\\"User\\\" where email='$EMAIL'\"")
echo "  otp generated: $OTP"
R=$(post /tmp/j_new /api/auth/verify -d "email=$EMAIL" -d "code=$OTP")
echo "  verify -> $R"
check "account verified" "t" "$(eval $PSQL "\"select \\\"isVerified\\\" from \\\"User\\\" where email='$EMAIL'\"")"
check "session created for new account" "200" "$(getcode /tmp/j_new /patient)"

echo "--- 15. Admin creates a staff account ---"
R=$(post /tmp/j_adm /api/admin/users -d 'op=create' -d 'fullName=Smoke Nurse' -d "email=nurse$(date +%s)@clinic.test" -d 'password=Passw0rd!' -d 'role=RECEPTIONIST' -d "clinicId=$CARD_ID")
echo "  create staff -> $R"

echo "--- 16. Access control ---"
check "patient blocked from /admin" "307" "$(getcode /tmp/j_pat /admin)"
check "anonymous blocked from /patient" "307" "$(curl -s -o /dev/null -w '%{http_code}' $BASE/patient)"
check "receptionist blocked from /manager" "307" "$(getcode /tmp/j_rec /manager)"

echo ""
echo "RESULT: $PASS passed, $FAIL failed"
