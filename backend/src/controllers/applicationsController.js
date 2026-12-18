import mongoose from 'mongoose';
import JobApplication, {
  APPLICATION_STATUSES,
} from '../models/JobApplication.js';
import ApplicationActivity from '../models/ApplicationActivity.js';
import Interview from '../models/Interview.js';

const allowedFields = new Set([
  'companyName',
  'jobTitle',
  'jobDescription',
  'location',
  'employmentType',
  'salaryMin',
  'salaryMax',
  'applicationDate',
  'applicationUrl',
  'status',
  'notes',
]);

const sortableFields = new Set([
  'applicationDate',
  'companyName',
  'jobTitle',
  'createdAt',
]);

function createHttpError(status, message) {
  const error = new Error(message);
  error.status = status;
  return error;
}

function parseApplicationBody(body) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    throw createHttpError(400, 'Request body must be a JSON object.');
  }

  const unknownFields = Object.keys(body).filter((field) => !allowedFields.has(field));
  if (unknownFields.length > 0) {
    throw createHttpError(400, `Unsupported field: ${unknownFields[0]}.`);
  }

  const values = {};
  for (const [field, rawValue] of Object.entries(body)) {
    if (field === 'salaryMin' || field === 'salaryMax') {
      values[field] = rawValue === '' || rawValue == null ? undefined : Number(rawValue);
    } else if (typeof rawValue === 'string') {
      const value = rawValue.trim();
      values[field] =
        value === '' && field !== 'companyName' && field !== 'jobTitle'
          ? undefined
          : value;
    } else {
      values[field] = rawValue;
    }
  }

  return values;
}

function escapeRegExp(value) {
  const specialCharacters = new Set('.*+?^$()[]{}|');
  return Array.from(value, (character) =>
    specialCharacters.has(character) || character.charCodeAt(0) === 92
      ? String.fromCharCode(92) + character
      : character,
  ).join('');
}

export async function listApplications(request, response, next) {
  try {
    const {
      search = '',
      status,
      sortBy = 'applicationDate',
      sortOrder = 'desc',
    } = request.query;

    if (!sortableFields.has(sortBy)) {
      throw createHttpError(
        400,
        'sortBy must be applicationDate, companyName, jobTitle, or createdAt.',
      );
    }
    if (!['asc', 'desc'].includes(sortOrder)) {
      throw createHttpError(400, 'sortOrder must be asc or desc.');
    }
    if (status && !APPLICATION_STATUSES.includes(status)) {
      throw createHttpError(400, 'status must be Applied, Interview, Offer, or Rejected.');
    }

    const filter = { user: request.userId };
    if (status) filter.status = status;

    const searchText = String(search).trim().slice(0, 100);
    if (searchText) {
      const expression = new RegExp(escapeRegExp(searchText), 'i');
      filter.$or = ['companyName', 'jobTitle', 'location'].map((field) => ({
        [field]: expression,
      }));
    }

    const applications = await JobApplication.find(filter).sort({
      [sortBy]: sortOrder === 'asc' ? 1 : -1,
    });
    response.json({ applications });
  } catch (error) {
    next(error);
  }
}

export async function getApplication(request, response, next) {
  try {
    if (!mongoose.isValidObjectId(request.params.id)) {
      throw createHttpError(400, 'Application ID is invalid.');
    }
    const application = await JobApplication.findOne({
      _id: request.params.id,
      user: request.userId,
    });
    if (!application) throw createHttpError(404, 'Application not found.');
    response.json({ application });
  } catch (error) {
    next(error);
  }
}

export async function createApplication(request, response, next) {
  let session;
  try {
    session = await mongoose.startSession();
    let application;
    await session.withTransaction(async () => {
     application = new JobApplication({
      ...parseApplicationBody(request.body),
      user: request.userId,
    });
      await application.save({ session });
      await ApplicationActivity.create([{
        user: request.userId,
        activityType: 'created',
        applicationId: application._id,
        companyName: application.companyName,
        jobTitle: application.jobTitle,
      }], { session });
    });
    response.status(201).json({ application });
  } catch (error) {
    next(error);
  } finally {
    if (session) await session.endSession();
  }
}

export async function updateApplication(request, response, next) {
  let session;
  try {
    session = await mongoose.startSession();
    if (!mongoose.isValidObjectId(request.params.id)) {
      throw createHttpError(400, 'Application ID is invalid.');
    }
    const updates = parseApplicationBody(request.body);
    if (Object.keys(updates).length === 0) {
      throw createHttpError(400, 'Provide at least one application field to update.');
    }

    let application;
    await session.withTransaction(async () => {
     application = await JobApplication.findOne({
  _id: request.params.id,
  user: request.userId,
}).session(session);
      if (!application) throw createHttpError(404, 'Application not found.');

      for (const [field, value] of Object.entries(updates)) {
        application.set(field, value);
      }
      await application.save({ session });
     await ApplicationActivity.create([{
        user: request.userId,
        activityType: 'updated',
        applicationId: application._id,
        companyName: application.companyName,
        jobTitle: application.jobTitle,
      }], { session });
    });
    response.json({ application });
  } catch (error) {
    next(error);
  } finally {
    if (session) await session.endSession();
  }
}

export async function deleteApplication(request, response, next) {
  let session;
  try {
    session = await mongoose.startSession();
    if (!mongoose.isValidObjectId(request.params.id)) {
      throw createHttpError(400, 'Application ID is invalid.');
    }
    await session.withTransaction(async () => {
      const application = await JobApplication.findOne({
  _id: request.params.id,
  user: request.userId,
}).session(session);
      if (!application) throw createHttpError(404, 'Application not found.');

      await JobApplication.deleteOne({
        _id: application._id,
        user: request.userId,
      }, { session });

      await Interview.deleteMany({
        application: application._id,
        user: request.userId,
      }, { session });
      await ApplicationActivity.create([{
        user: request.userId,
        activityType: 'deleted',
        applicationId: application._id,
        companyName: application.companyName,
        jobTitle: application.jobTitle,
      }], { session });
    });
    response.json({ message: 'Application deleted.' });
  } catch (error) {
    next(error);
  } finally {
    if (session) await session.endSession();
  }
}
