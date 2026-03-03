#!/bin/bash

# NestJS 2FA Testing Script
# This script demonstrates the complete 2FA flow

BASE_URL="http://localhost:3000"
EMAIL="test@example.com"
PASSWORD="Test123456!"

echo "==================================="
echo "NestJS 2FA Authentication Test"
echo "==================================="
echo ""

# 1. Register User
echo "1. Registering new user..."
REGISTER_RESPONSE=$(curl -s -X POST "$BASE_URL/auth/register" \
  -H "Content-Type: application/json" \
  -d "{\"email\":\"$EMAIL\",\"password\":\"$PASSWORD\"}")
echo "Response: $REGISTER_RESPONSE"
echo ""

# 2. Login
echo "2. Logging in..."
LOGIN_RESPONSE=$(curl -s -X POST "$BASE_URL/auth/login" \
  -H "Content-Type: application/json" \
  -d "{\"email\":\"$EMAIL\",\"password\":\"$PASSWORD\"}")
echo "Response: $LOGIN_RESPONSE"
echo ""

# Extract access token
ACCESS_TOKEN=$(echo $LOGIN_RESPONSE | grep -o '"access_token":"[^"]*' | cut -d'"' -f4)
echo "Access Token: $ACCESS_TOKEN"
echo ""

# 3. Setup 2FA
echo "3. Setting up 2FA (generating QR code)..."
SETUP_RESPONSE=$(curl -s -X POST "$BASE_URL/2fa/setup" \
  -H "Authorization: Bearer $ACCESS_TOKEN")
echo "Response: $SETUP_RESPONSE"
echo ""

echo "==================================="
echo "MANUAL STEP REQUIRED:"
echo "1. Scan the QR code from the above response with your authenticator app"
echo "2. Or manually enter the secret shown above"
echo "3. Get the 6-digit code from your app"
echo ""
read -p "Enter the 6-digit code from your authenticator app: " CODE
echo ""

# 4. Enable 2FA
echo "4. Enabling 2FA with code: $CODE"
ENABLE_RESPONSE=$(curl -s -X POST "$BASE_URL/2fa/enable" \
  -H "Authorization: Bearer $ACCESS_TOKEN" \
  -H "Content-Type: application/json" \
  -d "{\"token\":\"$CODE\"}")
echo "Response: $ENABLE_RESPONSE"
echo ""

# 5. Login again (with 2FA enabled)
echo "5. Logging in again (2FA is now enabled)..."
LOGIN2_RESPONSE=$(curl -s -X POST "$BASE_URL/auth/login" \
  -H "Content-Type: application/json" \
  -d "{\"email\":\"$EMAIL\",\"password\":\"$PASSWORD\"}")
echo "Response: $LOGIN2_RESPONSE"
echo ""

# Extract temp token
TEMP_TOKEN=$(echo $LOGIN2_RESPONSE | grep -o '"tempToken":"[^"]*' | cut -d'"' -f4)
echo "Temp Token: $TEMP_TOKEN"
echo ""

echo "==================================="
read -p "Enter the current 6-digit code from your authenticator app: " CODE2
echo ""

# 6. Verify 2FA
echo "6. Verifying 2FA code: $CODE2"
VERIFY_RESPONSE=$(curl -s -X POST "$BASE_URL/auth/verify-2fa" \
  -H "Authorization: Bearer $TEMP_TOKEN" \
  -H "Content-Type: application/json" \
  -d "{\"token\":\"$CODE2\"}")
echo "Response: $VERIFY_RESPONSE"
echo ""

# Extract final access token
FINAL_TOKEN=$(echo $VERIFY_RESPONSE | grep -o '"access_token":"[^"]*' | cut -d'"' -f4)
echo "Final Access Token: $FINAL_TOKEN"
echo ""

# 7. Get Profile
echo "7. Getting user profile..."
PROFILE_RESPONSE=$(curl -s -X POST "$BASE_URL/auth/profile" \
  -H "Authorization: Bearer $FINAL_TOKEN")
echo "Response: $PROFILE_RESPONSE"
echo ""

# 8. Check 2FA Status
echo "8. Checking 2FA status..."
STATUS_RESPONSE=$(curl -s -X POST "$BASE_URL/2fa/status" \
  -H "Authorization: Bearer $FINAL_TOKEN")
echo "Response: $STATUS_RESPONSE"
echo ""

echo "==================================="
echo "Test completed successfully!"
echo "==================================="
