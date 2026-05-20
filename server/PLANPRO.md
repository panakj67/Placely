## Placely AI Mentor MVP — Phase-by-Phase Workflow Plan

### Summary
Build the AI Mentor as a **tool-first adaptive coaching system** inside the current Node backend, with **Owl Alpha as default LLM** behind a provider abstraction.  
Core rule from `server/AI.md`: deterministic analytics in backend, LLM only for reasoning/planning/explanations, and only compressed summaries sent to model.

### Implementation Plan (Small Phases)

1. **Phase 0: Foundation Contracts + Guardrails**
- Define canonical `UserSnapshot` DTO used by all agents (weak/strong topics, consistency, readiness inputs, trends, available hours, goals).
- Add `AIProvider` interface with methods for chat, daily plan, mock analysis, roadmap, reflection.
- Implement `OwlAlphaProvider` in current server and wire env/config for provider selection.
- Add strict payload sanitizer/compressor: never pass raw DB rows to model.

2. **Phase 1: Deterministic Analytics Engine (No LLM)**
- Implement analytics service that computes:
  - topic accuracy (DSA + aptitude),
  - consistency score,
  - trend velocity,
  - mock performance trend,
  - revision gap score,
  - burnout/avoidance heuristics,
  - readiness component scores.
- Add nightly precompute job + cache (Redis) for heavy analytics.
- Expose internal tool functions (service layer) for `getWeakTopics`, `getMockTrends`, `calculateReadiness`, `detectAvoidance`, etc.

3. **Phase 2: Mentor Tooling Layer (Agent-Safe APIs)**
- Build mentor-safe tool wrappers that return compact structures only.
- Add trace metadata to each tool result for explainability (`source`, `computed_at`, `confidence`).
- Enforce “mentor agent has no DB access” by routing all reads through tools/services.

4. **Phase 3: Conversational Mentor Agent (User-Facing)**
- Extend existing mentor conversation flow to orchestrate:
  - fetch snapshot/tools,
  - generate answer with proactive coaching,
  - store rationale + suggested tasks.
- Prompt policy:
  - proactive, weak-topic-first, strict when needed,
  - always explain “why this priority now”,
  - no generic “what do you want to study?” behavior.

5. **Phase 4: Daily Planner Agent**
- Create daily task generator (3–4 tasks by default) using:
  - available time,
  - weak topics,
  - fatigue/burnout score,
  - recent trend and mock mistakes,
  - target company.
- Persist daily tasks with `aiReason`, estimated duration, difficulty, status.
- Add adaptive rescheduler when tasks missed or consistency drops.

6. **Phase 5: Goal Strategy Agent (Company Timeline)**
- Input: goal company + target date/months.
- Output:
  - skill-gap map,
  - weekly milestones,
  - company-track priorities,
  - revision cadence.
- Persist roadmap versions and milestone progress snapshots.

7. **Phase 6: Mock Test Evaluator Agent**
- Trigger after every mock submission.
- Generate:
  - topic-wise loss map,
  - speed/time management analysis,
  - confidence mismatch signals,
  - damaging mistake patterns,
  - corrective next actions.
- Feed evaluator outputs back into next daily plan automatically.

8. **Phase 7: Behavioral Intelligence + Interventions**
- Implement intervention rules for:
  - weak-topic avoidance,
  - streak decay,
  - easy-problem bias,
  - burnout risk,
  - overconfidence pattern.
- Add nudge severity modes: gentle, accountable, strict.
- Record intervention history and outcome to improve future prompts.

9. **Phase 8: Weekly Reflection Reports**
- Weekly generated report:
  - wins,
  - missed targets,
  - trend graph summary,
  - bottlenecks,
  - next-week strategy.
- Deliver in mentor UI + store as historical progression artifact.

10. **Phase 9: Reliability + Fallback**
- Add provider fallback flow (Owl unavailable/rate-limited).
- Add retry/backoff + timeout budget per agent call.
- Add prompt/result logging (redacted) and quality diagnostics.

### Public Interfaces / Types to Add
- `AIProvider` interface and provider registry.
- `UserSnapshot` schema (versioned).
- `AnalyticsOutput` schema:
  - `strong_topics`, `weak_topics`, `critical_topics`,
  - `confidence_score`, `consistency_score`, `interview_readiness`,
  - `priority_order`, `recommended_daily_load`.
- `DailyTask` schema:
  - `taskId`, `type`, `topic`, `difficulty`, `estimatedTime`, `status`, `aiReason`.
- `MockEvaluation` schema:
  - trend metrics, mistake clusters, corrective tasks.
- `RoadmapPlan` schema:
  - milestones, deadlines, readiness checkpoints.

### Test Plan
- Unit tests:
  - readiness/consistency/burnout calculations,
  - weak-topic and trend detection,
  - payload compression/sanitization (no raw DB leakage).
- Integration tests:
  - mentor chat tool-calling flow,
  - daily planner generation and persistence,
  - mock-evaluator trigger pipeline.
- Reliability tests:
  - Owl timeout/rate-limit fallback behavior,
  - cached analytics usage when compute unavailable.
- Acceptance scenarios:
  - user asks daily plan with 2h/day → receives adaptive weak-topic-first tasks,
  - post-mock analysis provides specific errors + correction plan,
  - avoidance pattern triggers proactive intervention message.

### Assumptions and Defaults
- Runtime: multi-agent orchestration stays **inside current Node server**.
- Model policy: **Owl Alpha default** with provider abstraction from day 1.
- MVP excludes voice mentor, autonomous browsing, and interview simulator execution.
- Analytics are deterministic backend computations; LLM is reasoning/personalization only.
- Existing mentor routes/models are reused and incrementally expanded, not rewritten from scratch.
