import { clerkClient } from "@clerk/express";

export const userDetails = async (req, res) => {

    try {
        const userId = res.locals.userId;

        const user = await clerkClient.users.getUser(userId);

        return res.status(200).json({
            success: true,
            user: {
                fullName: user.fullName,
                imageUrl: user.imageUrl
            }
        });
    } catch (error) {
        console.error("User details error: ", error);
        return res.status(500).json({
            success: false,
            message: "Failed to fetch user Details",
        });
    }
};