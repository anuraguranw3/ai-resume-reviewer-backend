import { Request, Response, NextFunction } from "express";
import { clerkClient, getAuth } from "@clerk/express";

export const protectRoute = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {

    const { isAuthenticated, userId } = getAuth(req);

    if (!isAuthenticated || !userId) {
        return res.status(401).json({
            error: "User not authenticated",
        });
    }

    res.locals.userId;

    next();
};