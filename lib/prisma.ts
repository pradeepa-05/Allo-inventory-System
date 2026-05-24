import { PrismaClient } from "@prisma/client";

const requiredEnv = ["DATABASE_URL", "DIRECT_URL"] as const;

for (const envName of requiredEnv) {
  if (!process.env[envName]) {
    throw new Error(
      `Missing required environment variable: ${envName}. ` +
        "Set this value in your local .env file and in Netlify site settings."
    );
  }
}

const globalForPrisma = global as unknown as {
  prisma: PrismaClient;
};

export const prisma =
  globalForPrisma.prisma ||
  new PrismaClient();

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = prisma;
}