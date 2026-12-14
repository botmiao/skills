#!/usr/bin/env node

import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import assert from "node:assert/strict";

const sanitize = (raw) => {
  const s = String(raw || "").replace(/[^A-Za-z0-9_.-]/g, "_");
  if (!s || s === "." || s === "..") throw new Error("Invalid session ID");
  return s;
};
const genId = () => `s-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
const statePath = (id) => path.join(os.tmpdir(), `t3code-orchestrate-${sanitize(id)}.json`);
const loadState = (id) => (fs.existsSync(statePath(id)) ? JSON.parse(fs.readFileSync(statePath(id), "utf8")) : null);

const normalizeTiming = (raw, fallback) => {
  if (raw === undefined || raw === "") return fallback;
  const v = String(raw).trim().toLowerCase();
  if (!v) return fallback;
  if (["per-subtask", "subtask", "item", "per-item"].includes(v)) return "per-subtask";
  if (["per-parent", "parent", "batch", "all", "macro"].includes(v)) return "per-parent";
  throw new Error(`Invalid timing "${raw}". Use per-subtask or per-parent.`);
};

const classifyE2EMode = (raw) => {
  const v = String(raw || "").trim().toLowerCase();
  if (!v || v === "skip" || v === "none") return "skip";
  if (["main-direct", "direct", "main"].includes(v)) return "main-direct";
  if (["both", "browser+non-ui", "browser+system", "browser+tool", "full"].includes(v)) return "both";
  return "single-subagent";
};

const feTag = (b) => `FE=${!b.frontend || String(b.frontend).toLowerCase() === "main" ? "main" : "agent"}`;
const timingTag = (b) => `Timing: rev=${b.reviewTiming},e2e=${b.testTiming} | ${feTag(b)}`;

function initState(sessionId, b = {}) {
  const sid = sanitize(sessionId);
  const now = new Date().toISOString();
  const bindings = {
    advisor: b.advisor || "",
    reviewer: b.reviewer || "",
    e2e: b.e2e || "",
    frontend: (typeof b.frontend === "string" && b.frontend.trim()) || "main",
    reviewTiming: normalizeTiming(b["review-timing"] ?? b.reviewTiming, "per-subtask"),
    testTiming: normalizeTiming(b["test-timing"] ?? b.testTiming, "per-parent"),
  };
  return {
    sessionId: sid,
    createdAt: now,
    updatedAt: now,
    bindings,
    globalGates: [],
    tasks: {},
    frontend: { rounds: [] },
    e2e: { rounds: [], lastRound: 0 },
    lastAnchor: `[GATE-ANCHOR | Session: ${sid} | Task: - | Dispatched: init | ${timingTag(bindings)} | Cap: r<=5 (r5 fail -> <Scope>-adv-r5, NO r6) | E2E: <=3]`,
  };
}

function saveState(state) {
  state.updatedAt = new Date().toISOString();
  fs.writeFileSync(statePath(state.sessionId), `${JSON.stringify(state, null, 2)}\n`, "utf8");
}

function ensureTask(state, taskId) {
  if (!state.tasks[taskId]) {
    state.tasks[taskId] = { reviewerRounds: [], lastReviewerRound: 0, advisorGates: [], r5FinalizedByAdvisor: false };
  }
  return state.tasks[taskId];
}

function parseFlags(args) {
  const flags = {};
  for (let i = 0; i < args.length; i += 1) {
    if (args[i].startsWith("--")) {
      const k = args[i].slice(2);
      const next = args[i + 1];
      if (next !== undefined && !next.startsWith("--")) {
        flags[k] = next;
        i += 1;
      } else {
        flags[k] = true;
      }
    }
  }
  return flags;
}

function parseId(rawId) {
  const id = String(rawId || "").trim();
  if (!id) return null;
  if (/^adv-(?:a-tasks|d-final)(?:-\d+)?$/.test(id)) return { kind: "global-advisor", id, isFinal: id.startsWith("adv-d-final") };
  let m = id.match(/^(.+)-e2e(?:-(browser|non-ui|system|tool))?-r(\d+)$/);
  if (m) return { kind: "e2e", id, scope: `${m[1]}-e2e`, taskId: m[1], channel: m[2] ? (m[2] === "browser" ? "browser" : "non-ui") : "combined", round: Number.parseInt(m[3], 10) };
  m = id.match(/^e2e(?:-(browser|non-ui|system|tool))?-r(\d+)$/);
  if (m) return { kind: "e2e", id, scope: "E2E", taskId: null, channel: m[1] ? (m[1] === "browser" ? "browser" : "non-ui") : "combined", round: Number.parseInt(m[2], 10) };
  m = id.match(/^(.+)-adv-r5(?:-\d+)?$/);
  if (m) return { kind: "task-advisor", id, taskId: m[1], gate: "adv-r5" };
  m = id.match(/^(.+)-(adv-(?:b|c|arb)(?:-\d+)?)$/);
  if (m) return { kind: "task-advisor", id, taskId: m[1], gate: m[2] };
  m = id.match(/^(.+)-fe-r(\d+)$/);
  if (m) return { kind: "frontend", id, taskId: m[1], round: Number.parseInt(m[2], 10) };
  m = id.match(/^fe-r(\d+)$/);
  if (m) return { kind: "frontend", id, taskId: "FRONTEND", round: Number.parseInt(m[1], 10) };
  m = id.match(/^(.+)-r(\d+)$/);
  if (m) return { kind: "reviewer", id, taskId: m[1], round: Number.parseInt(m[2], 10) };
  return null;
}

export function runGate(argv) {
  const [cmd, ...rest] = argv;
  const f = parseFlags(rest);

  if (!cmd || cmd === "--help" || cmd === "-h") {
    return {
      code: 0,
      stdout: "Usage: t3-gate.mjs <init|check|status|--self-test> [--session <id>] [--id <clientRequestId>] [--frontend <main|provider/model>] [--review-timing <per-subtask|per-parent>] [--test-timing <per-subtask|per-parent>]",
      stderr: "",
    };
  }

  if (cmd === "init") {
    try {
      const sid = typeof f.session === "string" ? sanitize(f.session) : genId();
      const state = loadState(sid) || initState(sid, f);
      state.frontend ||= { rounds: [] };
      if (typeof f.advisor === "string") state.bindings.advisor = f.advisor;
      if (typeof f.reviewer === "string") state.bindings.reviewer = f.reviewer;
      if (typeof f.e2e === "string") state.bindings.e2e = f.e2e;
      if (typeof f.frontend === "string") state.bindings.frontend = f.frontend.trim() || "main";
      if (f["review-timing"] !== undefined) {
        state.bindings.reviewTiming = normalizeTiming(f["review-timing"], state.bindings.reviewTiming);
      }
      if (f["test-timing"] !== undefined) {
        state.bindings.testTiming = normalizeTiming(f["test-timing"], state.bindings.testTiming);
      }
      state.lastAnchor = `[GATE-ANCHOR | Session: ${state.sessionId} | Task: - | Dispatched: init | ${timingTag(state.bindings)} | Cap: r<=5 (r5 fail -> <Scope>-adv-r5, NO r6) | E2E: <=3]`;
      saveState(state);
      return { code: 0, stdout: `SESSION_ID=${state.sessionId}\nSTATE_FILE=${statePath(state.sessionId)}\n${state.lastAnchor}`, stderr: "" };
    } catch (err) {
      return { code: 1, stdout: "", stderr: `ERROR: ${err.message}` };
    }
  }

  if (cmd === "status") {
    if (typeof f.session !== "string") return { code: 1, stdout: "", stderr: "ERROR: --session <id> required" };
    const sid = sanitize(f.session);
    const state = loadState(sid);
    if (!state) return { code: 1, stdout: "", stderr: `ERROR: Session "${sid}" not found at ${statePath(sid)}` };
    state.frontend ||= { rounds: [] };
    const lines = [
      `SESSION_ID=${state.sessionId}`,
      `BINDINGS: advisor=${state.bindings.advisor || "-"} reviewer=${state.bindings.reviewer || "-"} e2e=${state.bindings.e2e || "-"} frontend=${state.bindings.frontend || "main"}`,
      `TIMING: review=${state.bindings.reviewTiming || "per-subtask"} test=${state.bindings.testTiming || "per-parent"}`,
      `GLOBAL_GATES: ${state.globalGates.join(", ") || "-"}`,
    ];
    const keys = Object.keys(state.tasks);
    if (!keys.length) lines.push("TASKS: (none dispatched yet)");
    for (const t of keys) {
      const info = state.tasks[t];
      const rs = info.reviewerRounds.map((n) => `r${n}`).join(",") || "-";
      const advs = info.advisorGates.join(",") || "-";
      lines.push(`TASK ${t}: reviewer=[${rs}] advisor=[${advs}] r5Finalized=${info.r5FinalizedByAdvisor}`);
    }
    lines.push(`FRONTEND_ROUNDS: ${state.frontend.rounds.join(", ") || "-"}`);
    lines.push(`E2E_ROUNDS: ${state.e2e.rounds.join(", ") || "-"}`, state.lastAnchor);
    return { code: 0, stdout: lines.join("\n"), stderr: "" };
  }

  if (cmd === "check") {
    const fail = (code, msg) => ({ code, stdout: "", stderr: msg });
    if (typeof f.session !== "string") return fail(1, "ERROR: --session <id> required");
    if (typeof f.id !== "string") return fail(1, "ERROR: --id <clientRequestId> required");
    const sid = sanitize(f.session);
    const p = parseId(f.id);
    if (!p) return fail(1, `ERROR: Invalid clientRequestId "${f.id}"`);
    const state = loadState(sid) || initState(sid);
    state.frontend ||= { rounds: [] };

    const anchor = (task, disp, cap) => {
      state.lastAnchor = `[GATE-ANCHOR | Session: ${sid} | Task: ${task} | Dispatched: ${disp} | ${timingTag(state.bindings)} | ${cap}]`;
      saveState(state);
      return state.lastAnchor;
    };
    const allow = (task, disp, cap) => ({ code: 0, stdout: `ALLOW: ${p.id}\n${anchor(task, disp, cap)}`, stderr: "" });

    if (p.kind === "global-advisor") {
      const out = [`ALLOW: ${p.id}`];
      if (p.isFinal) {
        if (state.bindings.reviewer && !Object.values(state.tasks).some((t) => t.reviewerRounds.length > 0)) {
          return fail(2, `BLOCKED: Cannot dispatch ${p.id} before Reviewer audits the diff (review-timing=${state.bindings.reviewTiming}). Dispatch <TaskID>-r1 or PARENT-r1 first.`);
        }
        const e2eClass = classifyE2EMode(state.bindings.e2e);
        const blkE2E = (what, hint) => fail(2, `BLOCKED: Cannot dispatch ${p.id} before ${what} (e2e=${state.bindings.e2e}). Dispatch ${hint} first.`);
        if (e2eClass === "single-subagent" && state.e2e.rounds.length === 0) {
          return blkE2E("Subagent E2E runs", "E2E Tester (e2e-r1 / e2e-browser-r1 / e2e-non-ui-r1 / <TaskID>-e2e-r1)");
        }
        if (e2eClass === "both") {
          const parsedE2E = state.e2e.rounds.map(parseId).filter(Boolean);
          const hasComb = parsedE2E.some((e) => e.channel === "combined");
          if (state.e2e.rounds.length === 0) return blkE2E("Browser + Non-UI System E2E runs", "e2e-browser-r1 + e2e-non-ui-r1 (or e2e-r1)");
          if (!hasComb && !parsedE2E.some((e) => e.channel === "browser")) return blkE2E("Browser E2E runs", "e2e-browser-r1 (or e2e-r1)");
          if (!hasComb && !parsedE2E.some((e) => e.channel === "non-ui")) return blkE2E("Non-UI System E2E runs", "e2e-non-ui-r1 (or e2e-r1)");
        }
        if (e2eClass === "main-direct") {
          out.push("NOTE: e2e=main-direct; include real black-box E2E evidence (not build/unit alone) in adv-d-final.");
        }
      }
      state.globalGates.push(p.id);
      out.splice(1, 0, anchor("-", p.id, "Cap: r<=5 (r5 fail -> <Scope>-adv-r5, NO r6)"));
      return { code: 0, stdout: out.join("\n"), stderr: "" };
    }

    if (p.kind === "e2e") {
      if (p.round < 1 || p.round > 3) return fail(2, `BLOCKED: ${p.id} exceeds max E2E round (3). Mark [!] with E2E repro evidence and move to adv-d-final.`);
      state.e2e.rounds.push(p.id);
      if (p.round > state.e2e.lastRound) state.e2e.lastRound = p.round;
      return allow(p.scope, `${p.id} (E2E ${p.round}/3)`, "Cap: E2E<=3 (r3 fail -> [!])");
    }

    if (p.kind === "task-advisor") {
      const task = ensureTask(state, p.taskId);
      task.advisorGates.push(p.gate);
      let note = `Cap: r<=5 (r5 fail -> ${p.taskId}-adv-r5, NO r6)`;
      if (p.gate === "adv-r5") {
        task.r5FinalizedByAdvisor = true;
        note = "Post-r5 closure: apply final fix+local verify -> [x], OR overrule -> [x], OR mark [!]; NO r6";
      }
      return allow(p.taskId, p.id, note);
    }

    if (p.kind === "frontend") {
      if (!state.bindings.frontend || state.bindings.frontend.toLowerCase() === "main") {
        return fail(2, `BLOCKED: Frontend UI/design owner is bound to "main". Implement UI in Main Worker instead of ${p.id} (or re-init --frontend <provider/model>).`);
      }
      if (p.round < 1 || p.round > 5) {
        return fail(2, `BLOCKED: ${p.id} exceeds Frontend Worker cap (r1..r5). Resolve remaining UI issues directly or escalate via Advisor.`);
      }
      state.frontend.rounds.push(p.id);
      return allow(p.taskId, `${p.id} (Frontend ${p.round}/5)`, "Cap: FE<=5");
    }

    const task = ensureTask(state, p.taskId);
    if (p.round < 1 || p.round > 5) {
      return fail(2, `BLOCKED: ${p.id} exceeds Reviewer cap (r1..r5; r6+ forbidden). Dispatch ${p.taskId}-adv-r5 (Advisor Round-5 Final Decision) instead.`);
    }
    if (task.r5FinalizedByAdvisor) {
      return fail(2, `BLOCKED: ${p.taskId} already closed by ${p.taskId}-adv-r5. Apply final fix + local verify -> [x], OR mark [!], then move to next task. No Reviewer rounds allowed.`);
    }
    if (p.round === 3 && !task.advisorGates.some((g) => g.startsWith("adv-b") || g.startsWith("adv-arb"))) {
      return fail(2, `BLOCKED: Cannot dispatch ${p.id} after r2 without Advisor first. Dispatch ${p.taskId}-adv-b (root cause) or ${p.taskId}-adv-arb (dispute) before r3.`);
    }

    task.reviewerRounds.push(p.round);
    if (p.round > task.lastReviewerRound) task.lastReviewerRound = p.round;
    const out = [`ALLOW: ${p.id}`, anchor(p.taskId, `${p.id} (Reviewer ${p.round}/5)`, `Cap: r<=5 (r5 fail -> ${p.taskId}-adv-r5, NO r6)`)];
    if (p.round === 5) out.push("REVIEWER_BRIEF_HEADER: [ROUND 5/5 FINAL REVIEWER ROUND - DO NOT REQUEST r6]");
    const e2eClass = classifyE2EMode(state.bindings.e2e);
    if (
      p.round === 1 &&
      p.taskId !== "e2e-fix" &&
      !p.taskId.endsWith("-e2e-fix") &&
      state.bindings.testTiming === "per-subtask" &&
      (e2eClass === "single-subagent" || e2eClass === "both")
    ) {
      const e2eTasks = new Set(state.e2e.rounds.map((r) => parseId(r)?.taskId).filter(Boolean));
      const missing = Object.keys(state.tasks).filter((tid) => {
        if (tid === p.taskId || tid === "e2e-fix" || tid.endsWith("-e2e-fix")) return false;
        const info = state.tasks[tid];
        return !info.r5FinalizedByAdvisor && info.reviewerRounds.length > 0 && !e2eTasks.has(tid);
      });
      if (missing.length > 0) {
        out.push(
          `WARNING: test-timing=per-subtask is active, but prior task(s) [${missing.join(", ")}] have no Subagent E2E recorded yet. Dispatch <TaskID>-e2e-r1 unless docs-only or marked [!].`
        );
      }
    }
    return { code: 0, stdout: out.join("\n"), stderr: "" };
  }

  return { code: 1, stdout: "", stderr: `ERROR: Unknown subcommand "${cmd}"` };
}

function runSelfTest() {
  const ts = Date.now();
  const sids = ["s1", "s2", "cold", "nonui", "both", "direct", "skip", "parent", "sube2e", "femain", "feagent"].map((k) => `selftest-${k}-${ts}`);
  const [s1, s2, cold, sNonUi, sBoth, sDirect, sSkip, sParent, sSubE2e, sFeMain, sFeAgent] = sids;
  const files = sids.map(statePath);
  const chk = (s, id, exp = 0) => {
    const res = runGate(["check", "--session", s, "--id", id]);
    assert.equal(res.code, exp);
    return res;
  };
  const seq = (s, ...ids) => ids.forEach((id) => chk(s, id));
  const initS = (s, ...extra) => {
    const res = runGate(["init", "--session", s, ...extra]);
    assert.equal(res.code, 0);
    return res;
  };

  try {
    assert.equal(runGate(["init", "--session", s1, "--review-timing", "bogus"]).code, 1);
    assert.equal(runGate(["init", "--session", s1, "--test-timing", "bogus"]).code, 1);

    let r = initS(s1, "--advisor", "codex/gpt-6.1", "--reviewer", "claude/opus", "--e2e", "browser");
    assert.match(r.stdout, new RegExp(`SESSION_ID=${s1}`));
    assert.match(r.stdout, /Timing: rev=per-subtask,e2e=per-parent \| FE=main/);
    chk(s1, "adv-a-tasks");
    chk(s1, "adv-d-final", 2);
    chk(s1, "T04-r1");
    chk(s1, "adv-d-final", 2);
    chk(s1, "T04-r2");
    assert.match(chk(s1, "T04-r3", 2).stderr, /BLOCKED:/);

    initS(s2);
    seq(s2, "T04-r1", "T04-r2");
    chk(s1, "T04-adv-b");
    chk(s2, "T04-r3", 2);
    seq(s2, "T04-adv-arb", "T04-r3");

    seq(s1, "T04-r3", "T04-r4");
    assert.match(chk(s1, "T04-r5").stdout, /REVIEWER_BRIEF_HEADER: \[ROUND 5\/5 FINAL REVIEWER ROUND - DO NOT REQUEST r6\]/);
    chk(s1, "T04-r6", 2);
    chk(s1, "T04-r8", 2);
    chk(cold, "T04-r6", 2);

    chk(s1, "T04-adv-r5");
    chk(s1, "T04-r5", 2);
    chk(s1, "T04-r6", 2);

    seq(s1, "e2e-browser-r1", "e2e-tool-r1", "e2e-r2", "e2e-r3");
    chk(s1, "e2e-r4", 2);
    chk(s1, "adv-d-final");

    r = runGate(["status", "--session", s1]);
    assert.equal(r.code, 0);
    assert.match(r.stdout, /TIMING: review=per-subtask test=per-parent/);
    assert.match(r.stdout, /TASK T04: reviewer=\[r1,r2,r3,r4,r5\]/);
    assert.match(r.stdout, /r5Finalized=true/);

    initS(sNonUi, "--reviewer", "claude/opus", "--e2e", "non-ui");
    chk(sNonUi, "T01-r1");
    chk(sNonUi, "adv-d-final", 2);
    seq(sNonUi, "e2e-non-ui-r1", "adv-d-final");

    initS(sBoth, "--reviewer", "claude/opus", "--e2e", "both");
    seq(sBoth, "T01-r1", "e2e-browser-r1");
    chk(sBoth, "adv-d-final", 2);
    seq(sBoth, "e2e-non-ui-r1", "adv-d-final");

    initS(sDirect, "--reviewer", "claude/opus", "--e2e", "main-direct");
    chk(sDirect, "T01-r1");
    assert.match(chk(sDirect, "adv-d-final").stdout, /NOTE: e2e=main-direct/);

    initS(sSkip, "--reviewer", "claude/opus", "--e2e", "skip");
    seq(sSkip, "T01-r1", "adv-d-final");

    initS(sParent, "--reviewer", "claude/opus", "--e2e", "non-ui", "--review-timing", "per-parent", "--test-timing", "per-parent");
    seq(sParent, "PARENT-r1", "PARENT-r2", "PARENT-adv-b", "PARENT-r3", "PARENT-r4", "PARENT-r5");
    chk(sParent, "PARENT-r6", 2);
    chk(sParent, "PARENT-adv-r5");
    chk(sParent, "PARENT-r5", 2);
    seq(sParent, "e2e-non-ui-r1", "adv-d-final");

    initS(sSubE2e, "--reviewer", "claude/opus", "--e2e", "both", "--review-timing", "per-subtask", "--test-timing", "per-subtask");
    chk(sSubE2e, "T01-r1");
    assert.match(chk(sSubE2e, "T02-r1").stdout, /WARNING: test-timing=per-subtask/);
    seq(sSubE2e, "T01-e2e-browser-r1", "T01-e2e-non-ui-r1", "T01-e2e-fix-r1");
    chk(sSubE2e, "T01-e2e-non-ui-r4", 2);

    assert.match(initS(sFeMain).stdout, /FE=main/);
    chk(sFeMain, "T02-fe-r1", 2);

    assert.match(initS(sFeAgent, "--reviewer", "claude/opus", "--e2e", "browser", "--frontend", "codex/gpt-6.3-astra").stdout, /FE=agent/);
    seq(sFeAgent, "T02-fe-r1", "fe-r1");
    chk(sFeAgent, "T02-fe-r6", 2);
    chk(sFeAgent, "adv-d-final", 2);
    seq(sFeAgent, "T02-r1", "e2e-browser-r1", "adv-d-final");
    r = runGate(["status", "--session", sFeAgent]);
    assert.equal(r.code, 0);
    assert.match(r.stdout, /frontend=codex\/gpt-6\.3-astra/);
    assert.match(r.stdout, /FRONTEND_ROUNDS: T02-fe-r1, fe-r1/);

    console.log("PASS: t3-gate self-test succeeded (isolated tmp sessions, FE owner gate, timing bindings, adv-d-final Reviewer+E2E prereqs, r5 cap+adv-r5 lock, r2->adv-b/arb, E2E<=3).");
    return 0;
  } finally {
    for (const file of files) {
      if (fs.existsSync(file)) fs.unlinkSync(file);
    }
  }
}

const args = process.argv.slice(2);
if (args[0] === "--self-test") process.exit(runSelfTest());
const res = runGate(args);
if (res.stdout) console.log(res.stdout);
if (res.stderr) console.error(res.stderr);
process.exit(res.code);
