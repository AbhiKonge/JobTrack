import assert from 'node:assert/strict';
import { after, before, test } from 'node:test';
import dotenv from 'dotenv';
import mongoose from 'mongoose';
import { fileURLToPath } from 'node:url';
import app from '../src/app.js';
import ApplicationActivity from '../src/models/ApplicationActivity.js';
import JobApplication from '../src/models/JobApplication.js';
import User from '../src/models/User.js';

const testEnvPath = fileURLToPath(new URL('../.env.test', import.meta.url));
const testEnv = dotenv.config({ path: testEnvPath, override: true });
if (testEnv.error) {
  throw new Error('Could not load backend/.env.test. Create it and set MONGODB_TEST_URI.');
}

const testUri = process.env.MONGODB_TEST_URI;
if (!testUri) {
  throw new Error('Set MONGODB_TEST_URI to a dedicated MongoDB test database before running backend tests.');
}
const databaseName = decodeURIComponent(new URL(testUri).pathname.slice(1));
if (!/(?:^|[_-])test(?:$|[_-])/i.test(databaseName)) {
  throw new Error('MONGODB_TEST_URI must use a database name containing "test".');
}

let server;
let baseUrl;
const applicationIds = [];
let authCookie;
let testUserId;
let secondAuthCookie;
let secondTestUserId;

before(async () => {
  await mongoose.connect(testUri);

  server = app.listen(0);
  await new Promise((resolve) => server.once('listening', resolve));
  baseUrl = `http://127.0.0.1:${server.address().port}`;

  const response = await fetch(`${baseUrl}/api/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      name: 'Activity Test User',
      email: `activity-test-${Date.now()}@example.com`,
      password: 'ActivityTest123!',
    }),
  });

    const secondResponse = await fetch(`${baseUrl}/api/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      name: 'Second Activity Test User',
      email: `activity-test-second-${Date.now()}@example.com`,
      password: 'ActivityTest123!',
    }),
  });

  assert.equal(secondResponse.status, 201);

  const secondPayload = await secondResponse.json();
  secondTestUserId = secondPayload.user.id;
  secondAuthCookie = secondResponse.headers.get('set-cookie').split(';')[0];

  assert.equal(response.status, 201);

  const payload = await response.json();
  testUserId = payload.user.id;
  authCookie = response.headers.get('set-cookie').split(';')[0];
});

after(async () => {
  if (server) {
    await new Promise((resolve, reject) => {
      server.close((error) => error ? reject(error) : resolve());
    });
  }

  if (applicationIds.length > 0) {
    await Promise.all([
      ApplicationActivity.deleteMany({ applicationId: { $in: applicationIds } }),
      JobApplication.deleteMany({ _id: { $in: applicationIds } }),
    ]);
  }

  if (testUserId) {
    await User.deleteOne({ _id: testUserId });
  }

    if (secondTestUserId) {
    await User.deleteOne({ _id: secondTestUserId });
  }

  await mongoose.disconnect();
});

async function request(path, options, cookie = authCookie) {
  const response = await fetch(`${baseUrl}${path}`, {
    ...options,
    headers: {
      ...(options?.body ? { 'Content-Type': 'application/json' } : {}),
      Cookie: cookie,
      ...options?.headers,
    },
  });

  return { response, payload: await response.json() };
}

test('application create, update, and delete persist readable activity events', async () => {
  const { response: createResponse, payload: createdPayload } = await request('/api/applications', {
    method: 'POST',
    body: JSON.stringify({
      companyName: 'Activity Test Co',
      jobTitle: 'Software Engineer',
      applicationDate: '2026-12-18',
      status: 'Applied',
    }),
  });
  assert.equal(createResponse.status, 201);
  const application = createdPayload.application;
  applicationIds.push(application._id);

  const { response: updateResponse } = await request(`/api/applications/${application._id}`, {
    method: 'PATCH',
    body: JSON.stringify({ status: 'Interview' }),
  });
  assert.equal(updateResponse.status, 200);

  const { response: deleteResponse } = await request(`/api/applications/${application._id}`, {
    method: 'DELETE',
  });
  assert.equal(deleteResponse.status, 200);

  const { response: activityResponse, payload } = await request(
    `/api/activities?applicationId=${application._id}&page=1&limit=10`,
  );
  assert.equal(activityResponse.status, 200);
  assert.deepEqual(payload.activities.map((activity) => activity.activityType), [
    'deleted',
    'updated',
    'created',
  ]);
  assert.ok(payload.activities.every((activity) =>
    activity.companyName === 'Activity Test Co' && activity.jobTitle === 'Software Engineer'
      && activity.occurredAt,
  ));
  assert.equal(payload.pagination.total, 3);

  const persistedEvents = await ApplicationActivity.find({ applicationId: application._id });
  assert.equal(persistedEvents.length, 3);
  assert.equal(await JobApplication.exists({ _id: application._id }), null);
});

