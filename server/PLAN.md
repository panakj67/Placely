## Placely AI Mentor — Simplified MVP-First Workflow (Incorporating Discussion Outcomes)

### Summary
Use a **strict MVP-first execution path** to avoid “infinite architecture building.”  
Build only high-retention core loops now: analytics-driven mentor, daily adaptation, mock feedback, and lightweight memory.  
Treat “agents” as **deterministic orchestration modules** (not autonomous loops), and enforce validated structured outputs.

### Phase Plan (Decision-Complete)

1. **Phase 0 — Foundation (Ship-Blocking)**
- Keep orchestration inside current Node backend.
- Add core interfaces/types:
  - `UserSnapshot` (Canonical DTO aggregating weak/strong topics, consistency, trends, goals).
  - `DailyTask`
  - `MockEvaluation`
  - `MentorReplyEnvelope`
  - `AIProvider` (Abstract interface layer for chat, daily plans, and mock analysis to isolate the LLM from core logic).
- Implement `OwlAlphaProvider` as the sole active implementation of the `AIProvider` interface for MVP v1.
- Wire a decoupled provider configuration (environment-based registry) so that swapping Owl Alpha for a fallback model in v3 requires zero changes to core application logic.
- Add strict input sanitization & payload compression utility (never pass raw DB rows to the model; extract only optimized text blocks and key-value pairs).
- Add compact context builder (summary-only payloads to LLM, no raw DB records).
- Add prompt budget controls:
  - max history window,
  - compact analytics summary,
  - conversation summarization threshold.

2. **Phase 1 — Deterministic Analytics Engine**
- Implement backend-only computations (no LLM):
  - weak/strong topics,
  - consistency score,
  - mock trend summary,
  - readiness components,
  - time/accuracy patterns.
- Expose these as internal tool/service calls consumed by mentor/planner/evaluator modules.
- Keep logic deterministic and explainable.
- Enrich all service outputs (e.g., `getWeakTopics`) with an explainable metadata block (`_trace`: source, computed_at, confidence_score) for auditability.

3. **Phase 3 — Conversational Mentor (User-Facing)**
- Extend current mentor flow to:
  - fetch `UserSnapshot`,
  - generate proactive coaching response,
  - prioritize weak topics and immediate actions.
- Mentor module cannot directly query DB; all data via analytics/tool layer.
- Output format must be structured then rendered conversationally.

4. **Phase 3.5 — Lightweight Conversation Memory (Required)**
- Add simple Mongo-backed memory collection for:
  - latest mentor summaries,
  - user goals/fears,
  - preferred study style,
  - last recommendations,
  - recurring weak topics.
- Memory policy:
  - append session summary after each conversation chunk,
  - load recent summary + preference keys into next mentor call,
  - cap raw message history and rely on summary.

5. **Phase 4 — Daily Planner (Adaptive Task Loop)**
- Generate 3–4 adaptive tasks/day from:
  - available hours,
  - weak topics,
  - recent mock/accuracy trends,
  - consistency signal.
- Persist tasks with rationale (`aiReason`) and estimated time.
- Keep planner deterministic orchestration + LLM reasoning (not autonomous planning loops).

6. **Phase 6 — Mock Evaluator**
- After each mock, produce structured analysis:
  - topic-wise mistakes,
  - speed/time issues,
  - confidence mismatch indicators,
  - top corrective actions.
- Feed this directly into next day planner input.

### Cross-Cutting Requirements (Apply to All MVP Phases)
- **Structured Output Enforcement (Mandatory):**
  - all LLM outputs validated with Zod before persistence/use,
  - retry once on malformed output with stricter repair prompt,
  - hard fail with safe fallback response if still invalid.
- **Agent Execution Logging (Mandatory):**
  - create `agent_execution_logs` collection/table with:
    - module name,
    - latency,
    - prompt token size estimate,
    - tool calls used,
    - model/provider,
    - success/failure + error reason.
- **Deterministic Orchestration Rule:**
  - no self-routing or recursive agent loops,
  - no autonomous multi-agent behavior in MVP.

### Deferred (Explicitly Out of MVP v1)
Defer until active usage/retention data exists:
- behavioral intervention engine,
- roadmap versioning systems,
- weekly reflection reports,
- provider fallback routing,
- advanced burnout intelligence,
- advanced adaptive reschedulers,
- semantic retrieval/advanced memory,
- interview simulator.

### Release Sequence
- **MVP v1:** Phase 0 + 1 + 3 + 3.5 + 4 + 6 (ship)
- **MVP v2:** interventions + reflection + goal strategy depth
- **MVP v3:** provider fallback + advanced memory/retrieval + simulator

### Test Plan
- Unit:
  - analytics calculations deterministic and stable,
  - memory read/write/summarization behavior,
  - Zod validation and repair-retry flow.
- Integration:
  - mentor chat uses analytics summary + memory context,
  - daily planner persists validated tasks,
  - mock completion triggers evaluator and next-day planning input.
- Non-functional:
  - token budget limits enforced,
  - execution logs written on success/failure paths.

### Assumptions / Defaults
- Keep existing mentor infrastructure and evolve incrementally.
- Owl Alpha remains sole provider for MVP v1.
- UI should surface actionable plans and visible progress, not chatbot verbosity.
- Product success criteria for MVP: daily plan adoption, mock-feedback usefulness, repeat mentor usage.

--------------------------------------------------------------------------------
Team Discussion further outcomes - 
🏗️ The "Robust Data & Provider Isolation" Group
Add this subsection directly into Phase 0 — Foundation (Ship-Blocking) of Plan A:

1. Unified Context & Provider Abstraction
Canonical UserSnapshot DTO: Define a strict object schema used as the single source of truth for all modules. It must aggregate: weak_topics, strong_topics, consistency_score, recent_trends, available_hours, and user_goals. No module is permitted to read user state outside of this snapshot.

AIProvider Interface Layer: Implement an abstract provider interface from day one. All LLM orchestrations must call methods like provider.generateDailyPlan() or provider.evaluateMock() rather than calling the Owl Alpha API directly.

Decoupled Provider Configuration: Wire an environment-based registry so that changing the primary LLM or adding a fallback model in later versions requires zero changes to your core application logic.

2. Strict Input Sanitization & Payload Compression
Zero-DB-Leakage Policy: Implement a strict payload sanitizer/compressor utility. No raw database rows, raw JSON logs, or nested Mongo records may ever be passed to an LLM module.

Token-Optimized Compression: The utility must parse the UserSnapshot and raw message streams, extracting only compressed text blocks and essential key-value pairs before building the prompt context payload.

🛠️ The "Traceable Tooling" Group
Add this requirement directly into Phase 1 — Deterministic Analytics Engine of Plan A:

1. Explainable Metadata (Trace Tags)
Result Metadata Enrichment: Every deterministic analytics service call (e.g., getWeakTopics, calculateReadiness) must append a standardized trace metadata block to its output.

Schema for Trace Tags:

JSON
{
  "_trace": {
    "source": "analytics_engine_v1",
    "computed_at": "ISO_TIMESTAMP",
    "confidence_score": 0.0 to 1.0
  }
}
Purpose: This forces the system to maintain an audit trail of why an LLM was told a student was weak in a topic, ensuring easy debugging when reviewing the agent_execution_logs added in Plan A.
