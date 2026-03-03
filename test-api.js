/**
 * Test script for 2FA API using Node.js
 * Run with: node test-api.js
 */

const https = require('http');

const BASE_URL = 'http://localhost:3000';
const EMAIL = 'test@example.com';
const PASSWORD = 'Test123456!';

async function request(method, path, data = null, token = null) {
  return new Promise((resolve, reject) => {
    const url = new URL(BASE_URL + path);
    const options = {
      hostname: url.hostname,
      port: url.port || 3000,
      path: url.pathname,
      method: method,
      headers: {
        'Content-Type': 'application/json',
      },
    };

    if (token) {
      options.headers['Authorization'] = `Bearer ${token}`;
    }

    const req = https.request(options, (res) => {
      let body = '';
      res.on('data', (chunk) => (body += chunk));
      res.on('end', () => {
        try {
          resolve(JSON.parse(body));
        } catch (e) {
          resolve(body);
        }
      });
    });

    req.on('error', reject);

    if (data) {
      req.write(JSON.stringify(data));
    }

    req.end();
  });
}

async function main() {
  console.log('===================================');
  console.log('NestJS 2FA Authentication Test');
  console.log('===================================\n');

  try {
    // 1. Register
    console.log('1. Registering user...');
    const registerRes = await request('POST', '/auth/register', {
      email: EMAIL,
      password: PASSWORD,
    });
    console.log('Response:', JSON.stringify(registerRes, null, 2));
    console.log('');

    // 2. Login
    console.log('2. Logging in...');
    const loginRes = await request('POST', '/auth/login', {
      email: EMAIL,
      password: PASSWORD,
    });
    console.log('Response:', JSON.stringify(loginRes, null, 2));
    const accessToken = loginRes.access_token;
    console.log('Access Token:', accessToken);
    console.log('');

    // 3. Setup 2FA
    console.log('3. Setting up 2FA...');
    const setupRes = await request('POST', '/2fa/setup', null, accessToken);
    console.log('Response:', JSON.stringify(setupRes, null, 2));
    console.log('');
    console.log('IMPORTANT: Scan the QR code above with your authenticator app!');
    console.log('Secret:', setupRes.secret);
    console.log('');

    console.log('===================================');
    console.log('NEXT STEPS:');
    console.log('1. Scan the QR code with your authenticator app');
    console.log('2. Get the 6-digit code from the app');
    console.log('3. Use the following commands to continue:');
    console.log('');
    console.log(`curl -X POST ${BASE_URL}/2fa/enable \\`);
    console.log(`  -H "Authorization: Bearer ${accessToken}" \\`);
    console.log(`  -H "Content-Type: application/json" \\`);
    console.log(`  -d '{"token":"YOUR_6_DIGIT_CODE"}'`);
    console.log('===================================');

  } catch (error) {
    console.error('Error:', error.message);
  }
}

main();
