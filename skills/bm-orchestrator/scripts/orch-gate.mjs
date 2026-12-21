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
const statePath = (id) => path.join(os.tmpdir(), `bm-orchestrator-${sanitize(id)}.json`);
const loadState = (id) => (fs.existsSync(statePath(id)) ? JSON.parse(fs.readFileSync(statePath(id), "utf8")) : null);

const normOpt = (raw, fb, map, label) => {
  const v = String(raw ?? "").trim().toLowerCase();
  if (!v) return fb;
  for (const [k, aliases] of Object.entries(map)) if (aliases.includes(v)) return k;
  throw new Error(`Invalid ${label} "${raw}".`);
};
const normTiming = (raw, fb) => normOpt(raw, fb, { "per-subtask": ["per-subtask", "subtask", "item", "per-item"], "per-parent": ["per-parent", "parent", "batch", "all", "macro"] }, "timing");
const normExec = (raw, fb) => normOpt(raw, fb, { sequential: ["sequential", "seq", "serial"], "parallel-disjoint": ["parallel-disjoint", "parallel", "par"] }, "exec-mode");
const classifyE2E = (raw) => {
  const v = String(raw || "").trim().toLowerCase();
  if (!v || v === "skip" || v === "none") return "skip";
  if (["main-direct", "direct", "main"].includes(v)) return "main-direct";
  if (["both", "browser+non-ui", "browser+system", "browser+tool", "full"].includes(v)) return "both";
  return "single-subagent";
};
const tagOf = (b) => `Timing: rev=${b.reviewTiming},e2e=${b.testTiming} | FE=${!b.frontend || String(b.frontend).toLowerCase() === "main" ? "main" : "agent"} | Exec=${b.execMode || "sequential"}`;

function initState(sessionId, b = {}) {
  const sid = sanitize(sessionId);
  const now = new Date().toISOString();
  const bindings = {
    adapter: (typeof b.adapter === "string" && b.adapter.trim()) || "auto",
    advisor: b.advisor || "",
    reviewer: b.reviewer || "",
    e2e: b.e2e || "",
    frontend: (typeof b.frontend === "string" && b.frontend.trim()) || "main",
    execMode: normExec(b["exec-mode"] ?? b.execMode, "sequential"),
    reviewTiming: normTiming(b["review-timing"] ?? b.reviewTiming, "per-subtask"),
    testTiming: normTiming(b["test-timing"] ?? b.testTiming, "per-parent"),
  };
  return {
    sessionId: sid, createdAt: now, updatedAt: now, bindings,
    globalGates: [], tasks: {}, frontend: { rounds: [] }, workers: { rounds: [] }, e2e: { rounds: [], lastRound: 0 },
    lastAnchor: `[GATE-ANCHOR | Session: ${sid} | Task: - | Dispatched: init | ${tagOf(bindings)} | Cap: r<=5 (r5 fail -> <Scope>-adv-r5, NO r6) | E2E: <=3]`,
  };
}
const saveState = (s) => { s.updatedAt = new Date().toISOString(); fs.writeFileSync(statePath(s.sessionId), `${JSON.stringify(s, null, 2)}\n`, "utf8"); };
const ensureTask = (s, t) => (s.tasks[t] ||= { reviewerRounds: [], lastReviewerRound: 0, advisorGates: [], r5FinalizedByAdvisor: false });

function parseFlags(args) {
  const f = {};
  for (let i = 0; i < args.length; i += 1) if (args[i].startsWith("--")) {
    const k = args[i].slice(2), nx = args[i + 1];
    if (nx !== undefined && !nx.startsWith("--")) { f[k] = nx; i += 1; } else f[k] = true;
  }
  return f;
}

