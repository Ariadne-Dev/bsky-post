#!/usr/bin/env node
import { BskyAgent } from "@atproto/api";
import { config } from "dotenv";
import { existsSync } from "node:fs";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const envPath = resolve(__dirname, "..", ".env");

if (existsSync(envPath)) {
  config({ path: envPath });
}

function usage(): never {
  console.error(`Usage:
  bsky-post "Your message here"
  bsky-post --file message.txt
  bsky-post --dry-run "Preview without posting"

Environment (see .env.example):
  BSKY_HANDLE, BSKY_APP_PASSWORD
`);
  process.exit(1);
}

function requireEnv(name: string): string {
  const value = process.env[name]?.trim();
  if (!value) {
    console.error(`Missing ${name}. Copy .env.example to .env and add your Bluesky credentials.`);
    process.exit(1);
  }
  return value;
}

async function readFileArg(path: string): Promise<string> {
  const { readFile } = await import("node:fs/promises");
  const text = (await readFile(path, "utf8")).trim();
  if (!text) {
    console.error(`File is empty: ${path}`);
    process.exit(1);
  }
  return text;
}

async function main(): Promise<void> {
  const args = process.argv.slice(2);
  if (args.length === 0) usage();

  let dryRun = false;
  const positional: string[] = [];

  for (let i = 0; i < args.length; i++) {
    const arg = args[i];
    if (arg === "--dry-run") {
      dryRun = true;
    } else if (arg === "--file") {
      const path = args[++i];
      if (!path) usage();
      positional.push(await readFileArg(path));
    } else if (arg.startsWith("-")) {
      usage();
    } else {
      positional.push(arg);
    }
  }

  const text = positional.join(" ").trim();
  if (!text) usage();

  if (text.length > 300) {
    console.error(`Message is ${text.length} characters (max 300 for Bluesky posts).`);
    process.exit(1);
  }

  if (dryRun) {
    console.log("Dry run — would post:\n");
    console.log(text);
    console.log(`\n(${text.length}/300 characters)`);
    return;
  }

  const agent = new BskyAgent({ service: "https://bsky.social" });
  await agent.login({
    identifier: requireEnv("BSKY_HANDLE"),
    password: requireEnv("BSKY_APP_PASSWORD"),
  });

  const { uri, cid } = await agent.post({
    text,
    createdAt: new Date().toISOString(),
  });

  const handle = agent.session?.handle ?? requireEnv("BSKY_HANDLE");
  const rkey = uri.split("/").pop();
  console.log(`Posted: https://bsky.app/profile/${handle}/post/${rkey}`);
  console.log(`CID: ${cid}`);
}

main().catch((err: unknown) => {
  console.error(err instanceof Error ? err.message : err);
  process.exit(1);
});
