import express from "express";
import { createTripPlan } from "../controllers/tripController.js";
import { aiRateLimiter } from "../utils/rateLimiter.js";

const tripRouter = express.Router();
tripRouter.route("/").post(aiRateLimiter, createTripPlan);

export { tripRouter };