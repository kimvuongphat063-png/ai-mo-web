import "dotenv/config";
import { config as loadEnv } from "dotenv";
import path from "node:path";
import { randomBytes } from "node:crypto";
import { PrismaClient } from "../src/generated/prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";

loadEnv({ path: path.resolve(process.cwd(), ".env.local") });

const KEY_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

function generateKey(prefix = "VS"): string {
  const bytes = randomBytes(16);
  const groups: string[] = [];
  for (let g = 0; g < 4; g++) {
    let chunk = "";
    for (let i = 0; i < 4; i++) {
      chunk += KEY_ALPHABET[bytes[g * 4 + i] % KEY_ALPHABET.length];
    }
    groups.push(chunk);
  }
  return `${prefix}-${groups.join("-")}`;
}

function getArg(name: string): string | undefined {
  const idx = process.argv.indexOf(`--${name}`);
  if (idx === -1 || idx + 1 >= process.argv.length) return undefined;
  return process.argv[idx + 1];
}

async function main() {
  const qty = Math.min(Math.max(Number(getArg("qty") ?? "1"), 1), 100);
  const maxDevices = Math.min(Math.max(Number(getArg("devices") ?? "2"), 1), 10);
  const planName = getArg("plan") ?? "Voice Studio Pro";
  const buyerEmail = getArg("email") ?? null;
  const buyerName = getArg("name") ?? null;
  const productSlug = getArg("product") ?? "voice-studio";
  const daysStr = getArg("days");
  const expiresAt = daysStr
    ? new Date(Date.now() + Number(daysStr) * 24 * 60 * 60 * 1000)
    : null;

  const url = process.env.DATABASE_URL;
  if (!url) {
    console.error("Thiếu DATABASE_URL trong .env.local");
    process.exit(1);
  }

  const adapter = new PrismaPg({ connectionString: url });
  const prisma = new (PrismaClient as unknown as new (opts: unknown) => PrismaClient)({
    adapter,
  });

  try {
    const keys: string[] = [];
    for (let i = 0; i < qty; i++) {
      const key = generateKey("VS");
      await prisma.license.create({
        data: {
          key,
          productSlug,
          planName,
          maxDevices,
          buyerEmail,
          buyerName,
          expiresAt,
        },
      });
      keys.push(key);
    }

    console.log(`\nĐã tạo ${keys.length} license key (${planName}, tối đa ${maxDevices} máy):`);
    for (const k of keys) {
      console.log(`  ${k}`);
    }
    console.log("");
  } finally {
    await prisma.$disconnect();
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
