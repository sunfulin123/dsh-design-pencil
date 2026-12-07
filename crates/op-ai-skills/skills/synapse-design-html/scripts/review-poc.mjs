#!/usr/bin/env node
/** Fast local-server review and a frozen static-delivery capture using the same browser pipeline. */
import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { randomUUID } from "node:crypto";
import { fileURLToPath } from "node:url";
import { normalizeCapturePlan, runPocCapturePlan } from "./poc-browser-runner.mjs";
import { startStaticServer } from "./poc-preview-server.mjs";
import {
  preflightReview,
  snapshotSources,
  assertSnapshot,
  captureSourceResources,
  within,
  archiveEvidence,
} from "./poc-review-evidence.mjs";
import { collectSourceFiles, inferSurfaceScope } from "./verify-source.mjs";
const usage =
  "review-poc.mjs dev|final --source <task-directory> --out <task-directory> [--temp <temporary-directory>] [--url <local-dev-url> | --entry <static-html>] [--project <pnpm-project>] [--steps <plan.json>] [--sessions main,dialog,drawer] [--viewports 1440,390] [--scheme light|dark] [--scope app|page]";
const scripts = path.dirname(fileURLToPath(import.meta.url));
function parse(argv) {
  const [mode, ...args] = argv;
  if (mode === "--help") return { help: true };
  if (!["dev", "final"].includes(mode)) throw new Error(usage);
  const options = { mode };
  const flags = [
    "source",
    "out",
    "temp",
    "url",
    "entry",
    "project",
    "steps",
    "sessions",
    "viewports",
    "scheme",
    "scope",
    "timeout-ms",
  ];
  for (let i = 0; i < args.length; i += 2) {
    const key = args[i].slice(2);
    if (
      !args[i].startsWith("--") ||
      !flags.includes(key) ||
      !args[i + 1] ||
      options[key] !== undefined
    )
      throw new Error(usage);
    options[key] = args[i + 1];
  }
  if (!options.source || !options.out) throw new Error(usage);
  if (options.scheme && !["light", "dark"].includes(options.scheme))
    throw new Error("scheme must be light or dark");
  if (mode === "dev" && (!options.url || options.entry))
    throw new Error("Development review requires a running local-server --url");
  if (
    mode === "final" &&
    (options.url || (!options.entry && !options.project) || options.sessions || options.viewports)
  )
    throw new Error(
      "Final review requires static --entry or --project, and always covers the full required viewport set",
    );
  return options;
}
/** Canonical spelling of a path that may not exist yet: its deepest existing ancestor, realpath-resolved. */
function canonicalPath(target) {
  const missing = [];
  let current = target;
  while (!fs.existsSync(current)) {
    missing.unshift(path.basename(current));
    current = path.dirname(current);
  }
  return path.join(fs.realpathSync(current), ...missing);
}
/** Remove earlier final runs beside `keep`; their images were copied to history when this run started. */
function pruneEarlierEvidence(directory, keep) {
  for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
    const candidate = path.join(directory, entry.name);
    if (entry.isDirectory() && !entry.isSymbolicLink() && candidate !== keep)
      fs.rmSync(candidate, { recursive: true, force: true });
  }
}
function command(program, args, cwd, timeout = 120000) {
  const start = performance.now();
  const result = spawnSync(program, args, {
    cwd,
    encoding: "utf8",
    timeout,
    maxBuffer: 4 * 1024 * 1024,
  });
  if (result.error || result.status !== 0)
    throw new Error(
      `${program} ${args.join(" ")} failed: ${result.error?.message ?? result.stderr?.slice(-3000) ?? result.stdout?.slice(-3000)}`,
    );
  return { elapsedMs: performance.now() - start };
}
function capturePlan(options, baseUrl, runDir, out, businessUrl = baseUrl) {
  const raw = options.steps
    ? JSON.parse(fs.readFileSync(path.resolve(options.steps), "utf8"))
    : { sessions: [] };
  if (!Array.isArray(raw.sessions)) throw new Error("Review steps must contain sessions");
  let sessions = raw.sessions;
  if (options.mode === "dev") {
    const names = options.sessions?.split(",");
    if (names?.some((name) => !sessions.some((item) => item.name === name)))
      throw new Error("Selected review session was not found");
    sessions = names ? sessions.filter((item) => names.includes(item.name)) : sessions.slice(0, 3);
    if (options.viewports) {
      const widths = options.viewports.split(",").map(Number);
      if (widths.some((width) => !Number.isInteger(width) || width < 200 || width > 4096))
        throw new Error("Invalid review viewport");
      sessions = sessions.length
        ? sessions.flatMap((item) =>
            widths.map((width) => ({
              ...item,
              name: `${item.name}-${width}`,
              width,
              height: width < 600 ? 844 : 900,
            })),
          )
        : widths.map((width) => ({
            name: `main-${width}`,
            width,
            height: width < 600 ? 844 : 900,
            steps: [],
          }));
    }
    if (!sessions.length)
      sessions = [
        { name: "main-desktop", width: 1440, height: 900, steps: [] },
        { name: "main-phone", width: 390, height: 844, steps: [] },
      ];
  } else {
    if (raw.sessions.length > 13)
      throw new Error(
        "Final review supports at most 13 custom sessions plus required viewport captures",
      );
    for (const [width, height] of [
      [390, 844],
      [768, 1024],
      [1440, 900],
    ]) {
      if (
        !sessions.some(
          (item) =>
            item.width === width &&
            item.height === height &&
            item.steps?.some(
              (step) => step.action === "screenshot" && !step.frame && !step.selector && !step.clip,
            ),
        )
      )
        sessions = [
          {
            name: `surface-${width}`,
            url: new URL(businessUrl).pathname + new URL(businessUrl).search,
            width,
            height,
            steps: [],
          },
          ...sessions,
        ];
    }
  }
  let shot = 0;
  sessions = sessions.map((session) => {
    let url = baseUrl;
    if (session.url) {
      if (options.mode === "final" && /^[a-z][a-z\d+.-]*:/i.test(session.url))
        throw new Error(
          "Final sessions must use paths/query strings within static delivery, not an absolute dev URL",
        );
      url = new URL(session.url, baseUrl).href;
    }
    const steps = [...(session.steps ?? [])];
    if ((options.mode === "final" || steps.length === 0) && !steps.some((step) => step.action === "screenshot"))
      steps.push({ action: "screenshot", out: "surface.png" });
    return {
      ...session,
      url,
      scheme: options.scheme ?? session.scheme,
      steps: steps.map((step) => {
        if (step.action !== "screenshot") return step;
        const name = path
          .basename(String(step.out ?? "surface.png"))
          .replace(/[^a-zA-Z0-9._-]/g, "_");
        return { ...step, out: path.relative(out, path.join(runDir, `${++shot}-${name}`)) };
      }),
    };
  });
  return normalizeCapturePlan(
    { sessions, timeoutMs: Number(options["timeout-ms"] ?? raw.timeoutMs ?? 60000) },
    baseUrl,
  );
}
async function review(options) {
  const startedAt = performance.now(),
    source = fs.realpathSync(path.resolve(options.source));
  fs.mkdirSync(path.resolve(options.out), { recursive: true });
  const out = fs.realpathSync(path.resolve(options.out));
  if (!fs.statSync(source).isDirectory())
    throw new Error("--source must be the complete task directory");
  let entry = options.entry
    ? fs.existsSync(options.entry)
      ? fs.realpathSync(options.entry)
      : path.resolve(options.entry)
    : null;
  const project = options.project ? fs.realpathSync(path.resolve(options.project)) : null;
  if (project && !within(source, project))
    throw new Error("Project must be inside the task source directory");
  if (entry && (!within(source, entry) || !entry.endsWith(".html")))
    throw new Error("Static entry must be an HTML file inside the task directory");
  if (
    project &&
    options.mode === "final" &&
    entry &&
    entry !== path.join(project, "delivery/index.html")
  )
    throw new Error("Project review must capture its delivery/index.html");
  const family = path.dirname(path.dirname(source));
  const namedTask = path.basename(path.dirname(source)) === "artifacts"
    && path.basename(family) === "html-design" && path.basename(path.dirname(family)) === ".synapse";
  const taskTemp = namedTask ? path.join(family, "temp", path.basename(source)) : null;
  const temp = options.temp || taskTemp ? canonicalPath(path.resolve(options.temp ?? taskTemp)) : null;
  if (temp && (within(source, temp) || within(temp, out)))
    throw new Error("--temp must be outside the task directory");
  if (temp) fs.mkdirSync(temp, { recursive: true });
  const reviewRoot = temp ?? out;
  const ledger = path.join(reviewRoot, "evidence-report.json");
  const preflight = await preflightReview(source, out);
  if (options.mode === "final" && fs.existsSync(ledger)) {
    const prior = JSON.parse(fs.readFileSync(ledger, "utf8"));
    const history = archiveEvidence(
      reviewRoot,
      "A new final review started; the previous record remains historical.",
    );
    fs.writeFileSync(
      ledger,
      JSON.stringify(
        {
          ...prior,
          mode: "pending",
          priorReview: history,
          pendingReason: "Final review is in progress; do not hand off this record.",
        },
        null,
        2,
      ) + "\n",
    );
  }
  let builds = 0,
    buildMs = 0;
  if (project) {
    if (options.mode === "final") {
      buildMs = command("pnpm", ["run", "build"], project).elapsedMs;
      builds = 1;
      const delivery = path.join(project, "delivery/index.html");
      if (entry && entry !== delivery)
        throw new Error("Project review must capture its delivery/index.html");
      entry = delivery;
    }
  }
  if (entry) {
    entry = fs.realpathSync(entry);
    if (!within(source, entry) || !entry.endsWith(".html"))
      throw new Error("Static entry must be an HTML file inside the task directory");
  }
  const files = snapshotSources(source, reviewRoot),
    scope = inferSurfaceScope(collectSourceFiles(source, reviewRoot), out, options.scope);
  const viteRoot = [project, path.join(source, "project"), source].find(root =>
    root && files.some(file => path.dirname(file.path) === root && /^vite\.config\.[cm]?[jt]s$/u.test(path.basename(file.path))));
  const id = new Date().toISOString().replaceAll(":", "-") + "-" + randomUUID();
  const runDir = path.join(reviewRoot, "review", options.mode, id);
  fs.mkdirSync(runDir, { recursive: true });
  let server;
  try {
    let url = options.url;
    if (options.mode === "final") {
      server = await startStaticServer(path.dirname(entry), path.basename(entry));
      url = new URL(encodeURIComponent(path.basename(entry)), server.url).href;
    }
    let businessUrl = url;
    if (options.mode === "final") {
      const html = fs.readFileSync(entry, "utf8");
      const config = html.match(
        /<script\b[^>]*id=["']prototype-review-config["'][^>]*>([\s\S]*?)<\/script>/i,
      );
      if (config) {
        const value = JSON.parse(config[1]);
        const target = new URL(value.entry, url);
        const file = fs.realpathSync(
          path.resolve(path.dirname(entry), decodeURIComponent(target.pathname.slice(1))),
        );
        if (!within(path.dirname(entry), file) || target.origin !== new URL(url).origin)
          throw new Error("Ordinary business entry leaves static delivery");
        businessUrl = target.href;
      }
    }
    const plan = capturePlan(options, url, runDir, reviewRoot, businessUrl);
    const capture = await runPocCapturePlan({
      ...plan,
      baseDir: reviewRoot,
      inspect: true,
      deliveryOrigin: options.mode === "final" ? new URL(url).origin : undefined,
      reviewGrid: options.mode === "dev" && fs.existsSync(path.join(project ?? path.join(source, "project"), "talkdesk-prototype.json")),
      surfaceScope: scope,
      collectResources: options.mode === "dev",
    });
    assertSnapshot(source, reviewRoot, files);
    const findings = capture.inspections.flatMap((item) => item.findings);
    const result = {
      version: 1,
      mode: options.mode,
      sourceTarget: source,
      sourceFiles: files,
      entry,
      ...(options.mode === "dev" && { devUrl: new URL(options.url).href }),
      scope,
      preflight,
      builds,
      buildMs,
      ...capture,
      sessions: capture.sessions.map(({ resources, ...session }) => ({
        ...session, ...captureSourceResources(resources, url, viteRoot, files),
      })),
      screenshots: capture.screenshots.map((item) => ({
        ...item,
        path: path.relative(reviewRoot, item.path),
      })),
      elapsedMs: performance.now() - startedAt,
    };
    const captureFile = path.join(runDir, "capture.json");
    fs.writeFileSync(captureFile, JSON.stringify(result, null, 2) + "\n");
    if (options.mode === "dev") {
      const report = {
        ...result,
        status: findings.some((item) => ["P0", "P1"].includes(item.severity)) ? "fail" : "checked",
        handoffEligible: false,
        findings,
      };
      fs.writeFileSync(
        path.join(reviewRoot, "review/dev-report.json"),
        JSON.stringify(report, null, 2) + "\n",
      );
      console.log(
        JSON.stringify({
          mode: "dev",
          status: report.status,
          builds,
          browserLaunches: capture.browserLaunches,
          screenshots: capture.screenshots.length,
          elapsedMs: result.elapsedMs,
          ...(findings.some(({ category }) => category === "layout") && {
            layoutFindings: findings.filter(({ category }) => category === "layout").slice(0, 8),
          }),
          report: path.join(reviewRoot, "review/dev-report.json"),
        }),
      );
      return report.status === "fail" ? 1 : 0;
    }
    const verified = spawnSync(
      process.execPath,
      [
        path.join(scripts, "verify-surface.mjs"),
        "--source",
        source,
        "--out",
        reviewRoot,
        "--review-root",
        out,
        "--scope",
        scope,
        "--capture",
        captureFile,
      ],
      { cwd: source, encoding: "utf8", timeout: 120000, maxBuffer: 4 * 1024 * 1024 },
    );
    if (verified.error) throw verified.error;
    fs.writeFileSync(
      path.join(runDir, "verification.txt"),
      (verified.stdout ?? "") + (verified.stderr ?? ""),
    );
    if (
      !fs.existsSync(ledger) ||
      JSON.parse(fs.readFileSync(ledger, "utf8")).capture?.reused !==
        path.relative(reviewRoot, captureFile)
    )
      throw new Error(
        verified.stderr ||
          verified.stdout ||
          "Final verification failed before publishing a current ledger",
      );
    fs.copyFileSync(ledger, path.join(runDir, "report-snapshot.json"));
    // The published ledger references only this run; earlier final runs were archived to history.
    if (temp) pruneEarlierEvidence(path.dirname(runDir), runDir);
    console.log(
      JSON.stringify({
        mode: "final",
        status: verified.status === 0 ? "verified" : "needs-review",
        builds,
        buildMs,
        browserLaunches: 1,
        screenshots: capture.screenshots.length,
        elapsedMs: performance.now() - startedAt,
        report: ledger,
        capture: captureFile,
        diagnostics: path.join(runDir, "verification.txt"),
      }),
    );
    return verified.status ?? 1;
  } finally {
    if (server) await new Promise((resolve) => server.server.close(resolve));
  }
}
try {
  const options = parse(process.argv.slice(2));
  if (options.help) console.log(usage);
  else process.exitCode = await review(options);
} catch (error) {
  console.error(`REVIEW: ERROR — ${error.stage ? error.stage + ": " : ""}${error.message}`);
  process.exitCode = 1;
}
