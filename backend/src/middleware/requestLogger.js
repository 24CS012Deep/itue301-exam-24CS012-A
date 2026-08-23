/**
 * Custom requestLogger middleware
 * Logs [METHOD] [PATH] [STATUS] [RESPONSE-TIME ms] for every request,
 * using res.on('finish') to capture the final status code and duration.
 */
export const requestLogger = (req, res, next) => {
  const start = process.hrtime();
  const method = req.method;
  const path = req.originalUrl || req.url;

  res.on('finish', () => {
    const diff = process.hrtime(start);
    const timeInMs = ((diff[0] * 1e9 + diff[1]) / 1e6).toFixed(2);
    const status = res.statusCode;

    // Colorize output for terminal visibility if supported
    console.log(`[${method}] [${path}] [${status}] [${timeInMs} ms]`);
  });

  next();
};

export default requestLogger;
