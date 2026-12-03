import { portalValidationFailed } from '../utils/portalErrors.js';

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

export function portalValidate(schema, source = 'body') {
  return (req, res, next) => {
    const result = schema.safeParse(req[source]);

    if (!result.success) {
      return next(portalValidationFailed(flattenIssues(result.error.issues)));
    }

    req[source] = result.data;
    return next();
  };
}
