#!/usr/bin/env node
/**
 * Blocks sensitive env/secret paths from being staged, tracked, or pushed.
 * Usage: node scripts/guard-no-secrets.mjs --staged | --tracked | --push
 */

import { execSync } from "node:child_process";
import { basename } from "node:path";

const ALLOWED = new Set([".env.example"]);

function normalizePath(filePath) {
  return filePath.replace(/\\/g, "/").toLowerCase();
}

function isDenied(filePath) {
  const norm = normalizePath(filePath);
  const base = basename(norm);

  if (ALLOWED.has(base)) {
    return false;
  }

  if (base === ".env") {
    return true;
  }

  if (base.startsWith(".env.")) {
    return true;
  }

  if (base.endsWith(".pem") || base.endsWith(".key")) {
    return true;
  }

  if (base === "credentials.json") {
    return true;
  }

  if (base.startsWith("service-account") && base.endsWith(".json")) {
    return true;
  }

  if (norm.includes("/secrets/") || norm.startsWith("secrets/")) {
    return true;
  }

  if (norm.includes(".vercel/.env")) {
    return true;
  }

  return false;
}

function runGit(args) {
  return execSync(["git", ...args].join(" "), {
    encoding: "utf8",
    stdio: ["pipe", "pipe", "pipe"],
  }).trim();
}

function getStagedFiles() {
  const out = runGit(["diff", "--cached", "--name-only", "--diff-filter=ACMR"]);
  return out ? out.split("\n").filter(Boolean) : [];
}

function getTrackedFiles() {
  const out = runGit(["ls-files"]);
  return out ? out.split("\n").filter(Boolean) : [];
}

function getFilesForPushRange(remoteOid, localOid) {
  const zero = "0".repeat(40);
  if (!localOid || localOid === zero) {
    return [];
  }
  if (remoteOid && remoteOid !== zero) {
    const diff = runGit(["diff", "--name-only", remoteOid, localOid]);
    return diff ? diff.split("\n").filter(Boolean) : [];
  }
  const diff = runGit(["diff", "--name-only", `${zero}..${localOid}`]);
  return diff ? diff.split("\n").filter(Boolean) : [];
}

function fail(mode, denied) {
  console.error(
    `\n[guard-no-secrets] Blocked ${mode}: sensitive file path(s) detected:\n`
  );
  for (const f of denied) {
    console.error(`  - ${f}`);
  }
  console.error(`
Remediate:
  git reset HEAD <file>     # if staged by mistake
  git rm --cached <file>    # if already tracked — then commit the removal

Only .env.example (empty template) may be committed. Never commit .env.local or other env files.
`);
  process.exit(1);
}

function main() {
  const mode = process.argv[2];
  const validModes = ["--staged", "--tracked", "--push", "--push-range"];
  if (!mode || !validModes.includes(mode)) {
    console.error(
      "Usage: node scripts/guard-no-secrets.mjs --staged | --tracked | --push-range <remote_oid> <local_oid>"
    );
    process.exit(1);
  }

  let files = [];
  if (mode === "--staged") {
    files = getStagedFiles();
  } else if (mode === "--tracked") {
    files = getTrackedFiles();
  } else if (mode === "--push-range") {
    const remoteOid = process.argv[3];
    const localOid = process.argv[4];
    files = getFilesForPushRange(remoteOid, localOid);
  }

  const denied = files.filter(isDenied);
  if (denied.length > 0) {
    fail(mode.replace(/^--/, ""), denied);
  }
}

main();
