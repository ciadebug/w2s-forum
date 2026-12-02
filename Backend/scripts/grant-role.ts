import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  const [username, roleSlug] = process.argv.slice(2);
  if (!username || !roleSlug) {
    console.log("Usage: npx tsx scripts/grant-role.ts <username> <roleSlug>");
    return;
  }

  const user = await prisma.user.findUnique({ where: { username } });
  if (!user) {
    console.error("User not found:", username);
    process.exitCode = 1;
    return;
  }

  const role = await prisma.role.findUnique({ where: { slug: roleSlug } });
  if (!role) {
    console.error("Role not found:", roleSlug);
    process.exitCode = 1;
    return;
  }

  await prisma.userRole.upsert({
    where: { userId_roleId: { userId: user.id, roleId: role.id } },
    update: {},
    create: { userId: user.id, roleId: role.id },
  });

  console.log(`Role "${role.name}" granted to @${user.username}`);
}

main().finally(() => prisma.$disconnect());
