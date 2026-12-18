import mongoose from 'mongoose';
import ApplicationActivity from '../models/ApplicationActivity.js';

function createHttpError(status, message) {
  const error = new Error(message);
  error.status = status;
  return error;
}

export async function listActivities(request, response, next) {
  try {
    const page = Number(request.query.page ?? 1);
    const limit = Number(request.query.limit ?? 10);
    if (!Number.isInteger(page) || page < 1) {
      throw createHttpError(400, 'page must be a positive integer.');
    }
    if (!Number.isInteger(limit) || limit < 1 || limit > 100) {
      throw createHttpError(400, 'limit must be an integer between 1 and 100.');
    }

   const filter = {user: request.userId,};
    if (request.query.applicationId) {
      if (!mongoose.isValidObjectId(request.query.applicationId)) {
        throw createHttpError(400, 'Application ID is invalid.');
      }
      filter.applicationId = request.query.applicationId;
    }

    const [activities, total] = await Promise.all([
      ApplicationActivity.find(filter)
        .sort({ occurredAt: -1, _id: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .lean(),
      ApplicationActivity.countDocuments(filter),
    ]);

    response.json({
      activities,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    next(error);
  }
}
