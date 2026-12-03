export class PortalError extends Error {
  constructor(statusCode, message, code = 'APP_ERROR', errors = null) {
    super(message);
    this.name = 'PortalError';
    this.statusCode = statusCode;
    this.code = code;
    this.errors = errors;
  }
}

export const portalUnauthorized = (message = 'Unauthorized') =>
  new PortalError(401, message, 'UNAUTHORIZED');

export const portalForbidden = (message = 'Forbidden') =>
  new PortalError(403, message, 'FORBIDDEN');

export const portalNotFound = (message = 'Resource not found') =>
  new PortalError(404, message, 'NOT_FOUND');

export const portalConflict = (message = 'Resource already exists') =>
  new PortalError(409, message, 'CONFLICT');

export const portalValidationFailed = (errors) =>
  new PortalError(422, 'Validation failed', 'VALIDATION_FAILED', errors);
