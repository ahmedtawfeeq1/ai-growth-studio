#!/usr/bin/env node
/**
 * AI Growth Studio — Preflight Safety Check (scripts/preflight_safety_check.mjs)
 *
 * Reads ALL financial, consolidation, tracking, creative, and schedule guardrails
 * dynamically from config/guardrails.json and validates every staged JSON payload
 * in campaigns/drafts/ before any Meta Ads or TikTok Ads write tool is called.
 */

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const WORKSPACE_ROOT = path.resolve(__dirname, "..");
const GUARDRAILS_FILE = path.join(WORKSPACE_ROOT, "config", "guardrails.json");
const DRAFTS_DIR = path.join(WORKSPACE_ROOT, "campaigns", "drafts");

const guardrails = JSON.parse(fs.readFileSync(GUARDRAILS_FILE, "utf8"));
const budget = guardrails.budget_guardrails;
const consol = guardrails.campaign_consolidation_rules;
const safety = guardrails.staging_and_execution_safety;
const schedule = guardrails.schedule;

const CURRENCY = budget.account_currency;
const MULTIPLIER = budget.minor_unit_multiplier;
const HARD_DAILY_CEILING = budget.hard_daily_ceiling;
const MAX_MONTHLY_SPEND = budget.max_monthly_spend;
const MIN_META_MINOR = Math.round(budget.min_single_campaign_daily_budget * MULTIPLIER);
const MAX_META_MINOR = Math.round(budget.hard_daily_ceiling * MULTIPLIER);
const FORBIDDEN_EVENTS = new Set((consol.forbidden_optimization_events || []).map((e) => e.toUpperCase()));
const REQUIRED_UTMS = safety.required_utm_params || ["utm_source", "utm_medium", "utm_campaign", "utm_content"];
const SAFE_TOP = safety.require_safe_zone_margins_9x16?.top_pct ?? 14;
const SAFE_BOTTOM = safety.require_safe_zone_margins_9x16?.bottom_pct ?? 20;

const errors = [];
const warnings = [];
let checksRun = 0;

function assertCheck(condition, message) {
  checksRun += 1;
  if (!condition) errors.push(message);
}

function validateUrlUtms(urlStr, contextLabel) {
  try {
    const parsed = new URL(urlStr);
    for (const param of REQUIRED_UTMS) {
      assertCheck(
        parsed.searchParams.has(param) && parsed.searchParams.get(param).length > 0,
        `[${contextLabel}] Missing required UTM parameter '${param}' in URL: ${urlStr}`
      );
    }
  } catch (err) {
    errors.push(`[${contextLabel}] Invalid destination_url '${urlStr}': ${err.message}`);
  }
}

