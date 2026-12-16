# Delayed-Reveal Inductive Fable Lens Specification (`fable_lens`)

This specification governs the orthogonal **Inductive Fable Lens** across `bm-better-reader`: direct `/bm-better-reader fable` invocations, Mode 1 (`chat`) fable drill-downs, Mode 2 (`html`) `寓言` slide-over drawers, and Mode 3 (`video`) chapter hooks. Instead of starting deductively with a conclusion label, guide the reader through an experiential **comprehension process** (concrete causal simulation first, formal concept and 1:1 mapping second).

## 1. Dual input modes: Source-Grounded vs. Concept-Synthesis

1. **Source-Grounded Mode (document, paper, PRD, URL, or codebase provided):**
   - Ground every causal rule, constraint, and mapped entity in the supplied source material.
   - Never invent modules, metrics, or edge cases absent from the source.
2. **Concept-Synthesis Mode (bare concept, theorem, algorithm, or mental model name only):**
   - Triggered when the user passes only a concept name or topic prompt without a source file or URL (for example `/bm-better-reader fable 格雷欣法则`, `/bm-better-reader Raft选主`, or `"用寓言讲明白拜占庭将军问题"`).
   - Build the Cognitive IR and `fable_lens` from the graduate-level canonical domain model for that concept.
   - Leave verbatim source excerpts (`details.excerpts`) empty rather than fabricating pseudo-quotes; in Mode 2 (`html`), hide the `原文` button whenever verbatim excerpts are absent so `寓言` serves cleanly as the primary intuition drawer.

---

## 2. Stage 1 compilation gate (refuse forced fables)

Do not force a story onto every heading:

1. **Source-Grounded gate:** Compile `fable_lens` **only** for pillars (`01`..`0N`) driven by multi-party incentives or game equilibrium, causal feedback loops, resource trade-offs, or counter-intuitive state machines (typically 1 to 3 pillars per document). Set `fable_lens: null` on static schemas, directory listings, CRUD parameter tables, or routine checklists.
2. **Concept-Synthesis gate:** Always compile `fable_lens` on the primary mechanism pillar (and up to 2 sub-mechanism pillars if generating a full `html`/`chat`/`video` breakdown for a multi-part algorithm).

### `fable_lens` IR schema

Attach to eligible pillars in Stage 1:

- `story`: Concrete, jargon-free narrative encoding the exact preconditions and causal dynamics, revealing the emergent outcome only at the climax.
- `synthesis`: 1 to 2 graduate-level sentences stating the formal definition, required preconditions, and why the outcome is structurally inevitable.
- `mapping`: Array of 3 to 6 triples (`metaphor`, `target`, `role`) mapping each story element 1-to-1 to the formal concept or source module and its constraint role.
- `boundary`: 1 to 2 sentences stating where the metaphor simplifies the real system or which removed precondition breaks the law.

---

## 3. Graduate-level isomorphism and anti-spoiler rules

1. **Graduate-level causal fidelity:** Encode every load-bearing precondition (for example fixed legal tender parity in Gresham's Law, split-vote randomized timeouts in Raft, or bounded queue backpressure) as an explicit rule inside the story setting. Individual rational choices under those rules must inevitably produce the systemic result. Reject loose pop-science metaphors that drop critical constraints.
2. **Strict delayed reveal (zero early spoilers):**
   - Open sentence 1 directly inside the concrete world (such as a trading town, relay post, mint, warehouse, or guild ledger).
   - **Never** name the target concept, theorem, formula, or raw code identifiers in an opening preamble or inside `story` (even when the user typed the concept name in their prompt).
   - Pace the narrative so the reader simulates the conflict and recognizes the underlying mechanism right as the story reaches its ending lines.

---

## 4. Single-shot four-part output contract (`/bm-better-reader fable` & `chat`)

When executing `/bm-better-reader fable` or answering a fable request in Mode 1 (`chat`), deliver the entire arc in **one uninterrupted response** (never pause mid-story waiting for a user guess unless the user explicitly asks for a quiz):

1. **Part 1: Delayed-Reveal Story (`story`)**
   - 180 to 350 English words (or 250 to 500 Chinese characters) of clean narrative prose with zero technical jargon spoilers, ending on the emergent systemic outcome.
2. **Part 2: Mechanism Synthesis (`synthesis`)**
   - Immediately after the story ends, name the formal concept (or source architecture mechanism) and explain its exact causal law in 1 to 2 crisp graduate-level sentences.
3. **Part 3: 1:1 Isomorphic Mapping Table (`mapping`)**
   - Render a compact 3-column Markdown table with zero ornamental rows:

   | 故事隐喻 (Story Element) | 对应概念 / 原文模块 (Formal / Source Target) | 约束条件与机制角色 (Constraint & Causal Role) |
   |---|---|---|

4. **Part 4: Metaphor Boundary (`boundary`)**
   - State in 1 to 2 sentences where the story diverges from the real system or what happens when a key precondition is relaxed.
   - *(Source-Grounded multi-pillar docs only)*: Append 1 concise navigation line offering to step back to the global `脉络` (`Map`) or export the full zero-scroll `html` reader.

---

## 5. Quality and anti-spoiler verification

Before delivering any output containing `fable_lens`:

1. **Anti-spoiler check:** Confirm `story` contains zero occurrences of the formal theorem/algorithm title, raw file paths, function identifiers, or `L0`-`L3` labels.
2. **Isomorphism completeness:** Confirm every precondition cited in `synthesis` has a corresponding concrete rule in `story` and an explicit row in `mapping`, followed by a non-empty `boundary` caveat.
3. **Mode 2 (`html`) two-stage drawer check:** Confirm the `寓言` drawer displays `story` immediately while keeping `synthesis`, `mapping`, and `boundary` collapsed behind `展开` by default on initial drawer open.
