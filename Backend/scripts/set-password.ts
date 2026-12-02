import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  const [username, newPassword] = process.argv.slice(2);
  if (!username || !newPassword) {
    console.log("Usage: npx tsx scripts/set-password.ts <username> <newPassword>");
    return;
  }
  await prisma.user.update({
    where: { username },
    data: { passwordHash: bcrypt.hashSync(newPassword, 12) },
  });
  console.log("Password updated for", username);
}

main().finally(() => prisma.$disconnect());