function main() {
  if (!fs.existsSync(DRAFTS_DIR)) {
    console.error(`[FAIL] Drafts directory not found: ${DRAFTS_DIR}`);
    process.exit(1);
  }

  const draftFiles = fs.readdirSync(DRAFTS_DIR).filter((f) => f.endsWith(".json")).sort();
  if (draftFiles.length === 0) {
    console.error(`[FAIL] No staged JSON payloads found in ${DRAFTS_DIR}.`);
    process.exit(1);
  }

  let totalDailySpend = 0;
  let totalMetaCampaigns = 0;
  let totalTikTokCampaigns = 0;

  for (const fileName of draftFiles) {
    const payload = JSON.parse(fs.readFileSync(path.join(DRAFTS_DIR, fileName), "utf8"));

    if (String(payload.platform || "").startsWith("meta_ads")) {
      assertCheck(
        payload.account_currency === CURRENCY,
        `[${fileName}] account_currency must be ${CURRENCY} (found '${payload.account_currency}')`
      );
      assertCheck(
        payload.minor_unit_multiplier === MULTIPLIER,
        `[${fileName}] minor_unit_multiplier must be ${MULTIPLIER} (found '${payload.minor_unit_multiplier}')`
      );

      for (const camp of payload.campaigns || []) {
        totalMetaCampaigns += 1;
        const label = `${fileName} -> Campaign(${camp.name})`;
        assertCheck(
          camp.status === safety.default_meta_status,
          `[${label}] Status MUST be ${safety.default_meta_status} (found '${camp.status}')`
        );
        assertCheck(
          Number.isInteger(camp.daily_budget),
          `[${label}] daily_budget must be integer minor units`
        );
        assertCheck(
          camp.daily_budget >= MIN_META_MINOR && camp.daily_budget <= MAX_META_MINOR,
          `[${label}] daily_budget (${camp.daily_budget} minor units) outside safe range [${MIN_META_MINOR}..${MAX_META_MINOR}]`
        );

        totalDailySpend += camp.daily_budget / MULTIPLIER;

        for (const adset of camp.adsets || []) {
          const adsetLabel = `${label} -> AdSet(${adset.name})`;
          assertCheck(adset.status === safety.default_meta_status, `[${adsetLabel}] Status MUST be ${safety.default_meta_status}`);
          const eventType = adset.promoted_object?.custom_event_type || "";
          assertCheck(
            !FORBIDDEN_EVENTS.has(eventType.toUpperCase()),
            `[${adsetLabel}] Forbidden optimization event '${eventType}'`
          );

          for (const ad of adset.ads || []) {
            const adLabel = `${adsetLabel} -> Ad(${ad.name})`;
            assertCheck(ad.status === safety.default_meta_status, `[${adLabel}] Status MUST be ${safety.default_meta_status}`);
            assertCheck(Boolean(ad.angle_id), `[${adLabel}] Missing angle_id`);
            validateUrlUtms(ad.destination_url, adLabel);

            if (ad.aspect_ratio === "9:16") {
              assertCheck(
                ad.safe_zone_verified === true &&
                  ad.safe_zone_margins?.top_pct >= SAFE_TOP &&
                  ad.safe_zone_margins?.bottom_pct >= SAFE_BOTTOM,
                `[${adLabel}] 9:16 creative fails safe zone margins (requires top >= ${SAFE_TOP}%, bottom >= ${SAFE_BOTTOM}%)`
              );
            }
          }
        }
      }
    } else if (String(payload.platform || "").startsWith("tiktok_ads")) {
      assertCheck(
        payload.account_currency === CURRENCY,
        `[${fileName}] account_currency must be ${CURRENCY} (found '${payload.account_currency}')`
      );
      for (const camp of payload.campaigns || []) {
        totalTikTokCampaigns += 1;
        const label = `${fileName} -> TikTokCampaign(${camp.campaign_name})`;
        assertCheck(
          camp.operation_status === safety.default_tiktok_status,
          `[${label}] operation_status MUST be ${safety.default_tiktok_status} (found '${camp.operation_status}')`
        );
        totalDailySpend += Number(camp.budget || 0);

        for (const ag of camp.adgroups || []) {
          const agLabel = `${label} -> AdGroup(${ag.adgroup_name})`;
          assertCheck(ag.operation_status === safety.default_tiktok_status, `[${agLabel}] operation_status MUST be ${safety.default_tiktok_status}`);
          for (const ad of ag.ads || []) {
            const adLabel = `${agLabel} -> Ad(${ad.ad_name})`;
            assertCheck(ad.operation_status === safety.default_tiktok_status, `[${adLabel}] operation_status MUST be ${safety.default_tiktok_status}`);
            validateUrlUtms(ad.destination_url, adLabel);
            if (ad.aspect_ratio === "9:16") {
              assertCheck(
                ad.safe_zone_verified === true &&
                  ad.safe_zone_margins?.top_pct >= SAFE_TOP &&
                  ad.safe_zone_margins?.bottom_pct >= SAFE_BOTTOM,
                `[${adLabel}] 9:16 TikTok creative fails safe zone margins (requires top >= ${SAFE_TOP}%, bottom >= ${SAFE_BOTTOM}%)`
              );
            }
          }
        }
      }
    }
  }

  assertCheck(
    totalMetaCampaigns <= consol.max_active_meta_campaigns,
    `Account Consolidation Violation: Found ${totalMetaCampaigns} Meta campaigns (max allowed = ${consol.max_active_meta_campaigns})`
  );
  assertCheck(
    totalTikTokCampaigns <= consol.max_active_tiktok_campaigns,
    `Account Consolidation Violation: Found ${totalTikTokCampaigns} TikTok campaigns (max allowed = ${consol.max_active_tiktok_campaigns})`
  );
  assertCheck(
    totalDailySpend <= HARD_DAILY_CEILING,
    `Total daily spend (${totalDailySpend} ${CURRENCY}) exceeds hard ceiling (${HARD_DAILY_CEILING} ${CURRENCY})`
  );

  const tz = schedule.timezone || "UTC";
  const localDay = new Intl.DateTimeFormat("en-US", { timeZone: tz, weekday: "long" }).format(new Date());
  if ((schedule.no_human_prompt_days || []).includes(localDay)) {
    warnings.push(
      `Review Schedule Notice: Today is ${localDay} (${tz}). Automated checks are allowed; defer human approval prompts to the next working day.`
    );
  }

  console.log("==================================================================");
  console.log("AI Growth Studio — Preflight Safety Verification Summary");
  console.log("==================================================================");
  console.log(`  Guardrails config     : config/guardrails.json (${CURRENCY}, x${MULTIPLIER})`);
  console.log(`  Draft files inspected : ${draftFiles.length}`);
  console.log(`  Assertions executed   : ${checksRun}`);
  console.log(`  Meta Campaigns        : ${totalMetaCampaigns} (${safety.default_meta_status})`);
  console.log(`  TikTok Campaigns      : ${totalTikTokCampaigns} (${safety.default_tiktok_status})`);
  console.log(
    `  Combined Daily Budget : ${totalDailySpend.toLocaleString()} ${CURRENCY}/day (${(totalDailySpend * 30).toLocaleString()} ${CURRENCY}/30d vs. ${MAX_MONTHLY_SPEND.toLocaleString()} ${CURRENCY} cap)`
  );
  for (const w of warnings) console.log(`  [NOTE] ${w}`);

  if (errors.length > 0) {
    console.error("\n[PREFLIGHT FAILED] Guardrail violations detected:");
    for (const err of errors) console.error(`  - ${err}`);
    process.exit(1);
  }

  console.log("\n[PREFLIGHT PASSED] Minor currency units, paused statuses, optimization events, safe zones, and UTMs verified.");
}

main();