test('activity pagination and query parameters are validated', async () => {
  const { response: invalidPage } = await request('/api/activities?page=0');
  assert.equal(invalidPage.status, 400);

  const { response: invalidLimit } = await request('/api/activities?limit=101');
  assert.equal(invalidLimit.status, 400);

  const { response: invalidApplicationId } = await request('/api/activities?applicationId=invalid');
  assert.equal(invalidApplicationId.status, 400);
});

test('users cannot access or modify another user applications', async () => {
  const { response: createResponse, payload } = await request('/api/applications', {
    method: 'POST',
    body: JSON.stringify({
      companyName: 'Private Company',
      jobTitle: 'Backend Developer',
      applicationDate: '2026-12-18',
      status: 'Applied',
    }),
  });

  assert.equal(createResponse.status, 201);

  const applicationId = payload.application._id;
  applicationIds.push(applicationId);

  // Second user cannot view the first user's application.
  const { response: getResponse } = await request(
    `/api/applications/${applicationId}`,
    { method: 'GET' },
    secondAuthCookie,
  );
  assert.equal(getResponse.status, 404);

  // Second user cannot update the first user's application.
  const { response: updateResponse } = await request(
    `/api/applications/${applicationId}`,
    {
      method: 'PATCH',
      body: JSON.stringify({ status: 'Offer' }),
    },
    secondAuthCookie,
  );
  assert.equal(updateResponse.status, 404);

  // Second user cannot delete the first user's application.
  const { response: deleteResponse } = await request(
    `/api/applications/${applicationId}`,
    { method: 'DELETE' },
    secondAuthCookie,
  );
  assert.equal(deleteResponse.status, 404);

  // First user's application must still exist.
  assert.ok(await JobApplication.exists({
    _id: applicationId,
    user: testUserId,
  }));
});

test('application lists only return records belonging to the authenticated user', async () => {
  const { response: createResponse, payload } = await request('/api/applications', {
    method: 'POST',
    body: JSON.stringify({
      companyName: 'Account One Private Co',
      jobTitle: 'Java Developer',
      applicationDate: '2026-12-18',
      status: 'Applied',
    }),
  });

  assert.equal(createResponse.status, 201);

  const applicationId = payload.application._id;
  applicationIds.push(applicationId);

  const { response: firstResponse, payload: firstPayload } =
    await request('/api/applications');

  assert.equal(firstResponse.status, 200);
  assert.ok(firstPayload.applications.some(
    (application) => application._id === applicationId,
  ));

  const { response: secondResponse, payload: secondPayload } =
    await request('/api/applications', {}, secondAuthCookie);

  assert.equal(secondResponse.status, 200);
  assert.ok(!secondPayload.applications.some(
    (application) => application._id === applicationId,
  ));
});

test('activity history only returns records belonging to the authenticated user', async () => {
  // Account 1 creates an application, which generates an activity event.
  const { response: createResponse, payload: createPayload } = await request(
    '/api/applications',
    {
      method: 'POST',
      body: JSON.stringify({
        companyName: 'Private Activity Company',
        jobTitle: 'Full Stack Developer',
        applicationDate: '2026-12-18',
        status: 'Applied',
      }),
    },
  );

  assert.equal(createResponse.status, 201);

  const applicationId = createPayload.application._id;
  applicationIds.push(applicationId);

  // Account 1 can see its own activity.
  const { response: firstResponse, payload: firstPayload } =
    await request(`/api/activities?applicationId=${applicationId}`);

  assert.equal(firstResponse.status, 200);
  assert.ok(firstPayload.activities.length > 0);

  // Account 2 cannot see Account 1's activity.
  const { response: secondResponse, payload: secondPayload } =
    await request(
      `/api/activities?applicationId=${applicationId}`,
      {},
      secondAuthCookie,
    );

  assert.equal(secondResponse.status, 200);
  assert.equal(secondPayload.activities.length, 0);
});

test('users cannot inject ownership fields when creating or updating applications', async () => {
  const { response: createResponse, payload } = await request(
    '/api/applications',
    {
      method: 'POST',
      body: JSON.stringify({
        companyName: 'Ownership Security Test',
        jobTitle: 'Developer',
        applicationDate: '2026-12-18',
        status: 'Applied',
        user: secondTestUserId,
      }),
    },
  );

  assert.equal(createResponse.status, 400);

  // Create a valid application owned by Account 1.
  const { response: validResponse, payload: validPayload } = await request(
    '/api/applications',
    {
      method: 'POST',
      body: JSON.stringify({
        companyName: 'Valid Ownership Test',
        jobTitle: 'Developer',
        applicationDate: '2026-12-18',
        status: 'Applied',
      }),
    },
  );

  assert.equal(validResponse.status, 201);

  const applicationId = validPayload.application._id;
  applicationIds.push(applicationId);

  // Attempt to change its owner.
  const { response: updateResponse } = await request(
    `/api/applications/${applicationId}`,
    {
      method: 'PATCH',
      body: JSON.stringify({
        user: secondTestUserId,
      }),
    },
  );

  assert.equal(updateResponse.status, 400);

  // Verify ownership is unchanged.
  const application = await JobApplication.findById(applicationId);
  assert.equal(application.user.toString(), testUserId);
});