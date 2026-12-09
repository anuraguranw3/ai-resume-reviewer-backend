import express from "express";
import { Router } from "express";
import { webhooks } from "../controllers/webhooks.controller.js";

const router = Router();

router.post("/", express.raw({ type: 'application/json' }), webhooks);

export default router;