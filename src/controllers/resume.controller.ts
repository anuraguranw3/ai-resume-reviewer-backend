import { Request, Response } from "express";
import { extractResumeText } from "../utils/extract-resume-text.js";
import { getAuth } from "@clerk/express";
import { db } from "../config/db.js";
import { analyzeResume } from "../services/gemini.service.js";

export const uploadResume = async (req: Request, res: Response) => {
    try {
        if (!req.file) {
            return res.status(400).json({
                success: false,
                message: "Please upload the resume",
            })
        }

        const { userId } = getAuth(req);

        if (!userId) {
            return res.status(401).json({
                success: false,
                message: "Unauthorized"
            });
        }

        const extractedText = await extractResumeText(
            req.file.buffer,
            req.file.mimetype
        );

        const jobDescription =
            typeof req.body.jobDescription === "string"
                ? req.body.jobDescription.trim()
                : undefined;

        const user = await db.user.findUnique({
            where: {
                clerkUserId: userId
            }
        });

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found"
            });
        }

        const analysis = await analyzeResume(extractedText, jobDescription);

        const savedAnalysis = await db.resumeAnalysis.create({
            data: {
                userId: user.id,
                score: analysis.score,
                summary: analysis.summary,
                strengths: analysis.strengths,
                weaknesses: analysis.weaknesses,
                suggestions: analysis.suggestions
            },
        });

        return res.status(200).json({
            success: true,
            message: "Resume analyzed successfully",
            analysis: savedAnalysis,
        });


    } catch (error) {
        console.error("Resume analysis error:", error);
        return res.status(500).json({
            success: false,
            message: "Resume analysis failed",
        });
    }
};

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export const listAnalyses = async (_req: Request, res: Response) => {
    try {
        const clerkUserId = res.locals.userId as string;

        const user = await db.user.findUnique({ where: { clerkUserId } });
        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User account not found. Please try signing in again.",
            });
        }

        const analyses = await db.resumeAnalysis.findMany({
            where: { userId: user.id },
            orderBy: { createdAt: "desc" },
        });

        return res.status(200).json({ success: true, analyses });
    } catch (error) {
        console.error("List analyses error:", error);
        return res.status(500).json({
            success: false,
            message: "Failed to load your analyses.",
        });
    }
};

export const getAnalysis = async (req: Request, res: Response) => {
    try {
        const clerkUserId = res.locals.userId as string;
        const id = req.params.id as string;

        if (!UUID_RE.test(id)) {
            return res.status(404).json({
                success: false,
                message: "Analysis not found",
            });
        }

        const user = await db.user.findUnique({ where: { clerkUserId } });
        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User account not found. Please try signing in again.",
            });
        }

        const analysis = await db.resumeAnalysis.findFirst({
            where: { id, userId: user.id },
        });

        if (!analysis) {
            return res.status(404).json({
                success: false,
                message: "Analysis not found",
            });
        }

        return res.status(200).json({ success: true, analysis });
    } catch (error) {
        console.error("Get analysis error:", error);
        return res.status(500).json({
            success: false,
            message: "Failed to load this analysis.",
        });
    }
};