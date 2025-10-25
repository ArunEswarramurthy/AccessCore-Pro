@echo off
echo Fixing Testcodding database completely...

echo Step 1: Dropping existing database...
mysql -u root -p12345 -e "DROP DATABASE IF EXISTS Testcodding;"

echo Step 2: Creating fresh database...
mysql -u root -p12345 -e "CREATE DATABASE Testcodding;"

echo Step 3: Initializing database tables...
cd backend
npm run init-db

echo Step 4: Setting up sample data...
npm run setup-data

echo Database fix complete!
pause