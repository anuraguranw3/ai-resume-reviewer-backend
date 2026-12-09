import { verifyWebhook } from "@clerk/express/webhooks";
import { db } from "../config/db.js";
import { Prisma } from "../generated/prisma/client.js";

export const webhooks = async (req, res) => {
    try {
        const evt = await verifyWebhook(req);

        const { id } = evt.data;
        const eventType = evt.type;

        console.log(`Received event: ${eventType}`);

        switch (eventType) {
            case "user.created": {

                const {
                    first_name,
                    last_name,
                    image_url,
                    email_addresses,
                    primary_email_address_id,
                } = evt.data;

                const email = email_addresses.find(
                    (e) => e.id === primary_email_address_id
                )?.email_address;

                if (!id) {
                    return res.status(400).json({ message: "Clerk user ID missing" });
                }

                if (!email) {
                    return res.status(400).json({ message: "Email not found" });
                }

                try {
                    await db.user.create({
                        data: {
                            clerkUserId: id,
                            fullName: [first_name, last_name]
                                .filter(Boolean)
                                .join(" "),
                            imageUrl: image_url,
                            email
                        }
                    });
                } catch (error) {
                    if (
                        error instanceof Prisma.PrismaClientKnownRequestError &&
                        error.code === "P2002"
                    ) {
                        console.log("User already exists");
                        return res.status(200).send("User already exists");
                    }

                    throw error;
                }
                break;
            }
            case "user.deleted": {

                if (!id) {
                    return res.status(400).json({ message: "Clerk user ID missing" });
                }

                await db.user.deleteMany({
                    where: {
                        clerkUserId: id,
                    }
                });

                break;
            }
            case "user.updated": {
                const { first_name, last_name, image_url, email_addresses, primary_email_address_id } = evt.data;

                if (!id) {
                    return res.status(400).json({ message: "Clerk user ID missing" });
                }

                const email = email_addresses.find(
                    (e) => e.id === primary_email_address_id
                )?.email_address;

                if (!email) {
                    return res.status(400).json({ message: "Email not found" });
                }

                await db.user.updateMany({
                    where: {
                        clerkUserId: id,
                    },
                    data: {
                        fullName: [first_name, last_name]
                            .filter(Boolean)
                            .join(" "),
                        imageUrl: image_url,
                        email
                    }
                });
                break;
            }
            default: {
                console.log("Unhandled event: ", eventType);
            }
        }

        res.status(200).send('Webhook received');
    } catch (err) {
        console.error('Webhook processing error:', err)
        res.status(500).send('Webhook processing error')
    }
};