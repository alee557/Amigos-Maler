import fs from "node:fs/promises";
import path from "node:path";
import { sql } from "@/lib/db";
import { DEFAULT_PRICING_SETTINGS } from "./pricingSettings";
import { normalizePricingUpdates } from "./pricingValidation";

const DATA_FILE_PATH = path.join(process.cwd(), "src", "data", "pricing-settings.json");

/**
 * In-memory cached settings to prevent unnecessary disk/db reads on every high-frequency calculation.
 */
let memoryCache = null;
let cacheTimestamp = 0;
const CACHE_TTL_MS = 2000; // 2 seconds

/**
 * Reads settings from the JSON fallback file.
 */
async function readFromFile() {
  try {
    const raw = await fs.readFile(DATA_FILE_PATH, "utf-8");
    const parsed = JSON.parse(raw);
    return { ...DEFAULT_PRICING_SETTINGS, ...parsed };
  } catch (err) {
    console.warn("Could not read pricing-settings.json, using defaults:", err.message);
    return { ...DEFAULT_PRICING_SETTINGS };
  }
}

/**
 * Loads dynamic pricing settings.
 * First tries to load from PostgreSQL pricing_settings table.
 * Local development can fall back to JSON; production fails closed when PostgreSQL is unavailable.
 */
export async function loadPricingSettings() {
  const now = Date.now();
  if (memoryCache && now - cacheTimestamp < CACHE_TTL_MS) {
    return memoryCache;
  }

  let dbSettings = null;
  try {
    const rows = await sql`select key, value from pricing_settings`;
    if (rows && rows.length > 0) {
      dbSettings = {};
      for (const row of rows) {
        const num = Number(row.value);
        if (!Number.isNaN(num)) {
          dbSettings[row.key] = num;
        }
      }
    }
  } catch (error) {
    if (process.env.NODE_ENV === "production") throw error;
  }

  const fileSettings = await readFromFile();
  const merged = {
    ...DEFAULT_PRICING_SETTINGS,
    ...fileSettings,
    ...(dbSettings || {})
  };

  memoryCache = merged;
  cacheTimestamp = now;
  return merged;
}

export async function loadMeasuredPricing() {
  const [snapshot] = await sql`
    select
      coalesce((select jsonb_object_agg(key, value) from pricing_settings), '{}'::jsonb) as rates,
      coalesce((select max(id)::text from pricing_change_history), '0') as revision
  `;
  return {
    settings: { ...DEFAULT_PRICING_SETTINGS, ...Object.fromEntries(Object.entries(snapshot.rates).map(([key, value]) => [key, Number(value)])) },
    revision: snapshot.revision
  };
}

export async function canManagePricing(email) {
  const [admin] = await sql`select can_manage_pricing as allowed from admins where email = ${email}`;
  return admin?.allowed === true || Boolean(admin && email === process.env.ADMIN_EMAIL?.trim().toLowerCase());
}

export async function getPricingHistory() {
  return sql`select id::text, administrator, action, changes, changed_at as "changedAt"
    from pricing_change_history order by id desc limit 30`;
}

export async function savePricingSettings(updates, administrator, action = "update") {
  const normalized = normalizePricingUpdates(updates, DEFAULT_PRICING_SETTINGS);
  if (!administrator) throw new TypeError("Administrator is required.");
  if (!normalized.length) return loadPricingSettings();
  await sql.begin(async (transaction) => {
    await transaction`select pg_advisory_xact_lock(hashtext('amigos_pricing_settings'))`;
    const keys = normalized.map(({ key }) => key);
    const rows = await transaction`select key, value from pricing_settings where key in ${transaction(keys)}`;
    const current = new Map(rows.map(({ key, value }) => [key, Number(value)]));
    const changes = [];
    for (const { key, value } of normalized) {
      const before = current.get(key) ?? DEFAULT_PRICING_SETTINGS[key];
      if (before === value) continue;
      await transaction`
        insert into pricing_settings (key, value, updated_at)
        values (${key}, ${String(value)}, now())
        on conflict (key) do update set value = excluded.value, updated_at = now()
      `;
      changes.push({ key, before, after: value });
      current.set(key, value);
    }
    if (changes.length) {
      await transaction`
        insert into pricing_change_history (administrator, action, changes)
        values (${administrator}, ${action}, ${transaction.json(changes)})
      `;
    }
  });
  memoryCache = null;
  return loadPricingSettings();
}

export async function resetToAverageDefaults(administrator) {
  return savePricingSettings(Object.entries(DEFAULT_PRICING_SETTINGS).map(([key, value]) => ({ key, value })),
    administrator, "reset_defaults");
}
