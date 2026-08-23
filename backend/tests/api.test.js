/**
 * Automated Verification Script for FitZone Express & Mongoose API
 * Tests Tasks 1-5 requirements: Endpoints, Middlewares, Validation, Population, and Guard
 */

const BASE_URL = 'http://localhost:5000/api/v1';

async function runTests() {
  console.log('🧪 Starting FitZone API Automated Verification Suite...\n');
  let token = null;
  let memberId = null;
  let trainerId = null;
  let createdBookingId = null;
  let passedCount = 0;
  let failedCount = 0;

  const assert = (condition, testName, details = '') => {
    if (condition) {
      console.log(`  ✅ PASS: ${testName}`);
      passedCount++;
    } else {
      console.error(`  ❌ FAIL: ${testName} ${details ? `(${details})` : ''}`);
      failedCount++;
    }
  };

  try {
    // 1. Health Check
    console.log('--- 1. Testing Health Check Endpoint ---');
    const healthRes = await fetch(`${BASE_URL}/health`);
    const healthData = await healthRes.json();
    assert(healthRes.status === 200 && healthData.status === 'online', 'GET /api/v1/health returns 200 OK');

    // 2. Public Trainers Listing (Task 3 & 4)
    console.log('\n--- 2. Testing Public Trainer Endpoints (Task 3) ---');
    const trainersRes = await fetch(`${BASE_URL}/trainers`);
    const trainersData = await trainersRes.json();
    assert(trainersRes.status === 200, 'GET /api/v1/trainers returns HTTP 200');
    assert(Array.isArray(trainersData.trainers) && trainersData.trainers.length > 0, 'Returns array of seeded trainers');
    
    // Pick an available trainer for booking tests
    const availableTrainer = trainersData.trainers.find(t => t.available);
    trainerId = availableTrainer?._id;
    console.log(`    Selected Trainer: ${availableTrainer?.name} (${availableTrainer?.specialization}) [ID: ${trainerId}]`);

    // 3. Auth Guard Protection on Protected Route (Task 3)
    console.log('\n--- 3. Testing AuthGuard Middleware Protection (Task 3) ---');
    const unauthRes = await fetch(`${BASE_URL}/bookings/my`);
    assert(unauthRes.status === 401, 'GET /api/v1/bookings/my without Bearer token returns HTTP 401');

    // 4. Member Login (Task 3)
    console.log('\n--- 4. Testing Member Authentication (Task 3) ---');
    const loginRes = await fetch(`${BASE_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: 'alex@fitzone.com',
        password: 'password123'
      })
    });
    const loginData = await loginRes.json();
    assert(loginRes.status === 200 && loginData.token, 'POST /api/v1/auth/login authenticates member and returns JWT');
    token = loginData.token;
    memberId = loginData.member?._id;
    assert(loginData.member?.membershipType === 'premium', 'Member membershipType is populated correctly');

    // 5. Schema Validation Failure Demonstration (Task 5 requirement)
    console.log('\n--- 5. Testing Mongoose Schema Validation Failures (Task 5) ---');
    const invalidBookingRes = await fetch(`${BASE_URL}/bookings`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify({
        // Missing className, date, timeSlot to trigger Mongoose ValidationError
        trainerId
      })
    });
    const invalidBookingData = await invalidBookingRes.json();
    assert(invalidBookingRes.status === 400, 'POST /api/v1/bookings with missing required fields returns HTTP 400');
    assert(invalidBookingData.message === 'Schema Validation Failed', 'Returns structured validation error message');
    assert(Array.isArray(invalidBookingData.errors) && invalidBookingData.errors.length > 0, 'Mapped Object.values(err.errors) to plain array messages');
    console.log(`    Validation errors caught cleanly:`, invalidBookingData.errors);

    // 6. Successful Booking Creation (Task 3 & 5)
    console.log('\n--- 6. Testing Class Booking Creation (Task 3 & 5) ---');
    const validBookingRes = await fetch(`${BASE_URL}/bookings`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify({
        trainerId,
        className: 'Metabolic Inferno HIIT',
        date: '2026-08-30',
        timeSlot: '07:00 AM - 08:00 AM',
        notes: 'Automated verification test booking'
      })
    });
    const validBookingData = await validBookingRes.json();
    assert(validBookingRes.status === 201, 'POST /api/v1/bookings returns HTTP 201 Created');
    assert(validBookingData.booking?._id, 'Booking saved to MongoDB with generated ObjectId');
    assert(validBookingData.booking?.status === 'booked', 'Default status is "booked"');
    createdBookingId = validBookingData.booking?._id;

    // 7. Get My Bookings with Mongoose Populate (Task 3 & 5)
    console.log('\n--- 7. Testing GET /api/v1/bookings/my & Population (Task 5) ---');
    const myBookingsRes = await fetch(`${BASE_URL}/bookings/my`, {
      headers: { 'Authorization': `Bearer ${token}` }
    });
    const myBookingsData = await myBookingsRes.json();
    assert(myBookingsRes.status === 200, 'GET /api/v1/bookings/my returns HTTP 200');
    assert(Array.isArray(myBookingsData.bookings) && myBookingsData.bookings.length > 0, 'Returns member bookings list');
    
    // Check Mongoose population requirements: memberId ('name email') and trainerId ('name specialization')
    const sampleBooking = myBookingsData.bookings[0];
    assert(sampleBooking.memberId?.name && sampleBooking.memberId?.email, 'memberId is populated with name and email');
    assert(sampleBooking.trainerId?.name && sampleBooking.trainerId?.specialization, 'trainerId is populated with name and specialization');
    console.log(`    Populated sample: [Member: ${sampleBooking.memberId?.name}] [Trainer: ${sampleBooking.trainerId?.name} - ${sampleBooking.trainerId?.specialization}]`);

    // 8. Update Booking Status (Task 3)
    console.log('\n--- 8. Testing PATCH /api/v1/bookings/:id/status (Task 3) ---');
    const updateRes = await fetch(`${BASE_URL}/bookings/${createdBookingId}/status`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify({ status: 'attended' })
    });
    const updateData = await updateRes.json();
    assert(updateRes.status === 200, 'PATCH /api/v1/bookings/:id/status returns HTTP 200');
    assert(updateData.booking?.status === 'attended', 'Booking status transitioned to "attended"');

    // 9. Admin Stats Endpoint
    console.log('\n--- 9. Testing Admin Endpoints ---');
    // Admin login
    const adminLoginRes = await fetch(`${BASE_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'admin@fitzone.com', password: 'password123' })
    });
    const adminLoginData = await adminLoginRes.json();
    const adminToken = adminLoginData.token;

    const statsRes = await fetch(`${BASE_URL}/admin/stats`, {
      headers: { 'Authorization': `Bearer ${adminToken}` }
    });
    const statsData = await statsRes.json();
    assert(statsRes.status === 200, 'GET /api/v1/admin/stats returns HTTP 200 for admin');
    assert(statsData.stats?.totalMembers >= 3, 'Stats aggregates total members');

    // Summary
    console.log('\n=============================================');
    console.log(`🎯 Test Results: ${passedCount} PASSED | ${failedCount} FAILED`);
    console.log('=============================================\n');

    if (failedCount > 0) {
      process.exit(1);
    }
  } catch (error) {
    console.error('💥 Test suite execution error:', error);
    process.exit(1);
  }
}

// Execute tests
runTests();
