export function sendPortalSuccess(res, { data = null, message = 'Success', meta = null, status = 200 } = {}) {
  return res.status(status).json({
    success: true,
    message,
    data,
    meta,
  });
}

export function sendPortalFailure(
  res,
  { status = 500, message = 'Internal server error', errors = null, code = null } = {},
) {
  const body = {
    success: false,
    message,
    data: null,
    meta: null,
  };

  if (errors) {
    body.errors = errors;
  }

  if (code) {
    body.code = code;
  }

  return res.status(status).json(body);
}
