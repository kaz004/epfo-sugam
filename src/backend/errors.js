export class AppError extends Error {
  constructor(code, message, status = 500, details = []) {
    super(message);
    this.name = "AppError";
    this.code = code;
    this.status = status;
    this.details = details;
  }
}

export const validationError = (message, details = []) => new AppError("VALIDATION_ERROR", message, 400, details);
export const authError = () => new AppError("AUTHENTICATION_REQUIRED", "Please log in again.", 401);
export const forbiddenError = () => new AppError("PROFILE_ACCESS_DENIED", "This profile is not available in the current session.", 403);
export const notFoundError = (message = "The requested item was not found.") => new AppError("NOT_FOUND", message, 404);
export const conflictError = (message) => new AppError("CONFLICT", message, 409);
export const aiUnavailable = () => new AppError("AI_SERVICE_UNAVAILABLE", "AI assistance is temporarily unavailable. Your draft has been preserved.", 503);

export function sendError(res, err, requestId) {
  const appErr = err instanceof AppError ? err : new AppError("INTERNAL_ERROR", "We couldn't complete that request right now. Your draft is safe. Please try again.", 500);
  res.writeHead(appErr.status, {
    "content-type": "application/json; charset=utf-8",
    "x-request-id": requestId
  });
  res.end(JSON.stringify({ error: { code: appErr.code, message: appErr.message, details: appErr.details } }));
}
