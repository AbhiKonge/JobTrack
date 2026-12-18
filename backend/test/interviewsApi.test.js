import assert from 'node:assert/strict';
import { after, before, test } from 'node:test';
import dotenv from 'dotenv';
import mongoose from 'mongoose';
import { fileURLToPath } from 'node:url';
import app from '../src/app.js';
import ApplicationActivity from '../src/models/ApplicationActivity.js';
import Interview from '../src/models/Interview.js';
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
      Interview.deleteMany({ application: { $in: applicationIds } }),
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

test('interviews support create, view, ordered listing, update, deletion, and application cascade', async () => {
  const { response: applicationResponse, payload: applicationPayload } = await request('/api/applications', {
    method: 'POST',
    body: JSON.stringify({
      companyName: 'Interview Test Co',
      jobTitle: 'Product Designer',
      applicationDate: '2026-12-18',
      status: 'Applied',
    }),
  });
  assert.equal(applicationResponse.status, 201);
  const application = applicationPayload.application;
  applicationIds.push(application._id);

  const earlierDate = new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString();
  const laterDate = new Date(Date.now() + 48 * 60 * 60 * 1000).toISOString();
  const { response: laterResponse, payload: laterPayload } = await request('/api/interviews', {
    method: 'POST',
    body: JSON.stringify({
      applicationId: application._id,
      scheduledAt: laterDate,
      type: 'Video Call',
      notes: 'Portfolio review',
    }),
  });
  assert.equal(laterResponse.status, 201);
  const laterInterview = laterPayload.interview;
  assert.equal(laterInterview.application.companyName, 'Interview Test Co');

  const { response: earlierResponse, payload: earlierPayload } = await request('/api/interviews', {
    method: 'POST',
    body: JSON.stringify({
      applicationId: application._id,
      scheduledAt: earlierDate,
      type: 'Phone Call',
    }),
  });
  assert.equal(earlierResponse.status, 201);
  const earlierInterview = earlierPayload.interview;

  const query = `?applicationId=${application._id}&upcoming=true`;
  const { response: listResponse, payload: listPayload } = await request(`/api/interviews${query}`);
  assert.equal(listResponse.status, 200);
  assert.deepEqual(listPayload.interviews.map((interview) => interview._id), [
    earlierInterview._id,
    laterInterview._id,
  ]);

  const { response: detailResponse, payload: detailPayload } = await request(
    `/api/interviews/${earlierInterview._id}`,
  );
  assert.equal(detailResponse.status, 200);
  assert.equal(detailPayload.interview.type, 'Phone Call');
  assert.equal(detailPayload.interview.application.jobTitle, 'Product Designer');

  const { response: updateResponse, payload: updatePayload } = await request(
    `/api/interviews/${earlierInterview._id}`,
    {
      method: 'PATCH',
      body: JSON.stringify({ type: 'In-person', notes: 'Meet at reception.' }),
    },
  );
  assert.equal(updateResponse.status, 200);
  assert.equal(updatePayload.interview.type, 'In-person');
  assert.equal(updatePayload.interview.notes, 'Meet at reception.');

  const { response: deleteResponse } = await request(`/api/interviews/${earlierInterview._id}`, {
    method: 'DELETE',
  });
  assert.equal(deleteResponse.status, 200);
  const { response: deletedResponse } = await request(`/api/interviews/${earlierInterview._id}`);
  assert.equal(deletedResponse.status, 404);

  const { response: invalidTypeResponse } = await request('/api/interviews', {
    method: 'POST',
    body: JSON.stringify({
      applicationId: application._id,
      scheduledAt: laterDate,
      type: 'Recruiter screen',
    }),
  });
  assert.equal(invalidTypeResponse.status, 400);

  const { response: appDeleteResponse } = await request(`/api/applications/${application._id}`, {
    method: 'DELETE',
  });
  assert.equal(appDeleteResponse.status, 200);
  assert.equal(await Interview.exists({ _id: laterInterview._id }), null);
  assert.equal(await JobApplication.exists({ _id: application._id }), null);

  const { response: remainingResponse, payload: remainingPayload } = await request(
    `/api/interviews?applicationId=${application._id}`,
  );
  assert.equal(remainingResponse.status, 200);
  assert.deepEqual(remainingPayload.interviews, []);

  const { payload: activityPayload } = await request(`/api/activities?applicationId=${application._id}`);
  assert.ok(activityPayload.activities.some((activity) =>
    activity.activityType === 'deleted'
      && activity.companyName === 'Interview Test Co'
      && activity.jobTitle === 'Product Designer',
  ));
});

test('interview filters and request fields are validated', async () => {
  const { response: missingApplication } = await request('/api/interviews', {
    method: 'POST',
    body: JSON.stringify({
      scheduledAt: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
      type: 'Video Call',
    }),
  });
  assert.equal(missingApplication.status, 400);

  const { response: invalidApplicationId } = await request('/api/interviews?applicationId=invalid');
  assert.equal(invalidApplicationId.status, 400);

  const { response: invalidRange } = await request('/api/interviews?from=2026-12-20&to=2026-12-19');
  assert.equal(invalidRange.status, 400);

  const { response: invalidUpcoming } = await request('/api/interviews?upcoming=yes');
  assert.equal(invalidUpcoming.status, 400);
});
