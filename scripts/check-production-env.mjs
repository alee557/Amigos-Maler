import fs from "node:fs/promises";
import path from "node:path";

async function loadEnv(file) {
  try {
    const content = await fs.readFile(path.join(process.cwd(), file), "utf8");
    for (const line of content.split(/\r?\n/)) {
      const match = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/);
      if (match && !process.env[match[1]]) process.env[match[1]] = match[2].replace(/^["']|["']$/g, "");
    }
  } catch (error) {
    if (error.code !== "ENOENT") throw error;
  }
}

await loadEnv(".env.local");
await loadEnv(".env");

const problems = [];
const required = (name) => {
  if (!process.env[name]?.trim()) problems.push(`${name} is missing.`);
};

required("DATABASE_URL");
required("CUSTOMER_PORTAL_SESSION_SECRET");
required("SESSION_SECRET");
required("RESEND_API_KEY");
required("OFFER_EMAIL_FROM");
required("CONTACT_NOTIFICATION_EMAIL");

for (const name of ["CUSTOMER_PORTAL_SESSION_SECRET", "SESSION_SECRET"]) {
  const value = process.env[name] || "";
  if (value && (value.length < 32 || /local-development|replace-with|change-before/i.test(value))) {
    problems.push(`${name} must be replaced with a unique production secret of at least 32 characters.`);
  }
}

const origin = process.env.SITE_ORIGIN || "";
if (!origin.startsWith("https://")) problems.push("SITE_ORIGIN must be the final HTTPS website address.");
if (process.env.SITE_INDEXING !== "enabled") problems.push("SITE_INDEXING must be enabled for the public production launch.");

if (problems.length) {
  console.error("Production launch configuration is incomplete:\n- " + problems.join("\n- "));
  process.exitCode = 1;
} else {
  console.log("Production environment preflight passed.");
}
