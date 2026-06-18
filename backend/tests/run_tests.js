const path = require('path');

const PORT = 5099;
process.env.PORT = PORT.toString();
process.env.JWT_SECRET = 'test_secret_for_akbhuker';

// Remove env vars to ensure we use SQLite for tests
delete process.env.DB_HOST;
process.env.NODE_ENV = 'test';

console.log('Starting integration test runner...');

// Start the server in the same process
const { closeServer } = require('../server');
const { closeDb } = require('../config/db');

// Helper to wait
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function runTests() {
  // Give the server 3 seconds to spin up and initialize sqlite DB
  await sleep(3000);

  const baseUrl = `http://127.0.0.1:${PORT}`;
  let token = '';

  try {
    // 1. Health check
    console.log('\n--- Test 1: Health Check ---');
    const healthRes = await fetch(`${baseUrl}/health`);
    const healthData = await healthRes.json();
    if (healthRes.status !== 200 || healthData.status !== 'OK') {
      throw new Error(`Health check failed: ${JSON.stringify(healthData)}`);
    }
    console.log('✓ Health check passed');

    // 2. Authentication Login (Admin)
    console.log('\n--- Test 2: Admin Login ---');
    const loginRes = await fetch(`${baseUrl}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'admin@akbhuker.com', password: 'admin123' })
    });
    const loginData = await loginRes.json();
    if (loginRes.status !== 200 || !loginData.token) {
      throw new Error(`Admin login failed: ${JSON.stringify(loginData)}`);
    }
    token = loginData.token;
    console.log(`✓ Admin login passed (User: ${loginData.user.name}, Role: ${loginData.user.role})`);

    // 3. GET /me (Verify session)
    console.log('\n--- Test 3: Get User Details ---');
    const meRes = await fetch(`${baseUrl}/api/auth/me`, {
      headers: { 'Authorization': `Bearer ${token}` }
    });
    const meData = await meRes.json();
    if (meRes.status !== 200 || meData.user.email !== 'admin@akbhuker.com') {
      throw new Error(`Get Profile failed: ${JSON.stringify(meData)}`);
    }
    console.log(`✓ User profile verification passed`);

    // 4. GET /api/projects
    console.log('\n--- Test 4: Get Projects List ---');
    const projectsRes = await fetch(`${baseUrl}/api/projects`, {
      headers: { 'Authorization': `Bearer ${token}` }
    });
    const projectsData = await projectsRes.json();
    if (projectsRes.status !== 200 || !Array.isArray(projectsData.projects)) {
      throw new Error(`Fetch projects list failed: ${JSON.stringify(projectsData)}`);
    }
    console.log(`✓ Fetch projects list passed (Found ${projectsData.projects.length} projects)`);

    // 5. POST /api/projects (Create project)
    console.log('\n--- Test 5: Create Project Brief ---');
    const createRes = await fetch(`${baseUrl}/api/projects`, {
      method: 'POST',
      headers: { 
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify({
        client_id: 1,
        project_name: 'Test Film Orchestral Track',
        project_type: 'Film',
        genre: 'Cinematic Ambient',
        budget: 5000.00,
        revision_rounds: 3
      })
    });
    const createData = await createRes.json();
    if (createRes.status !== 201 || !createData.project_id) {
      throw new Error(`Create project failed: ${JSON.stringify(createData)}`);
    }
    const newProjectId = createData.project_id;
    console.log(`✓ Create project brief passed (New ID: ${newProjectId})`);

    // 6. PATCH /api/projects/:id/status (Transition workflow)
    console.log('\n--- Test 6: Update Project Status ---');
    const statusRes = await fetch(`${baseUrl}/api/projects/${newProjectId}/status`, {
      method: 'PATCH',
      headers: { 
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify({ status: 'In Progress' })
    });
    const statusData = await statusRes.json();
    if (statusRes.status !== 200) {
      throw new Error(`Status update failed: ${JSON.stringify(statusData)}`);
    }
    console.log('✓ Project status transition passed');

    // 7. GET /api/dashboard/summary
    console.log('\n--- Test 7: Fetch Dashboard Stats ---');
    const dashRes = await fetch(`${baseUrl}/api/dashboard/summary`, {
      headers: { 'Authorization': `Bearer ${token}` }
    });
    const dashData = await dashRes.json();
    if (dashRes.status !== 200 || !dashData.summary) {
      throw new Error(`Fetch dashboard summary failed: ${JSON.stringify(dashData)}`);
    }
    console.log(`✓ Dashboard summary verification passed (Total projects in system: ${dashData.summary.totalProjects})`);

    // 8. GET /api/reports/summary
    console.log('\n--- Test 8: Fetch Analytics Report Summary ---');
    const reportRes = await fetch(`${baseUrl}/api/reports/summary`, {
      headers: { 'Authorization': `Bearer ${token}` }
    });
    const reportData = await reportRes.json();
    if (reportRes.status !== 200 || !reportData.statusDistribution) {
      throw new Error(`Fetch reports summary failed: ${JSON.stringify(reportData)}`);
    }
    console.log('✓ Reports stats summary passed');

    console.log('\n=======================================');
    console.log('ALL INTEGRATION TESTS PASSED SUCCESSFULLY!');
    console.log('=======================================');
    await cleanExit(0);
  } catch (err) {
    console.error('\n❌ TEST RUNNER ERROR:', err.message);
    await cleanExit(1);
  }
}

async function cleanExit(code) {
  console.log('Closing server and database connection...');
  await closeServer();
  await closeDb();
  if (code !== 0) {
    process.exit(code);
  }
}

runTests();
