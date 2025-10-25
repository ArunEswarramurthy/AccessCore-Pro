@echo off
echo 🔍 Validating and fixing student data...
cd backend
node scripts/maintenance/validate-student-data.js
echo ✅ Student data validation complete
pause