function parseId(rawId) {
  const id = String(rawId || "").trim();
  if (!id) return null;
  if (/^adv-(?:a-tasks|d-final)(?:-\d+)?$/.test(id)) return { kind: "global-advisor", id, isFinal: id.startsWith("adv-d-final") };
  const ch = (x) => (x ? (x === "browser" ? "browser" : "non-ui") : "combined");
  let m = id.match(/^(.+)-e2e(?:-(browser|non-ui|system|tool))?-r(\d+)$/);
  if (m) return { kind: "e2e", id, scope: `${m[1]}-e2e`, taskId: m[1], channel: ch(m[2]), round: +m[3] };
  if ((m = id.match(/^e2e(?:-(browser|non-ui|system|tool))?-r(\d+)$/))) return { kind: "e2e", id, scope: "E2E", taskId: null, channel: ch(m[1]), round: +m[2] };
  if ((m = id.match(/^(.+)-adv-r5(?:-\d+)?$/))) return { kind: "task-advisor", id, taskId: m[1], gate: "adv-r5" };
  if ((m = id.match(/^(.+)-(adv-(?:b|c|arb)(?:-\d+)?)$/))) return { kind: "task-advisor", id, taskId: m[1], gate: m[2] };
  if ((m = id.match(/^(?:(.+)-)?fe-r(\d+)$/))) return { kind: "frontend", id, taskId: m[1] || "FRONTEND", round: +m[2] };
  if ((m = id.match(/^(?:(.+)-)?wk-r(\d+)$/))) return { kind: "worker", id, taskId: m[1] || "WORKER", round: +m[2] };
  if ((m = id.match(/^(.+)-r(\d+)$/))) return { kind: "reviewer", id, taskId: m[1], round: +m[2] };
  return null;
}

const popMatch = (arr, fn) => { for (let i = arr.length - 1; i >= 0; i -= 1) if (fn(arr[i])) { arr.splice(i, 1); return true; } return false; };
const fail = (code, msg) => ({ code, stdout: "", stderr: msg });

