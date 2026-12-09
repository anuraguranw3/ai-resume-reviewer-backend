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