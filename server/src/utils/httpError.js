/**
 * Create an Error instance annotated with an HTTP status code.
 */
export function createHttpError(statusCode, message) {
  const err = new Error(message);
  err.statusCode = statusCode;
  return err;
}

/**
 * Normalize roll lookup filter by either MongoDB ObjectId or unique rollId code.
 */
export function buildRollLookupQuery(identifier) {
  const value = String(identifier || '').trim();
  if (/^[a-fA-F0-9]{24}$/.test(value)) {
    return { _id: value };
  }
  return { rollId: value.toUpperCase() };
}
