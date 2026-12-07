import { PocStageError } from "./poc-capture-plan.mjs";
export {
  PocStageError,
  normalizeCapturePlan,
  resolveLocalCaptureUrl,
} from "./poc-capture-plan.mjs";
/**
 * Shared single-browser runner for HTML POC screenshots and declarative
 * interactive checks with per-stage timing and total-deadline enforcement.
 */
import { waitForStableTarget } from "./poc-browser-stability.mjs";
import { inspectCaptureSurface } from "./poc-surface-inspection.mjs";
import { inspectLayoutRegions } from "./poc-layout-inspection.mjs";
import { assertionExpression, runBrowserAction, screenshotRegion } from "./poc-browser-actions.mjs";
import { createHash } from "node:crypto";
import { existsSync } from "node:fs";
import { mkdir, writeFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { setTimeout as delay } from "node:timers/promises";
import { fileURLToPath } from "node:url";

async function runtimeModule(name) {
  const candidate = [
    new URL(`../../../${name}`, import.meta.url),
    new URL(`../../../../../packages/dsh-node-runtime/${name}`, import.meta.url),
  ].find((item) => existsSync(fileURLToPath(item)));
  if (!candidate) {
    throw new PocStageError("The Synapse Chromium renderer module is unavailable", {
      kind: "browser",
      stage: "resolve-renderer",
      elapsedMs: 0,
    });
  }
  return import(candidate.href);
}

export async function loadHeadlessLauncher() {
  return (await runtimeModule("chrome-cdp.mjs")).launchHeadlessPage;
}

export async function runPocCapturePlan({
  sessions,
  timeoutMs = 35_000,
  baseDir = process.cwd(),
  inspect = false,
  deliveryOrigin,
  reviewGrid = false,
  surfaceScope = "page",
  collectResources = false,
}) {
  const clampedTimeoutMs = Math.max(
    500,
    Math.min(120_000, Math.trunc(Number(timeoutMs) || 35_000)),
  );
  const startedAt = Date.now();
  const deadline = startedAt + clampedTimeoutMs;
  const stages = [];
  let page = null;
  let currentStage = "init";

  const stderrTail = () => (typeof page?.stderrTail === "function" ? page.stderrTail().trim() : "");
  const elapsed = () => Date.now() - startedAt;
  const remaining = (stageName) => {
    const rem = deadline - Date.now();
    if (rem <= 50) {
      throw new PocStageError(
        `Timed out at stage "${stageName}" after ${elapsed()}ms (budget ${clampedTimeoutMs}ms)`,
        {
          kind: "browser",
          stage: stageName,
          elapsedMs: elapsed(),
          stages: [...stages],
          stderrTail: stderrTail(),
        },
      );
    }
    return rem;
  };
  const runStage = async (stageName, fn, errorKind = "browser") => {
    currentStage = stageName;
    const t0 = Date.now();
    try {
      const value = await fn();
      stages.push({ stage: stageName, durationMs: Date.now() - t0, elapsedMs: elapsed() });
      return value;
    } catch (error) {
      stages.push({
        stage: stageName,
        durationMs: Date.now() - t0,
        elapsedMs: elapsed(),
        failed: true,
      });
      if (error instanceof PocStageError) throw error;
      const tail = stderrTail();
      const suffix =
        tail && !String(error?.message || "").includes(tail)
          ? ` (Chrome stderr: ${tail.replace(/\s+/g, " ")})`
          : "";
      throw new PocStageError(
        `Stage "${stageName}" failed after ${elapsed()}ms: ${error?.message || String(error)}${suffix}`,
        {
          kind: errorKind,
          stage: stageName,
          elapsedMs: elapsed(),
          stages: [...stages],
          stderrTail: tail,
          cause: error,
        },
      );
    }
  };

  const deliveryFailures = new Set();
  let resources = new Map();
  const checkDelivery = () => {
    if (deliveryFailures.size > 0) {
      throw new Error(`Standalone delivery has unavailable resources: ${[...deliveryFailures].join(", ")}`);
    }
  };
  const launchHeadlessPage = await loadHeadlessLauncher();
  const maxWidth = Math.max(...sessions.map((s) => s.width));
  const maxHeight = Math.max(...sessions.map((s) => s.height));

  try {
    page = await runStage("launch", async () => {
      const instance = await launchHeadlessPage({
        width: maxWidth,
        height: maxHeight,
        timeoutMs: remaining("launch"),
      });
      if (!instance) {
        throw new Error("Chrome or Chromium is unavailable; no screenshot was captured");
      }
      await instance.send("Page.enable", {}, remaining("launch"));
      await instance.send("Runtime.enable", {}, remaining("launch"));
      if (collectResources) {
        await instance.send("Network.enable", {}, remaining("launch"));
        await instance.send("Network.setCacheDisabled", { cacheDisabled: true }, remaining("launch"));
        instance.on("Network.requestWillBeSent", ({ request, type }) => {
          resources.set(JSON.stringify([type, request.url]), { url: request.url, type });
        });
      }
      if (deliveryOrigin) {
        await instance.send("Network.enable", {}, remaining("launch"));
        instance.on("Network.responseReceived", ({ response, type }) => {
          const url = new URL(response.url);
          if (url.origin === deliveryOrigin && response.status >= 400
            && type !== "Ping" && url.pathname !== "/favicon.ico") {
            deliveryFailures.add(url.pathname);
          }
        });
        instance.on("Fetch.requestPaused", ({ request, requestId }) => {
          const url = new URL(request.url);
          const sameOrigin = url.origin === deliveryOrigin;
          if (!sameOrigin) deliveryFailures.add(url.href);
          const method = sameOrigin ? "Fetch.continueRequest" : "Fetch.failRequest";
          const params = sameOrigin ? { requestId } : { requestId, errorReason: "BlockedByClient" };
          void instance.send(method, params, 1000).catch(() => deliveryFailures.add(url.pathname));
        });
        const patterns = [{ urlPattern: "http://*" }, { urlPattern: "https://*" }];
        await instance.send("Fetch.enable", { patterns }, remaining("launch"));
      }
      return instance;
    });

    const screenshots = [];
    const sessionSummaries = [];
    const actions = [];
    const reviewedGrids = [];
    const gridSessions = new Map();
    if (reviewGrid) for (const session of sessions) {
      const name = session.screen ?? session.name.replace(new RegExp(`-${session.width}$`, "u"), "");
      if ((gridSessions.get(name)?.width ?? 0) < session.width) gridSessions.set(name, session);
    }
    const gridTargets = new Set(gridSessions.values());
    const inspections = [];

    for (const session of sessions) {
      resources = new Map();
      const prefix = `session:${session.name}`;
      // oxlint-disable-next-line no-await-in-loop -- sessions reuse one Chromium page sequentially
      await runStage(`${prefix}:viewport`, async () => {
        await page.send(
          "Emulation.setDeviceMetricsOverride",
          { width: session.width, height: session.height, deviceScaleFactor: 1, mobile: false },
          remaining(`${prefix}:viewport`),
        );
        await page.send(
          "Emulation.setTouchEmulationEnabled",
          { enabled: session.width < 600 },
          remaining(`${prefix}:viewport`),
        );
      });

      await page.send(
        "Emulation.setEmulatedMedia",
        {
          features: session.scheme ? [{ name: "prefers-color-scheme", value: session.scheme }] : [],
        },
        remaining(prefix),
      );
      // oxlint-disable-next-line no-await-in-loop -- sequential session navigation
      await runStage(`${prefix}:navigate`, async () => {
        const nav = await page.send(
          "Page.navigate",
          { url: session.url.href },
          remaining(`${prefix}:navigate`),
        );
        if (nav?.errorText) throw new Error(`POC navigation failed: ${nav.errorText}`);
      });

      // oxlint-disable-next-line no-await-in-loop -- wait for document ready
      await runStage(`${prefix}:ready`, async () => {
        const readyDeadline = Math.min(deadline, Date.now() + 15_000);
        let ready = false;
        let lastEvalErr = null;
        while (Date.now() < readyDeadline) {
          try {
            ready = await page.evaluate(
              "document.readyState === 'complete' && location.href !== 'about:blank'",
              { evalTimeoutMs: Math.min(2000, remaining(`${prefix}:ready`)) },
            );
          } catch (err) {
            lastEvalErr = err;
          }
          if (ready) break;
          await delay(80);
        }
        if (!ready) {
          throw new Error(
            `The POC did not finish loading${lastEvalErr ? ` (${lastEvalErr.message})` : ""}`,
          );
        }
      });

      // oxlint-disable-next-line no-await-in-loop -- wait for web fonts and verify layout width
      await runStage(`${prefix}:fonts`, async () => {
        const fontBudget = Math.min(10_000, remaining(`${prefix}:fonts`));
        await page.evaluate(
          `document.fonts ? Promise.race([document.fonts.ready.then(() => true), new Promise((r) => setTimeout(() => r(false), ${Math.max(100, fontBudget - 100)}))]) : true`,
          { awaitPromise: true, evalTimeoutMs: fontBudget + 500 },
        );
        const innerWidth = await page.evaluate("Math.round(window.innerWidth)", {
          evalTimeoutMs: Math.min(3000, remaining(`${prefix}:fonts`)),
        });
        if (typeof innerWidth === "number" && innerWidth !== session.width) {
          throw new PocStageError(
            `POC layout innerWidth (${innerWidth}px) does not match requested viewport width (${session.width}px)`,
            {
              kind: "assertion",
              stage: `${prefix}:fonts`,
              elapsedMs: elapsed(),
              stages: [...stages],
              stderrTail: stderrTail(),
            },
          );
        }
      });

      for (let i = 0; i < session.steps.length; i += 1) {
        const step = session.steps[i];
        const stepStage = `${prefix}:step:${i + 1}:${step.action}`;
        if (step.action === "screenshot") {
          // oxlint-disable-next-line no-await-in-loop -- sequential step execution
          const shotMeta = await runStage(stepStage, async () => {
            if (inspect) {
              const surface = await inspectCaptureSurface(
                page,
                session,
                remaining(stepStage),
                surfaceScope,
              );
              const layout = step.layout && await inspectLayoutRegions(page, step, session, remaining(stepStage));
              inspections.push({
                session: session.name,
                step: i,
                width: session.width,
                height: session.height,
                ...surface,
                ...(layout && { layoutRegions: layout.layoutRegions }),
                findings: [...surface.findings, ...(layout?.findings ?? [])],
              });
            }
            const clip = await screenshotRegion(page, step, session, remaining(stepStage));
            const result = await page.send(
              "Page.captureScreenshot",
              {
                format: "png",
                captureBeyondViewport: true,
                clip,
              },
              remaining(stepStage),
            );
            const png = Buffer.from(result.data, "base64");
            if (png.length < 24 || png.toString("latin1", 12, 16) !== "IHDR") {
              throw new Error("The browser returned an invalid PNG screenshot");
            }
            const actualWidth = png.readUInt32BE(16);
            const actualHeight = png.readUInt32BE(20);
            if (actualWidth !== clip.width || actualHeight !== clip.height) {
              throw new Error(
                `Captured PNG dimensions (${actualWidth}x${actualHeight}) do not match requested viewport (${session.width}x${session.height})`,
              );
            }
            const outPath = resolve(baseDir, step.out);
            await mkdir(dirname(outPath), { recursive: true });
            await writeFile(outPath, png);
            const fullWindow = !step.frame && !step.selector && !step.clip;
            const workspaceView = inspect && fullWindow
              ? await page.evaluate(`(() => {
                  const view = (${(await runtimeModule("workspace-view.mjs")).readWorkspaceView})();
                  if (!view) return null;
                  const top = document.querySelector('[data-testid="workspace-window"]').getBoundingClientRect().top;
                  return { ...view, top: Math.ceil(top) };
                })()`)
              : undefined;
            return {
              ...(workspaceView && { workspaceView }),
              path: outPath,
              session: session.name,
              screen: step.screen ?? session.screen,
              state: step.state ?? session.state,
              step: i,
              renderer: "Chromium",
              url: session.url.href,
              width: actualWidth,
              height: actualHeight,
              viewportWidth: session.width,
              viewportHeight: session.height,
              fullViewport: !step.frame && !step.selector && !step.clip,
              ...(step.frame ? { frame: step.frame } : {}),
              sha256: createHash("sha256").update(png).digest("hex"),
              capturedAt: new Date().toISOString(),
            };
          });
          screenshots.push(shotMeta);
        } else if (step.action === "waitFor") {
          // oxlint-disable-next-line no-await-in-loop -- sequential waitFor polling
          await runStage(
            stepStage,
            async () => {
              const waitBudget = Math.min(Number(step.timeoutMs) || 5000, remaining(stepStage));
              if (step.stable) return waitForStableTarget(page, step, waitBudget);
              const waitEnd = Date.now() + waitBudget;
              const checkExpr = assertionExpression({
                action: "assertVisible",
                frame: step.frame,
                selector: step.selector,
                visible: step.visible ?? true,
              });
              let lastError;
              while (Date.now() < waitEnd) {
                try {
                  const res = await page.evaluate(checkExpr, {
                    evalTimeoutMs: Math.min(1500, remaining(stepStage)),
                  });
                  if (res?.ok) return;
                } catch (error) {
                  lastError = error;
                }
                await delay(60);
              }
              throw new PocStageError(
                `waitFor timed out waiting for selector: ${step.selector}${lastError ? ` (${lastError.message})` : ""}`,
                {
                  kind: "assertion",
                  stage: stepStage,
                  elapsedMs: elapsed(),
                  stages: [...stages],
                  stderrTail: stderrTail(),
                },
              );
            },
            "assertion",
          );
        } else {
          const isAssert = step.action.startsWith("assert");
          // oxlint-disable-next-line no-await-in-loop -- sequential DOM interaction/assertion
          await runStage(
            stepStage,
            async () => {
              await runBrowserAction(page, step, Math.min(5000, remaining(stepStage)));
            },
            isAssert ? "assertion" : "browser",
          );
          if (isAssert && typeof step.label === "string" &&
              session.steps.slice(0, i).some((prior) => ["click", "fill", "select", "submit", "press"].includes(prior.action))) {
            actions.push({ label: step.label, kind: "verifiable", screen: step.screen ?? session.screen, session: session.name });
          }
        }
      }
      if (inspect && !session.steps.some((step) => step.action === "screenshot")) {
        const stage = `${prefix}:layout`;
        // oxlint-disable-next-line no-await-in-loop -- inspect this session before closing its page
        await runStage(stage, async () => {
          const surface = await inspectCaptureSurface(page, session, remaining(stage), surfaceScope);
          inspections.push({ session: session.name, width: session.width, height: session.height, ...surface });
        });
      }
      if (gridTargets.has(session)) {
        // Inspect each planned screen in this capture browser, leaving the live Preview untouched.
        // oxlint-disable-next-line no-await-in-loop -- inspect this session before closing its page
        const cells = await runStage(`${prefix}:grid`, async () => {
          const { captureReviewedGrid } = await runtimeModule("reviewed-grid.mjs");
          return captureReviewedGrid(page, { workspace: true, evalTimeoutMs: remaining(prefix) });
        });
        if (Array.isArray(cells)) {
          reviewedGrids.push({ session: session.name, screen: session.screen, width: session.width, cells });
        }
      }
      if (deliveryOrigin) checkDelivery();
      sessionSummaries.push({
        name: session.name,
        width: session.width,
        height: session.height,
        stepsCompleted: session.steps.length,
        ...(collectResources && { resources: [...resources.values()] }),
      });
    }

    return {
      status: "ok",
      renderer: "Chromium",
      browserLaunches: 1,
      sessions: sessionSummaries,
      screenshots,
      actions,
      ...(reviewedGrids.length && { reviewedGrids }),
      inspections,
      stages,
      totalMs: elapsed(),
    };
  } catch (error) {
    if (error instanceof PocStageError) throw error;
    throw new PocStageError(error?.message || String(error), {
      kind: "browser",
      stage: currentStage,
      elapsedMs: elapsed(),
      stages,
      stderrTail: stderrTail(),
      cause: error,
    });
  } finally {
    if (page) {
      const t0 = Date.now();
      await page.close().catch(() => {});
      stages.push({ stage: "close", durationMs: Date.now() - t0, elapsedMs: elapsed() });
    }
  }
}
