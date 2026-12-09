import {Router} from "express";
import { protectRoute } from "../middlewares/auth.middleware.js";
import { userDetails } from "../controllers/auth.controller.js";

const router = Router();

router.get("/users/me", protectRoute, userDetails);

export default router;