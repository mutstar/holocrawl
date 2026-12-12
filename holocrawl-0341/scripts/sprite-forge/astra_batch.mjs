#!/usr/bin/env node
// HoloCrawl Permanent Parallel Astra Batch Runner (6-8x True Concurrency)
// Bypasses single-MCP-server tool serialization by spawning `codex.exe exec` concurrently
// via a worker pool (default concurrency = 6). Supports `--ignore-user-config` + priority tier
// to skip heavy Codex desktop plugin/MCP startup overhead.
//
// Usage:
//   node holocrawl-0341/scripts/sprite-forge/astra_batch.mjs <jobs.json> [--concurrency 6] [--use-user-config]
//
// jobs.json format:
// {
//   "cwd": "c:\\Users\\IN\\Documents\\ChatGPT\\Game\\HoloCrawl",
//   "model": "gpt-6.3-astra",
//   "reasoning_effort": "low",
//   "sandbox": "read-only",
//   "service_tier": "priority",
//   "ignore_user_config": true,
//   "jobs": [
//     {
//       "name": "seats_magenta",
//       "images": [".../ask_seats_magenta/reference.png"],
//       "copy_images_to": ".../raw/seats_magenta",
//       "prompt": "Call imagegen ONCE ..."
//     }
//   ]
// }

import { spawn, execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

let cachedBin = null;
function parseCodexVersion(bin) {
  try {
    const out = execFileSync(bin, ['--version'], {
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'ignore'],
      timeout: 4000,
    }).trim();
    const m = out.match(/(\d+)\.(\d+)\.(\d+)(?:-(.+))?/);
    if (!m) return [0, 0, 0, 0, ''];
    return [Number(m[1]), Number(m[2]), Number(m[3]), m[4] ? 0 : 1, m[4] || ''];
  } catch {
    return [-1, 0, 0, 0, ''];
  }
}

function compareCodexVersion(a, b) {
  for (let i = 0; i < 4; i++) {
    if (a[i] !== b[i]) return a[i] - b[i];
  }
  return String(a[4]).localeCompare(String(b[4]));
}

function resolveCodexBinary() {
  if (cachedBin && fs.existsSync(cachedBin)) return cachedBin;
  if (process.env.CODEX_BIN && fs.existsSync(process.env.CODEX_BIN)) {
    cachedBin = process.env.CODEX_BIN;
    return cachedBin;
  }

  const candidates = new Set();
  if (process.platform === 'win32') {
    // 1. npm global native codex.exe (often newer than MSIX desktop app!)
    const appData = process.env.APPDATA || path.join(os.homedir(), 'AppData', 'Roaming');
    const npmNative = [
      path.join(appData, 'npm', 'node_modules', '@openai', 'codex', 'node_modules', '@openai', 'codex-win32-x64', 'vendor', 'x86_64-pc-windows-msvc', 'bin', 'codex.exe'),
      path.join(appData, 'npm', 'node_modules', '@openai', 'codex', 'node_modules', '@openai', 'codex-win32-arm64', 'vendor', 'aarch64-pc-windows-msvc', 'bin', 'codex.exe'),
    ];
    for (const p of npmNative) if (fs.existsSync(p)) candidates.add(p);

    // 2. OpenAI.Codex MSIX desktop app bundle
    try {
      const installLoc = execFileSync(
        'powershell.exe',
        ['-NoProfile', '-Command', '(Get-AppxPackage OpenAI.Codex | Select-Object -First 1 -ExpandProperty InstallLocation)'],
        { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'], timeout: 8000 }
      ).trim();
      if (installLoc) {
        const cand = path.join(installLoc, 'app', 'resources', 'codex.exe');
        if (fs.existsSync(cand)) candidates.add(cand);
      }
    } catch { /* fall through */ }
  }

  // 3. PATH executables (prefer native .exe on Windows)
  try {
    const out = execFileSync(process.platform === 'win32' ? 'where.exe' : 'which', ['codex'], {
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'ignore'],
      timeout: 5000,
    }).trim();
    for (const raw of out.split(/\r?\n/).map(s => s.trim()).filter(Boolean)) {
      if (fs.existsSync(raw) && (process.platform !== 'win32' || /\.exe$/i.test(raw))) {
        candidates.add(raw);
      }
    }
  } catch { /* ignore */ }

  let bestBin = null;
  let bestVer = [-1, 0, 0, 0, ''];
  for (const cand of candidates) {
    const ver = parseCodexVersion(cand);
    if (compareCodexVersion(ver, bestVer) > 0) {
      bestVer = ver;
      bestBin = cand;
    }
  }
  if (bestBin) {
    cachedBin = bestBin;
    return cachedBin;
  }
  throw new Error('codex.exe not found');
}

