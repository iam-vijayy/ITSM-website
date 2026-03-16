import "dotenv/config";
import bcrypt from "bcryptjs";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
    const adminEmail = "admin@ai-itsm.com";

    const existingAdmin = await prisma.user.findUnique({
        where: { email: adminEmail },
    });

    if (!existingAdmin) {
        // ⚠️  WARNING: This is a weak default password for development only!
        // In production, use a strong password from environment variables:
        // const hashedPassword = await bcrypt.hash(process.env.ADMIN_PASSWORD || 'changeme', 12);
        const hashedPassword = await bcrypt.hash("admin123", 12);

        await prisma.user.create({
            data: {
                fullName: "Admin",
                email: adminEmail,
                password: hashedPassword,
                role: "ADMIN",
                subscriptionActive: true,
            },
        });

        console.log("Admin user created");
    } else {
        console.log("Admin user already exists");
    }
}

main()
    .catch(console.error)
    .finally(() => prisma.$disconnect());
