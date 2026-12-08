// Global: logs [METHOD] [PATH] [STATUS] [RESPONSE-TIME ms] once the response is sent.
module.exports = function requestLogger(req, res, next) {
  const start = process.hrtime.bigint();

  // 'finish' fires after the response is written, so the status code is final.
  res.on('finish', () => {
    const ms = Number(process.hrtime.bigint() - start) / 1e6;
    const path = req.originalUrl.split('?')[0];
    console.log(`[${req.method}] [${path}] [${res.statusCode}] [${ms.toFixed(1)} ms]`);
  });

  next();
};
