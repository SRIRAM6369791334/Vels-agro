import { ZodError } from 'zod';
import { PortalError } from '../utils/portalErrors.js';
import { sendPortalFailure } from '../utils/portalResponse.js';

function flattenIssues(issues) {
  const errors = {};
  for (const issue of issues) {
    const field = issue.path.length ? issue.path.join('.') : 'request';
    if (!errors[field]) {
      errors[field] = [];
    }
    errors[field].push(issue.message);
  }
  return errors;
}

export function portalErrorMiddleware(err, req, res, next) {
  if (res.headersSent) {
    return next(err);
  }

  if (err instanceof ZodError) {
    return sendPortalFailure(res, {
      status: 422,
      message: 'Validation failed',
      errors: flattenIssues(err.issues),
      code: 'VALIDATION_FAILED',
    });
  }

  if (err instanceof PortalError) {
    const response = {
      status: err.statusCode,
      message: err.message,
      code: err.code,
    };
    if (err.errors) {
      response.errors = err.errors;
    }
    return sendPortalFailure(res, response);
  }

  if (err?.code === 'P2002') {
    return sendPortalFailure(res, {
      status: 409,
      message: 'A record with these unique values already exists',
      code: 'CONFLICT',
    });
  }

  return next(err);
}
