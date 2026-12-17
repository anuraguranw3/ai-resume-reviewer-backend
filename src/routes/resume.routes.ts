import { Router } from "express";
import { upload } from "../middlewares/upload.middleware.js";
import { getAnalysis, listAnalyses, uploadResume } from "../controllers/resume.controller.js";
import { protectRoute } from "../middlewares/auth.middleware.js";

const router = Router();

router.use(protectRoute);

router.post("/upload",
    upload.single("resume"),
    uploadResume
);

router.get("/", listAnalyses);
router.get("/:id", getAnalysis);

export default router;