import "dotenv/config";

import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import path from "node:path";

import { userRoutes, departmentRoutes, authRoutes } from "./routes";
import { errorHandler } from "./middleware";

const app = express();

const PORT = Number(process.env.PORT) || 5000;

app.use(
  cors({
    origin: process.env.FRONTEND_URL || "http://localhost:5173",
    credentials: true,
  })
);

app.use(express.json());
app.use(
  express.urlencoded({
    extended: true,
  })
);
app.use(cookieParser());

app.use(
  "/uploads/profile-pictures",
  express.static(path.resolve(process.cwd(), "uploads", "profile-pictures"))
);
app.use(
  "/uploads/documents",
  express.static(
    path.resolve(process.cwd(), "uploads", "documents"),
    {
      setHeaders: (res) => {
        res.setHeader("Content-Disposition", "attachment");
      },
    }
  )
);

app.get("/", (_req, res) => {
  res.status(200).json({
    success: true,
    message: "User Management API is running",
    timestamp: new Date().toISOString(),
  });
});

app.use("/auth", authRoutes);
app.use("/users", userRoutes);
app.use("/departments", departmentRoutes);

app.use((req, res) => {
  res.status(404).json({
    success: false,
    error: "Route not found.",
    path: req.originalUrl,
  });
});

app.use(errorHandler);

export const appPort = PORT;
export default app;
