import assert from 'node:assert/strict';
import { after, before, test } from 'node:test';
import dotenv from 'dotenv';
import mongoose from 'mongoose';
import { fileURLToPath } from 'node:url';
import app from '../src/app.js';
import ApplicationActivity from '../src/models/ApplicationActivity.js';
import Interview from '../src/models/Interview.js';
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
      name: 'Interview Test User',
      email: `interview-test-${Date.now()}@example.com`,
      password: 'InterviewTest123!',
    }),
  });

  assert.equal(response.status, 201);

  const payload = await response.json();
  testUserId = payload.user.id;
  authCookie = response.headers.get('set-cookie').split(';')[0];
    const secondResponse = await fetch(`${baseUrl}/api/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      name: 'Second Interview Test User',
      email: `interview-test-second-${Date.now()}@example.com`,
      password: 'InterviewTest123!',
    }),
  });

  assert.equal(secondResponse.status, 201);

  const secondPayload = await secondResponse.json();
  secondTestUserId = secondPayload.user.id;
  secondAuthCookie = secondResponse.headers.get('set-cookie').split(';')[0];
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

test('users cannot access or modify another users interviews', async () => {
  // Account 1 creates an application.
  const { response: appResponse, payload: appPayload } = await request(
    '/api/applications',
    {
      method: 'POST',
      body: JSON.stringify({
        companyName: 'Private Interview Company',
        jobTitle: 'Software Engineer',
        applicationDate: '2026-12-18',
        status: 'Applied',
      }),
    },
  );

  assert.equal(appResponse.status, 201);

  const applicationId = appPayload.application._id;
  applicationIds.push(applicationId);

  // Account 1 schedules an interview.
  const { response: createResponse, payload: createPayload } = await request(
    '/api/interviews',
    {
      method: 'POST',
      body: JSON.stringify({
        applicationId,
        scheduledAt: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
        type: 'Video Call',
      }),
    },
  );

  assert.equal(createResponse.status, 201);

  const interviewId = createPayload.interview._id;

  // Account 2 cannot view Account 1's interview.
  const { response: getResponse } = await request(
    `/api/interviews/${interviewId}`,
    { method: 'GET' },
    secondAuthCookie,
  );
  assert.equal(getResponse.status, 404);

  // Account 2 cannot update Account 1's interview.
  const { response: updateResponse } = await request(
    `/api/interviews/${interviewId}`,
    {
      method: 'PATCH',
      body: JSON.stringify({ type: 'In-person' }),
    },
    secondAuthCookie,
  );
  assert.equal(updateResponse.status, 404);

  // Account 2 cannot delete Account 1's interview.
  const { response: deleteResponse } = await request(
    `/api/interviews/${interviewId}`,
    { method: 'DELETE' },
    secondAuthCookie,
  );
  assert.equal(deleteResponse.status, 404);

  // Account 2 cannot schedule an interview using Account 1's application.
  const { response: foreignApplicationResponse } = await request(
    '/api/interviews',
    {
      method: 'POST',
      body: JSON.stringify({
        applicationId,
        scheduledAt: new Date(Date.now() + 48 * 60 * 60 * 1000).toISOString(),
        type: 'Phone Call',
      }),
    },
    secondAuthCookie,
  );
  assert.equal(foreignApplicationResponse.status, 404);

  // Account 1's interview remains intact.
  assert.ok(await Interview.exists({
    _id: interviewId,
    user: testUserId,
  }));
});

test('interview lists only return records belonging to the authenticated user', async () => {
  const { response: appResponse, payload: appPayload } = await request(
    '/api/applications',
    {
      method: 'POST',
      body: JSON.stringify({
        companyName: 'Listing Isolation Company',
        jobTitle: 'Java Developer',
        applicationDate: '2026-12-18',
        status: 'Applied',
      }),
    },
  );

  assert.equal(appResponse.status, 201);

  const applicationId = appPayload.application._id;
  applicationIds.push(applicationId);

  const { response: createResponse, payload: createPayload } = await request(
    '/api/interviews',
    {
      method: 'POST',
      body: JSON.stringify({
        applicationId,
        scheduledAt: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
        type: 'Video Call',
      }),
    },
  );

  assert.equal(createResponse.status, 201);

  const interviewId = createPayload.interview._id;

  const { response: firstResponse, payload: firstPayload } =
    await request('/api/interviews');

  assert.equal(firstResponse.status, 200);
  assert.ok(firstPayload.interviews.some(
    (interview) => interview._id === interviewId,
  ));

  const { response: secondResponse, payload: secondPayload } =
    await request('/api/interviews', {}, secondAuthCookie);

  assert.equal(secondResponse.status, 200);
  assert.ok(!secondPayload.interviews.some(
    (interview) => interview._id === interviewId,
  ));
});

test('users cannot inject ownership fields when creating or updating interviews', async () => {
  const applicationResponse = await request('/api/applications', {
    method: 'POST',
    body: JSON.stringify({
      companyName: 'Interview Ownership Test',
      jobTitle: 'Developer',
      applicationDate: '2026-12-18',
      status: 'Applied',
    }),
  });

  assert.equal(applicationResponse.response.status, 201);

  const applicationId = applicationResponse.payload.application._id;

  const createResponse = await request('/api/interviews', {
    method: 'POST',
    body: JSON.stringify({
      applicationId,
      scheduledAt: '2026-12-25T10:00:00.000Z',
      type: 'Video Call',
      user: secondTestUserId,
    }),
  });

  assert.equal(createResponse.response.status, 400);

  const validResponse = await request('/api/interviews', {
    method: 'POST',
    body: JSON.stringify({
      applicationId,
      scheduledAt: '2026-12-25T10:00:00.000Z',
      type: 'Video Call',
    }),
  });

  assert.equal(validResponse.response.status, 201);

  const interviewId = validResponse.payload.interview._id;

  const updateResponse = await request(
    `/api/interviews/${interviewId}`,
    {
      method: 'PATCH',
      body: JSON.stringify({
        userId: secondTestUserId,
      }),
    },
  );

  assert.equal(updateResponse.response.status, 400);

  const interview = await Interview.findById(interviewId);
  assert.equal(interview.user.toString(), testUserId);
});