function collectGeneratedImages(threadId, textChunks) {
  const found = new Set();
  if (threadId) {
    const genDir = path.join(os.homedir(), '.codex', 'generated_images', threadId);
    if (fs.existsSync(genDir)) {
      try {
        for (const entry of fs.readdirSync(genDir)) {
          if (/\.(png|jpg|jpeg|webp)$/i.test(entry)) {
            const full = path.join(genDir, entry);
            if (fs.statSync(full).isFile()) found.add(full.replace(/\\/g, '/'));
          }
        }
      } catch { /* ignore */ }
    }
  }
  const combined = textChunks.join('\n');
  const pathRegex = /[A-Za-z]:[\\/][^\s<>")'`]+?\.(?:png|jpg|jpeg|webp)/gi;
  for (const m of combined.matchAll(pathRegex)) {
    const p = m[0].replace(/\\/g, '/');
    if (fs.existsSync(p)) found.add(p);
  }
  return Array.from(found);
}

function parseJsonl(stdout) {
  let threadId = null;
  let usage = null;
  const messages = [];
  const errors = [];
  for (const line of stdout.split(/\r?\n/)) {
    const t = line.trim();
    if (!t) continue;
    try {
      const ev = JSON.parse(t);
      if (ev.type === 'thread.started' && ev.thread_id) threadId = ev.thread_id;
      else if (ev.type === 'item.completed' && ev.item) {
        if (ev.item.type === 'agent_message' && typeof ev.item.text === 'string') messages.push(ev.item.text);
        else if (ev.item.type === 'error' && ev.item.message) errors.push(ev.item.message);
      } else if (ev.type === 'turn.completed' && ev.usage) usage = ev.usage;
      else if (ev.type === 'error' && ev.message) errors.push(ev.message);
    } catch { /* ignore */ }
  }
  return { threadId, usage, messages, errors };
}

function runOne(bin, cfg, job) {
  const t0 = Date.now();
  const model = job.model || cfg.model || 'gpt-6.3-astra';
  const effort = job.reasoning_effort || cfg.reasoning_effort || 'low';
  const sandbox = job.sandbox || cfg.sandbox || 'read-only';
  const cwd = job.cwd || cfg.cwd;
  const timeoutMs = job.timeout_ms || cfg.timeout_ms || 240_000;
  const ignoreUserCfg = job.ignore_user_config !== undefined ? job.ignore_user_config : (cfg.ignore_user_config !== false);
  const serviceTier = job.service_tier !== undefined ? job.service_tier : (cfg.service_tier || 'priority');
  const images = Array.isArray(job.images) ? job.images : [];

  for (const img of images) {
    if (!fs.existsSync(img)) {
      return Promise.resolve({ name: job.name, ok: false, elapsed_s: 0, error: `Missing image: ${img}` });
    }
  }

  const args = [
    'exec',
    '-m', model,
    '-c', `model_reasoning_effort="${effort}"`,
    '-s', sandbox,
    '--json',
    '--skip-git-repo-check',
  ];
  if (ignoreUserCfg) args.push('--ignore-user-config');
  if (serviceTier) args.push('-c', `service_tier="${serviceTier}"`);
  if (cwd) args.push('-C', cwd);
  for (const img of images) args.push('-i', img);
  args.push('-');

  return new Promise(resolve => {
    const child = spawn(bin, args, {
      cwd: cwd && fs.existsSync(cwd) ? cwd : undefined,
      stdio: ['pipe', 'pipe', 'pipe'],
      windowsHide: true,
    });
    let stdout = '';
    let stderr = '';
    let timedOut = false;
    const timer = setTimeout(() => {
      timedOut = true;
      try { child.kill('SIGTERM'); } catch {}
      setTimeout(() => { try { child.kill('SIGKILL'); } catch {} }, 3000);
    }, timeoutMs);

    child.stdout.setEncoding('utf8');
    child.stderr.setEncoding('utf8');
    child.stdout.on('data', d => { stdout += d; });
    child.stderr.on('data', d => { stderr += d; });
    child.on('error', err => {
      clearTimeout(timer);
      resolve({ name: job.name, ok: false, elapsed_s: +((Date.now() - t0) / 1000).toFixed(1), error: String(err) });
    });
    child.on('close', code => {
      clearTimeout(timer);
      const parsed = parseJsonl(stdout);
      const gen = collectGeneratedImages(parsed.threadId, parsed.messages);
      const copied = [];
      if (job.copy_images_to && gen.length) {
        fs.mkdirSync(job.copy_images_to, { recursive: true });
        for (const src of gen) {
          const dst = path.join(job.copy_images_to, path.basename(src));
          fs.copyFileSync(src, dst);
          copied.push(dst.replace(/\\/g, '/'));
        }
      }
      const elapsed_s = +((Date.now() - t0) / 1000).toFixed(1);
      const ok = code === 0 && !timedOut && gen.length > 0;
      const inTok = parsed.usage ? parsed.usage.input_tokens : 0;
      console.log(
        `[${ok ? 'OK  ' : 'FAIL'}] ${job.name.padEnd(24)} ${String(elapsed_s).padStart(5)}s  imgs=${gen.length}  inTok=${inTok}` +
        (ok ? '' : `  code=${code} to=${timedOut} err=${(parsed.errors[0] || stderr.trim()).slice(0, 140)}`)
      );
      resolve({
        name: job.name,
        ok,
        exit_code: code,
        timed_out: timedOut,
        elapsed_s,
        thread_id: parsed.threadId,
        input_tokens: inTok,
        generated_images: gen,
        copied_images: copied,
        final_message: parsed.messages.length ? parsed.messages[parsed.messages.length - 1] : '',
        errors: parsed.errors,
        stderr_head: stderr ? stderr.slice(0, 400) : '',
      });
    });

    child.stdin.write(job.prompt, 'utf8');
    child.stdin.end();
  });
}

async function main() {
  const argv = process.argv.slice(2);
  if (!argv.length) {
    console.error('Usage: node astra_batch.mjs <jobs.json> [--concurrency 6] [--use-user-config]');
    process.exit(2);
  }
  const jobsPath = path.resolve(argv[0]);
  let concurrency = 6;
  let forceUserCfg = false;
  for (let i = 1; i < argv.length; i++) {
    if (argv[i] === '--concurrency' && argv[i + 1]) concurrency = Math.max(1, parseInt(argv[++i], 10) || 6);
    else if (argv[i] === '--use-user-config') forceUserCfg = true;
  }

  const cfg = JSON.parse(fs.readFileSync(jobsPath, 'utf8'));
  if (forceUserCfg) cfg.ignore_user_config = false;
  const jobs = cfg.jobs || [];
  const bin = resolveCodexBinary();
  const wallStart = Date.now();
  console.log(`Astra Batch Runner: ${jobs.length} jobs, concurrency=${concurrency}, ignore_user_config=${cfg.ignore_user_config !== false}, bin=${path.basename(bin)}`);

  const results = new Array(jobs.length);
  let cursor = 0;
  async function worker() {
    while (true) {
      const idx = cursor++;
      if (idx >= jobs.length) return;
      results[idx] = await runOne(bin, cfg, jobs[idx]);
    }
  }
  const workers = Array.from({ length: Math.min(concurrency, jobs.length) }, () => worker());
  await Promise.all(workers);

  const wallS = +((Date.now() - wallStart) / 1000).toFixed(1);
  const okCnt = results.filter(r => r && r.ok).length;
  console.log(`\nDONE: ${okCnt}/${jobs.length} succeeded in ${wallS}s wall time (avg ${(wallS / Math.max(1, jobs.length)).toFixed(1)}s/sprite effective)`);

  const reportPath = jobsPath.replace(/\.json$/i, '.report.json');
  fs.writeFileSync(reportPath, JSON.stringify({ wall_s: wallS, ok: okCnt, total: jobs.length, results }, null, 2));
  if (okCnt < jobs.length) process.exitCode = 1;
}

main().catch(err => {
  console.error(err);
  process.exit(1);
});
