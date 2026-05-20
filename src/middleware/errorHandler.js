export function errorHandler(error, req, res, next) {
  console.error(error);
  if (error.name === 'ZodError') {
    return res.status(400).json({ error: 'Validation failed', details: error.issues });
  }
  return res.status(error.status || 500).json({ error: error.publicMessage || 'Something went wrong' });
}