export function runGate(argv) {
  const [cmd, ...rest] = argv;
  const f = parseFlags(rest);
  if (!cmd || cmd === "--help" || cmd === "-h") {
    return { code: 0, stdout: "Usage: orch-gate.mjs <init|check|rollback|status|--self-test> [--session id] [--id reqId] [--adapter a] [--advisor t] [--reviewer t] [--frontend main|t] [--e2e mode] [--exec-mode sequential|parallel-disjoint] [--review-timing t] [--test-timing t]", stderr: "" };
  }

  if (cmd === "init") {
    try {
      const sid = typeof f.session === "string" ? sanitize(f.session) : genId();
      const s = loadState(sid) || initState(sid, f);
      s.frontend ||= { rounds: [] };
      s.workers ||= { rounds: [] };
      for (const k of ["advisor", "reviewer", "e2e"]) if (typeof f[k] === "string") s.bindings[k] = f[k];
      if (typeof f.adapter === "string") s.bindings.adapter = f.adapter.trim() || "auto";
      if (typeof f.frontend === "string") s.bindings.frontend = f.frontend.trim() || "main";
      if (f["exec-mode"] !== undefined) s.bindings.execMode = normExec(f["exec-mode"], s.bindings.execMode);
      if (f["review-timing"] !== undefined) s.bindings.reviewTiming = normTiming(f["review-timing"], s.bindings.reviewTiming);
      if (f["test-timing"] !== undefined) s.bindings.testTiming = normTiming(f["test-timing"], s.bindings.testTiming);
      s.lastAnchor = `[GATE-ANCHOR | Session: ${s.sessionId} | Task: - | Dispatched: init | ${tagOf(s.bindings)} | Cap: r<=5 (r5 fail -> <Scope>-adv-r5, NO r6) | E2E: <=3]`;
      saveState(s);
      return { code: 0, stdout: `SESSION_ID=${s.sessionId}\nSTATE_FILE=${statePath(s.sessionId)}\n${s.lastAnchor}`, stderr: "" };
    } catch (err) {
      return fail(1, `ERROR: ${err.message}`);
    }
  }

  if (cmd === "status") {
    if (typeof f.session !== "string") return fail(1, "ERROR: --session required");
    const sid = sanitize(f.session);
    const s = loadState(sid);
    if (!s) return fail(1, `ERROR: Session "${sid}" not found`);
    s.frontend ||= { rounds: [] };
    s.workers ||= { rounds: [] };
    const b = s.bindings;
    const lines = [`SESSION_ID=${s.sessionId}`, `ADAPTER=${b.adapter || "auto"}`, `BINDINGS: advisor=${b.advisor || "-"} reviewer=${b.reviewer || "-"} e2e=${b.e2e || "-"} frontend=${b.frontend || "main"}`, `TIMING: review=${b.reviewTiming || "per-subtask"} test=${b.testTiming || "per-parent"} exec=${b.execMode || "sequential"}`, `GLOBAL_GATES: ${s.globalGates.join(", ") || "-"}`];
    const keys = Object.keys(s.tasks);
    if (!keys.length) lines.push("TASKS: (none dispatched yet)");
    for (const t of keys) {
      const info = s.tasks[t];
      lines.push(`TASK ${t}: reviewer=[${info.reviewerRounds.map((n) => `r${n}`).join(",") || "-"}] advisor=[${info.advisorGates.join(",") || "-"}] r5Finalized=${info.r5FinalizedByAdvisor}`);
    }
    lines.push(`FRONTEND_ROUNDS: ${s.frontend.rounds.join(", ") || "-"}`, `WORKER_ROUNDS: ${s.workers.rounds.join(", ") || "-"}`, `E2E_ROUNDS: ${s.e2e.rounds.join(", ") || "-"}`, s.lastAnchor);
    return { code: 0, stdout: lines.join("\n"), stderr: "" };
  }

  if (cmd === "rollback") {
    if (typeof f.session !== "string" || typeof f.id !== "string") return fail(1, "ERROR: --session and --id required");
    const sid = sanitize(f.session), p = parseId(f.id);
    if (!p) return fail(1, `ERROR: Bad id "${f.id}"`);
    const s = loadState(sid);
    if (!s) return fail(1, `ERROR: Session "${sid}" not found`);
    s.frontend ||= { rounds: [] };
    s.workers ||= { rounds: [] };
    let ok = false;
    if (p.kind === "global-advisor") ok = popMatch(s.globalGates, (x) => x === p.id);
    else if (p.kind === "e2e") {
      ok = popMatch(s.e2e.rounds, (x) => x === p.id);
      if (ok) s.e2e.lastRound = Math.max(0, ...s.e2e.rounds.map((r) => parseId(r)?.round || 0));
    } else if (p.kind === "frontend") ok = popMatch(s.frontend.rounds, (x) => x === p.id);
    else if (p.kind === "worker") ok = popMatch(s.workers.rounds, (x) => x === p.id);
    else if (p.kind === "task-advisor" && s.tasks[p.taskId]) {
      ok = popMatch(s.tasks[p.taskId].advisorGates, (x) => x === p.gate);
      if (ok && p.gate === "adv-r5") s.tasks[p.taskId].r5FinalizedByAdvisor = s.tasks[p.taskId].advisorGates.includes("adv-r5");
    } else if (p.kind === "reviewer" && s.tasks[p.taskId]) {
      ok = popMatch(s.tasks[p.taskId].reviewerRounds, (x) => x === p.round);
      if (ok) s.tasks[p.taskId].lastReviewerRound = Math.max(0, ...s.tasks[p.taskId].reviewerRounds);
    }
    if (!ok) return fail(1, `ERROR: Dispatch "${p.id}" not in session "${sid}"`);
    saveState(s);
    return { code: 0, stdout: `ROLLED_BACK: ${p.id}\n${s.lastAnchor}`, stderr: "" };
  }

  if (cmd === "check") {
    if (typeof f.session !== "string" || typeof f.id !== "string") return fail(1, "ERROR: --session and --id required");
    const sid = sanitize(f.session), p = parseId(f.id);
    if (!p) return fail(1, `ERROR: Bad id "${f.id}"`);
    const s = loadState(sid);
    if (!s) return fail(2, `BLOCKED: Session "${sid}" not found; run init first.`);
    s.frontend ||= { rounds: [] };
    s.workers ||= { rounds: [] };

    const anchor = (task, disp, cap) => {
      s.lastAnchor = `[GATE-ANCHOR | Session: ${sid} | Task: ${task} | Dispatched: ${disp} | ${tagOf(s.bindings)} | ${cap}]`;
      saveState(s);
      return s.lastAnchor;
    };
    const allow = (task, disp, cap) => ({ code: 0, stdout: `ALLOW: ${p.id}\n${anchor(task, disp, cap)}`, stderr: "" });

    if (p.kind === "global-advisor") {
      const out = [`ALLOW: ${p.id}`];
      if (p.isFinal) {
        if (s.bindings.reviewer && !Object.values(s.tasks).some((t) => t.reviewerRounds.length > 0)) {
          return fail(2, `BLOCKED: Dispatch Reviewer (<TaskID>-r1 or PARENT-r1) before ${p.id}.`);
        }
        const e2eClass = classifyE2E(s.bindings.e2e);
        const parsedE2E = s.e2e.rounds.map(parseId).filter(Boolean);
        if (e2eClass === "single-subagent" && !s.e2e.rounds.length) {
          return fail(2, `BLOCKED: Run Subagent E2E before ${p.id} (e2e=${s.bindings.e2e}).`);
        }
        if (e2eClass === "both") {
          const hasComb = parsedE2E.some((e) => e.channel === "combined");
          if (!s.e2e.rounds.length) return fail(2, `BLOCKED: Run Browser + Non-UI E2E before ${p.id}.`);
          if (!hasComb && !parsedE2E.some((e) => e.channel === "browser")) return fail(2, `BLOCKED: Run Browser E2E before ${p.id}.`);
          if (!hasComb && !parsedE2E.some((e) => e.channel === "non-ui")) return fail(2, `BLOCKED: Run Non-UI E2E before ${p.id}.`);
        }
        if (s.bindings.testTiming === "per-subtask" && (e2eClass === "single-subagent" || e2eClass === "both")) {
          const hasGlobal = parsedE2E.some((e) => e.taskId === null);
          const e2eTasks = new Set(parsedE2E.map((e) => e.taskId).filter(Boolean));
          const missing = Object.keys(s.tasks).filter((tid) => tid !== "PARENT" && tid !== "e2e-fix" && !tid.endsWith("-e2e-fix") && s.tasks[tid].reviewerRounds.length > 0 && !e2eTasks.has(tid));
          if (!hasGlobal && missing.length) return fail(2, `BLOCKED: per-subtask E2E missing for [${missing.join(", ")}] before ${p.id}.`);
        }
        if (e2eClass === "main-direct") out.push("NOTE: e2e=main-direct; include black-box E2E evidence.");
      }
      s.globalGates.push(p.id);
      out.splice(1, 0, anchor("-", p.id, "Cap: r<=5 (r5 fail -> <Scope>-adv-r5, NO r6)"));
      return { code: 0, stdout: out.join("\n"), stderr: "" };
    }

    if (p.kind === "e2e") {
      if (p.round < 1 || p.round > 3) return fail(2, `BLOCKED: ${p.id} exceeds E2E cap (3).`);
      s.e2e.rounds.push(p.id); s.e2e.lastRound = Math.max(s.e2e.lastRound, p.round);
      return allow(p.scope, `${p.id} (E2E ${p.round}/3)`, "Cap: E2E<=3 (r3 fail -> [!])");
    }

    if (p.kind === "task-advisor") {
      const task = ensureTask(s, p.taskId);
      task.advisorGates.push(p.gate);
      let note = `Cap: r<=5 (r5 fail -> ${p.taskId}-adv-r5, NO r6)`;
      if (p.gate === "adv-r5") { task.r5FinalizedByAdvisor = true; note = "Post-r5: fix+verify->[x], overrule->[x], or [!]; NO r6"; }
      return allow(p.taskId, p.id, note);
    }

    if (p.kind === "frontend" || p.kind === "worker") {
      const isFe = p.kind === "frontend";
      if (isFe && (!s.bindings.frontend || s.bindings.frontend.toLowerCase() === "main")) return fail(2, `BLOCKED: FE owner is "main".`);
      if (!isFe && s.bindings.execMode !== "parallel-disjoint") return fail(2, `BLOCKED: ${p.id} needs --exec-mode parallel-disjoint.`);
      if (p.round < 1 || p.round > 5) return fail(2, `BLOCKED: ${p.id} exceeds cap (r1..r5).`);
      (isFe ? s.frontend : s.workers).rounds.push(p.id);
      return allow(p.taskId, `${p.id} (${isFe ? "Frontend" : "Worker"} ${p.round}/5)`, isFe ? "Cap: FE<=5" : "Cap: WK<=5");
    }

    const task = ensureTask(s, p.taskId);
    if (p.round < 1 || p.round > 5) return fail(2, `BLOCKED: ${p.id} exceeds r1..r5; run ${p.taskId}-adv-r5.`);
    if (task.r5FinalizedByAdvisor) return fail(2, `BLOCKED: ${p.taskId} closed by adv-r5.`);
    if (p.round > task.lastReviewerRound + 1) return fail(2, `BLOCKED: Cannot skip round (need r${task.lastReviewerRound + 1}).`);
    if (p.round >= 3 && !task.advisorGates.some((g) => g.startsWith("adv-b") || g.startsWith("adv-arb"))) return fail(2, `BLOCKED: Run ${p.taskId}-adv-b or adv-arb before ${p.id}.`);

    task.reviewerRounds.push(p.round);
    if (p.round > task.lastReviewerRound) task.lastReviewerRound = p.round;
    const out = [`ALLOW: ${p.id}`, anchor(p.taskId, `${p.id} (Reviewer ${p.round}/5)`, `Cap: r<=5 (r5 fail -> ${p.taskId}-adv-r5, NO r6)`)];
    if (p.round === 5) out.push("REVIEWER_BRIEF_HEADER: [ROUND 5/5 FINAL REVIEWER ROUND - DO NOT REQUEST r6]");
    const e2eClass = classifyE2E(s.bindings.e2e);
    if (p.round === 1 && p.taskId !== "e2e-fix" && !p.taskId.endsWith("-e2e-fix") && s.bindings.testTiming === "per-subtask" && (e2eClass === "single-subagent" || e2eClass === "both")) {
      const e2eTasks = new Set(s.e2e.rounds.map((r) => parseId(r)?.taskId).filter(Boolean));
      const missing = Object.keys(s.tasks).filter((tid) => tid !== p.taskId && tid !== "e2e-fix" && !tid.endsWith("-e2e-fix") && !s.tasks[tid].r5FinalizedByAdvisor && s.tasks[tid].reviewerRounds.length > 0 && !e2eTasks.has(tid));
      if (missing.length) out.push(`WARNING: per-subtask E2E missing for prior [${missing.join(", ")}].`);
    }
    return { code: 0, stdout: out.join("\n"), stderr: "" };
  }

  return fail(1, `ERROR: Unknown subcommand "${cmd}"`);
}

