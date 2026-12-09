import "dotenv/config";
import express from "express";
import cors from "cors";
import { clerkMiddleware } from '@clerk/express';
import authRoutes from "./routes/auth.routes.js";
import webhooksRoutes from "./routes/webhooks.routes.js";
import resumeRoutes from "./routes/resume.routes.js"

const app = express();

app.use(cors());
app.use('/api/webhooks', webhooksRoutes);
app.use(express.json());
app.use(clerkMiddleware())

app.get("/", (req, res) => {
    res.status(200).json({
        success: true,
        message: "AI Resume Reviewer API is running."
    });
});

app.use("/api/auth", authRoutes);
app.use("/api/resume", resumeRoutes);

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
    console.log("listening on port ", PORT);
});