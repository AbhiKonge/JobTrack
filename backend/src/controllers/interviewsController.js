import mongoose from 'mongoose';
import Interview, { INTERVIEW_TYPES } from '../models/Interview.js';
import JobApplication from '../models/JobApplication.js';

const allowedFields = new Set(['applicationId', 'scheduledAt', 'type', 'notes']);

function createHttpError(status, message) {
  const error = new Error(message);
  error.status = status;
  return error;
}

function parseInterviewBody(body) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    throw createHttpError(400, 'Request body must be a JSON object.');
  }

  const unknownField = Object.keys(body).find((field) => !allowedFields.has(field));
  if (unknownField) throw createHttpError(400, `Unsupported field: ${unknownField}.`);

  const values = {};
  if (Object.hasOwn(body, 'applicationId')) {
    if (!mongoose.isValidObjectId(body.applicationId)) {
      throw createHttpError(400, 'Application ID is invalid.');
    }
    values.application = body.applicationId;
  }

  if (Object.hasOwn(body, 'scheduledAt')) {
    const scheduledAt = new Date(body.scheduledAt);
    if (typeof body.scheduledAt !== 'string' || Number.isNaN(scheduledAt.getTime())) {
      throw createHttpError(400, 'scheduledAt must be a valid ISO date and time.');
    }
    values.scheduledAt = scheduledAt;
  }

  if (Object.hasOwn(body, 'type')) {
    if (!INTERVIEW_TYPES.includes(body.type)) {
      throw createHttpError(400, `type must be one of: ${INTERVIEW_TYPES.join(', ')}.`);
    }
    values.type = body.type;
  }

  if (Object.hasOwn(body, 'notes')) {
    if (body.notes != null && typeof body.notes !== 'string') {
      throw createHttpError(400, 'notes must be a string.');
    }
    values.notes = typeof body.notes === 'string' ? body.notes.trim() || undefined : undefined;
  }

  return values;
}

function parseDateFilter(value, field) {
  if (value == null) return null;
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    throw createHttpError(400, `${field} must be a valid date.`);
  }
  return date;
}

function validateApplicationId(value) {
  if (!mongoose.isValidObjectId(value)) {
    throw createHttpError(400, 'Application ID is invalid.');
  }
}

export async function listInterviews(request, response, next) {
  try {
    const filter = { user: request.userId };
    if (request.query.applicationId) {
      validateApplicationId(request.query.applicationId);
      filter.application = request.query.applicationId;
    }

    const from = parseDateFilter(request.query.from, 'from');
    const to = parseDateFilter(request.query.to, 'to');
    if (from && to && from > to) {
      throw createHttpError(400, 'from must be before or equal to to.');
    }
    if (from || to) {
      filter.scheduledAt = {};
      if (from) filter.scheduledAt.$gte = from;
      if (to) filter.scheduledAt.$lte = to;
    }

    if (request.query.upcoming != null) {
      if (!['true', 'false'].includes(request.query.upcoming)) {
        throw createHttpError(400, 'upcoming must be true or false.');
      }
      if (request.query.upcoming === 'true') {
        filter.scheduledAt = {
          ...(filter.scheduledAt || {}),
          $gte: new Date(),
        };
      }
    }

    const interviews = await Interview.find(filter)
      .populate('application', 'companyName jobTitle')
      .sort({ scheduledAt: 1, _id: 1 });
    response.json({ interviews });
  } catch (error) {
    next(error);
  }
}

export async function getInterview(request, response, next) {
  try {
    if (!mongoose.isValidObjectId(request.params.id)) {
      throw createHttpError(400, 'Interview ID is invalid.');
    }
    const interview = await Interview.findOne({
  _id: request.params.id,
  user: request.userId,
})
      .populate('application', 'companyName jobTitle');
    if (!interview) throw createHttpError(404, 'Interview not found.');
    response.json({ interview });
  } catch (error) {
    next(error);
  }
}

export async function createInterview(request, response, next) {
  let session;
  try {
    const values = parseInterviewBody(request.body);
    if (!values.application) {
      throw createHttpError(400, 'applicationId is required.');
    }
    session = await mongoose.startSession();
    let interviewId;
    await session.withTransaction(async () => {
      const application = await JobApplication.findOne({
  _id: values.application,
  user: request.userId,
}).session(session);
      if (!application) throw createHttpError(404, 'Application not found.');
      const interview = new Interview({
        ...values,
        user: request.userId,
      });
      await interview.save({ session });
      interviewId = interview._id;
    });

    const interview = await Interview.findOne({
  _id: interviewId,
  user: request.userId,
}).populate('application', 'companyName jobTitle');
    response.status(201).json({ interview });
  } catch (error) {
    next(error);
  } finally {
    if (session) await session.endSession();
  }
}

export async function updateInterview(request, response, next) {
  let session;
  try {
    if (!mongoose.isValidObjectId(request.params.id)) {
      throw createHttpError(400, 'Interview ID is invalid.');
    }
    const updates = parseInterviewBody(request.body);
    if (Object.keys(updates).length === 0) {
      throw createHttpError(400, 'Provide at least one interview field to update.');
    }

    session = await mongoose.startSession();
    await session.withTransaction(async () => {
      const interview = await Interview.findOne({
  _id: request.params.id,
  user: request.userId,
}).session(session);
      if (!interview) throw createHttpError(404, 'Interview not found.');
      if (updates.application) {
        const application = await JobApplication.findOne({
  _id: updates.application,
  user: request.userId,
}).session(session);
        if (!application) throw createHttpError(404, 'Application not found.');
      }
      interview.set(updates);
      await interview.save({ session });
    });

    const interview = await Interview.findOne({
  _id: request.params.id,
  user: request.userId,
}).populate('application', 'companyName jobTitle');
    response.json({ interview });
  } catch (error) {
    next(error);
  } finally {
    if (session) await session.endSession();
  }
}

export async function deleteInterview(request, response, next) {
  let session;
  try {
    if (!mongoose.isValidObjectId(request.params.id)) {
      throw createHttpError(400, 'Interview ID is invalid.');
    }

    session = await mongoose.startSession();
    await session.withTransaction(async () => {
      const result = await Interview.deleteOne({
  _id: request.params.id,
  user: request.userId,
}, { session });
      if (result.deletedCount === 0) throw createHttpError(404, 'Interview not found.');
    });
    response.json({ message: 'Interview deleted.' });
  } catch (error) {
    next(error);
  } finally {
    if (session) await session.endSession();
  }
}