function runSelfTest() {
  const ts = Date.now();
  const sids = "s1 s2 cold nonui both direct skip parent sube2e femain feagent par".split(" ").map((k) => `st-${k}-${ts}`);
  const [s1, s2, cold, sNonUi, sBoth, sDirect, sSkip, sParent, sSubE2e, sFeMain, sFeAgent, sPar] = sids;
  const files = sids.map(statePath);
  const chk = (s, id, exp = 0) => { const res = runGate(["check", "--session", s, "--id", id]); assert.equal(res.code, exp); return res; };
  const seq = (s, ...ids) => ids.forEach((id) => chk(s, id));
  const initS = (s, ...extra) => { const res = runGate(["init", "--session", s, ...extra]); assert.equal(res.code, 0); return res; };

  try {
    assert.equal(runGate(["init", "--session", s1, "--review-timing", "bogus"]).code, 1);
    assert.equal(runGate(["init", "--session", s1, "--test-timing", "bogus"]).code, 1);
    assert.equal(runGate(["init", "--session", s1, "--exec-mode", "bogus"]).code, 1);
    assert.match(chk(cold, "adv-d-final", 2).stderr, /not found/);
    assert.match(chk(cold, "T04-r1", 2).stderr, /not found/);

    let r = initS(s1, "--adapter", "t3code", "--advisor", "p1/m1", "--reviewer", "p2/m2", "--e2e", "browser");
    assert.match(r.stdout, /Timing: rev=per-subtask,e2e=per-parent \| FE=main \| Exec=sequential/);
    chk(s1, "adv-a-tasks"); chk(s1, "adv-d-final", 2); chk(s1, "T04-r1");
    assert.match(chk(s1, "T04-r4", 2).stderr, /Cannot skip/);
    chk(s1, "T04-r2"); chk(s1, "T04-r3", 2);

    initS(s2, "--reviewer", "p2/m2");
    seq(s2, "T04-r1", "T04-r2"); chk(s1, "T04-adv-b"); chk(s2, "T04-r3", 2); seq(s2, "T04-adv-arb", "T04-r3");
    seq(s1, "T04-r3", "T04-r4");
    assert.match(chk(s1, "T04-r5").stdout, /REVIEWER_BRIEF_HEADER:/);
    assert.equal(runGate(["rollback", "--session", s1, "--id", "T04-r5"]).code, 0);
    assert.match(chk(s1, "T04-r5").stdout, /REVIEWER_BRIEF_HEADER:/);
    chk(s1, "T04-r6", 2); chk(s1, "T04-adv-r5"); chk(s1, "T04-r5", 2);
    seq(s1, "e2e-browser-r1", "e2e-tool-r1", "e2e-r2", "e2e-r3"); chk(s1, "e2e-r4", 2); chk(s1, "adv-d-final");
    r = runGate(["status", "--session", s1]); assert.equal(r.code, 0); assert.match(r.stdout, /ADAPTER=t3code/); assert.match(r.stdout, /r5Finalized=true/);

    initS(sNonUi, "--reviewer", "p2/m2", "--e2e", "non-ui"); chk(sNonUi, "T01-r1"); chk(sNonUi, "adv-d-final", 2); seq(sNonUi, "e2e-non-ui-r1", "adv-d-final");
    initS(sBoth, "--reviewer", "p2/m2", "--e2e", "both"); seq(sBoth, "T01-r1", "e2e-browser-r1"); chk(sBoth, "adv-d-final", 2); seq(sBoth, "e2e-non-ui-r1", "adv-d-final");
    initS(sDirect, "--reviewer", "p2/m2", "--e2e", "main-direct"); chk(sDirect, "T01-r1"); assert.match(chk(sDirect, "adv-d-final").stdout, /NOTE: e2e=main-direct/);
    initS(sSkip, "--reviewer", "p2/m2", "--e2e", "skip"); seq(sSkip, "T01-r1", "adv-d-final");

    initS(sParent, "--reviewer", "p2/m2", "--e2e", "non-ui", "--review-timing", "per-parent", "--test-timing", "per-parent");
    seq(sParent, "PARENT-r1", "PARENT-r2", "PARENT-adv-b", "PARENT-r3", "PARENT-r4", "PARENT-r5"); chk(sParent, "PARENT-r6", 2); chk(sParent, "PARENT-adv-r5"); seq(sParent, "e2e-non-ui-r1", "adv-d-final");

    initS(sSubE2e, "--reviewer", "p2/m2", "--e2e", "both", "--review-timing", "per-subtask", "--test-timing", "per-subtask");
    chk(sSubE2e, "T01-r1"); assert.match(chk(sSubE2e, "T02-r1").stdout, /WARNING: per-subtask E2E missing/);
    seq(sSubE2e, "T01-e2e-browser-r1", "T01-e2e-non-ui-r1", "T01-e2e-fix-r1");
    assert.match(chk(sSubE2e, "adv-d-final", 2).stderr, /\[T02\]/);
    seq(sSubE2e, "T02-e2e-r1", "adv-d-final"); chk(sSubE2e, "T01-e2e-non-ui-r4", 2);

    assert.match(initS(sFeMain).stdout, /FE=main/); chk(sFeMain, "T02-fe-r1", 2); chk(sFeMain, "T02-wk-r1", 2);
    assert.match(initS(sFeAgent, "--reviewer", "p2/m2", "--e2e", "browser", "--frontend", "p3/m3").stdout, /FE=agent/);
    seq(sFeAgent, "T02-fe-r1", "fe-r1"); chk(sFeAgent, "T02-fe-r6", 2); chk(sFeAgent, "adv-d-final", 2); seq(sFeAgent, "T02-r1", "e2e-browser-r1", "adv-d-final");

    assert.match(initS(sPar, "--exec-mode", "parallel-disjoint", "--reviewer", "p2/m2", "--e2e", "non-ui").stdout, /Exec=parallel-disjoint/);
    seq(sPar, "T01-wk-r1", "T02-wk-r1"); chk(sPar, "T01-wk-r6", 2); seq(sPar, "PARENT-r1", "e2e-non-ui-r1", "adv-d-final");

    console.log("PASS: orch-gate self-test succeeded.");
    return 0;
  } finally {
    for (const file of files) if (fs.existsSync(file)) fs.unlinkSync(file);
  }
}

const args = process.argv.slice(2);
if (args[0] === "--self-test") process.exit(runSelfTest());
const res = runGate(args);
if (res.stdout) console.log(res.stdout);
if (res.stderr) console.error(res.stderr);
process.exit(res.code);
