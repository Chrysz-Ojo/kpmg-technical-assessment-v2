export const STATUS_VALUES = ['pending', 'in_progress', 'completed'];
export const PRIORITY_VALUES = ['low', 'medium', 'high'];

function isNonEmptyString(value) {
  return typeof value === 'string' && value.trim().length > 0;
}

function isPositiveInteger(value) {
  return Number.isInteger(value) && value > 0;
}

// Validates the body of POST /api/tasks. Returns an array of error messages
// (empty when valid). `partial` allows PUT to reuse this for a sparse update.
export function validateTaskInput(body, { partial = false } = {}) {
  const errors = [];

  if (!partial || body.title !== undefined) {
    if (!isNonEmptyString(body.title)) {
      errors.push('Title is required and must be a non-empty string.');
    } else if (body.title.length > 200) {
      errors.push('Title must be 200 characters or fewer.');
    }
  }

  if (body.description !== undefined && body.description !== null) {
    if (typeof body.description !== 'string') {
      errors.push('Description must be a string.');
    } else if (body.description.length > 500) {
      errors.push('Description must be 500 characters or fewer.');
    }
  }

  if (!partial || body.status !== undefined) {
    if (body.status !== undefined && !STATUS_VALUES.includes(body.status)) {
      errors.push(`Status must be one of: ${STATUS_VALUES.join(', ')}.`);
    }
  }

  if (!partial || body.priority !== undefined) {
    if (body.priority !== undefined && !PRIORITY_VALUES.includes(body.priority)) {
      errors.push(`Priority must be one of: ${PRIORITY_VALUES.join(', ')}.`);
    }
  }

  if (body.assignedTo !== undefined && body.assignedTo !== null) {
    if (!isPositiveInteger(Number(body.assignedTo))) {
      errors.push('assignedTo must be a positive integer user ID.');
    }
  }

  return errors;
}

// Validates/normalizes page & limit query params for GET /api/tasks.
// Invalid values are reported as errors rather than silently defaulted, so
// the API can return a clean 400 for a bad page/limit.
export function parsePagination(query) {
  const errors = [];
  let page = query.page !== undefined ? Number(query.page) : 1;
  let limit = query.limit !== undefined ? Number(query.limit) : 10;

  if (query.page !== undefined && !isPositiveInteger(page)) {
    errors.push('page must be a positive integer.');
  }
  if (query.limit !== undefined && !isPositiveInteger(limit)) {
    errors.push('limit must be a positive integer.');
  }

  if (errors.length > 0) {
    return { errors };
  }

  if (!isPositiveInteger(page)) page = 1;
  if (!isPositiveInteger(limit)) limit = 10;
  limit = Math.min(limit, 100);

  return { page, limit, errors: [] };
}

export function validateLoginInput(body) {
  const errors = [];
  if (!isNonEmptyString(body.email)) errors.push('Email is required.');
  if (!isNonEmptyString(body.password)) errors.push('Password is required.');
  return errors;
}
