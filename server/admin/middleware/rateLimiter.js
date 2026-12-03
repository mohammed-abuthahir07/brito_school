const createRateLimiter = ({
  windowMs = 15 * 60 * 1000,
  max = 100,
  message = "Too many requests. Please try again later.",
  maxKeys = 20000,
  keyFn = null,
} = {}) => {
  const hits = new Map();

  const interval = setInterval(() => {
    const now = Date.now();
    for (const [key, record] of hits.entries()) {
      if (now > record.resetTime) {
        hits.delete(key);
      }
    }
  }, 60 * 1000);

  if (interval.unref) {
    interval.unref();
  }

  return (req, res, next) => {
    if (
      process.env.DISABLE_RATE_LIMIT === "true" &&
      process.env.NODE_ENV !== "production"
    ) {
      return next();
    }

    const ip = req.ip || req.socket.remoteAddress || "unknown";
    const now = Date.now();
    const key = typeof keyFn === "function" ? keyFn(req, ip) : ip;

    if (hits.size > maxKeys) {
      const overflow = hits.size - maxKeys + 1;
      const oldest = [...hits.entries()]
        .sort((a, b) => a[1].resetTime - b[1].resetTime)
        .slice(0, overflow);
      for (const [staleKey] of oldest) {
        hits.delete(staleKey);
      }
    }

    let record = hits.get(key);
    if (!record || now > record.resetTime) {
      record = { count: 0, resetTime: now + windowMs };
      hits.set(key, record);
    }

    record.count += 1;

    const remaining = Math.max(0, max - record.count);
    const retryAfter = Math.ceil((record.resetTime - now) / 1000);

    res.setHeader("X-RateLimit-Limit", max);
    res.setHeader("X-RateLimit-Remaining", remaining);
    res.setHeader("X-RateLimit-Reset", Math.ceil(record.resetTime / 1000));

    if (record.count > max) {
      res.setHeader("Retry-After", retryAfter);
      return res.status(429).json({
        success: false,
        message,
        retryAfterSeconds: retryAfter,
      });
    }

    next();
  };
};

const authLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000,
  max: 30,
  message: "Too many authentication attempts. Please try again later.",
});

const generalLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000,
  max: 1000,
  message: "Rate limit exceeded. Please slow down your requests.",
});

const publicReadLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000,
  max: 10000,
  message: "Rate limit exceeded. Please slow down your requests.",
});

const loginAccountLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000,
  max: 10,
  message: "Too many sign-in attempts for this account. Please wait and try again.",
  keyFn: (req) => {
    const email = String(req.body?.email || "").trim().toLowerCase();
    return `login-account:${email || "blank"}`;
  },
});

const adminWriteLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000,
  max: 120,
  message: "Too many admin changes. Please wait a moment and try again.",
});

const adminUploadLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000,
  max: 40,
  message: "Too many uploads. Please wait before uploading again.",
});

module.exports = {
  createRateLimiter,
  authLimiter,
  generalLimiter,
  publicReadLimiter,
  loginAccountLimiter,
  adminWriteLimiter,
  adminUploadLimiter,
};
