import dotenv from "dotenv";
import app from "./app";
import { prisma } from "./lib/prisma";

dotenv.config();

const PORT = process.env.PORT || 4000;

async function start() {
  try {
    await prisma.$connect();
    console.log("Connected to Postgres (Neon)");

    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });
  } catch (err) {
    console.error("Failed to start server:", err);
    process.exit(1);
  }
}

start();
