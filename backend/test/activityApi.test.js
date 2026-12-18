import assert from 'node:assert/strict';
import { after, before, test } from 'node:test';
import dotenv from 'dotenv';
import mongoose from 'mongoose';
import { fileURLToPath } from 'node:url';
import app from '../src/app.js';
import ApplicationActivity from '../src/models/ApplicationActivity.js';
import JobApplication from '../src/models/JobApplication.js';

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

before(async () => {
  await mongoose.connect(testUri);
  server = app.listen(0);
  await new Promise((resolve) => server.once('listening', resolve));
  baseUrl = `http://127.0.0.1:${server.address().port}`;
});

after(async () => {
  if (applicationIds.length > 0) {
    await Promise.all([
      ApplicationActivity.deleteMany({ applicationId: { $in: applicationIds } }),
      JobApplication.deleteMany({ _id: { $in: applicationIds } }),
    ]);
  }
  if (server) await new Promise((resolve, reject) => server.close((error) => error ? reject(error) : resolve()));
  await mongoose.disconnect();
});

async function request(path, options) {
  const response = await fetch(`${baseUrl}${path}`, {
    ...options,
    headers: {
      ...(options?.body ? { 'Content-Type': 'application/json' } : {}),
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
