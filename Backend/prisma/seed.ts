import { PrismaClient } from "@prisma/client";
const prisma = new PrismaClient();

async function main() {
  const roles = [
    { name: "Administrator", slug: "admin", color: "#FF0000", isAdmin: true },
    { name: "Moderator", slug: "moderator", color: "#00A8E8", isModerator: true },
    { name: "Verified", slug: "verified", color: "#27AE60" },
    { name: "Member", slug: "member", color: "#95A5A6" },
    { name: "Newbie", slug: "newbie", color: "#7F8C8D" },
    { name: "Banned", slug: "banned", color: "#C0392B" },
  ];
  for (const r of roles) {
    await prisma.role.upsert({ where: { slug: r.slug }, update: {}, create: r });
  }

  const cats = [
    { name: "Vulnerabilities", slug: "vulnerabilities", sortOrder: 1 },
    { name: "Security", slug: "security", sortOrder: 2 },
    { name: "Malware", slug: "malware", sortOrder: 3 },
    { name: "Cryptography", slug: "cryptography", sortOrder: 4 },
    { name: "Cracking and Reversing", slug: "reversing", sortOrder: 5 },
    { name: "Wireless", slug: "wireless", sortOrder: 6 },
    { name: "Anonymity", slug: "anonymity", sortOrder: 7 },
  ];
  for (const c of cats) {
    await prisma.category.upsert({ where: { slug: c.slug }, update: {}, create: c });
  }

  const vuln = await prisma.category.findUnique({ where: { slug: "vulnerabilities" } });
  if (vuln) {
    await prisma.category.upsert({
      where: { slug: "network" }, update: {},
      create: { name: "Network", slug: "network", parentId: vuln.id, sortOrder: 1 },
    });
    await prisma.category.upsert({
      where: { slug: "pentest" }, update: {},
      create: { name: "Pentesting", slug: "pentest", parentId: vuln.id, sortOrder: 2 },
    });
  }
  console.log("Seed done");
}

main().finally(() => prisma.$disconnect());