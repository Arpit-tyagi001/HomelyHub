import rateLimit from "express-rate-limit";

const aiRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  limit: 15,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  message: {
    status: "fail",
    message: "Too many AI requests from this IP, please try again after 15 minutes.",
  },
});

export { aiRateLimiter };
