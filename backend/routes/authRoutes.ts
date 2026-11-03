
import express, { type Router } from "express";
import authController from "../controllers/authController";
import authenticate from "../middleware/authenticate";
import { createRateLimiter } from "../middleware/rateLimit";

const router: Router = express.Router();

router.post(
  "/login",
  createRateLimiter({
    windowMs: 15 * 60 * 1000,
    max: 10,
    message: "Too many login attempts. Please try again in 15 minutes.",
  }),
  authController.login
);
router.post(
  "/refresh",
  createRateLimiter({
    windowMs: 15 * 60 * 1000,
    max: 30,
    message: "Too many refresh attempts. Please try again later.",
  }),
  authController.refresh
);
router.post("/logout", authController.logout);
router.get("/me", authenticate, authController.me);

export default router;
