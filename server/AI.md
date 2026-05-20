**AI Mentor Build Plan (Execution Blueprint)**

Point - 1 :)
1. **Define Scope + Success Metrics**
- Lock v1 outcomes: daily adaptive plan, mock evaluator, readiness score, proactive interventions.
- Define KPIs: plan adherence, weak-topic recovery rate, mock score delta, streak stability, mentor engagement.

2. **Data Contract Layer (Foundation)**
- Create unified `UserSnapshot` pipeline from existing Placely data.
- Normalize signals: DSA accuracy, aptitude accuracy, mock trends, time usage, revision gaps, consistency, confidence proxies.
- Version this schema so agents consume stable inputs.

3. **Agent Architecture (Multi-Agent)**
- `Mentor Agent` (user-facing orchestrator only).
- `Analytics Agent` (diagnosis + scoring + priorities).
- `Planner Agent` (daily/weekly tasks).
- `Goal Strategy Agent` (company + timeline roadmap).
- `Mock Evaluator Agent` (post-mock deep analysis).
- `Behavioral Intelligence Layer` (burnout/avoidance/intervention triggers).

4. **Tooling Layer (No Direct DB in Mentor)**
- Build tool APIs for:
  - Performance: solved history, topic accuracy, mock history, trends.
  - Planning: generate/update/reschedule tasks.
  - Intelligence: readiness, burnout, avoidance, confidence mismatch.
  - Recommendations: problems/mocks/revision picks.
- Enforce strict tool-call boundaries and audit logs.

5. **Memory System**
- Short-term conversation memory + long-term coaching memory.
- Persist: goals, weak-topic history, learning preferences, fears, motivation triggers, intervention history.
- Add memory summarization/compaction strategy.

6. **Scoring + Diagnosis Models**
- Implement deterministic first-pass scoring:
  - `confidence_score`, `consistency_score`, `readiness_score`, `burnout_score`.
- Add interpretable priority ranking (`critical_topics`, `priority_order`, `daily_load`).

7. **Adaptive Planning Engine**
- Daily plan generation using:
  - available hours, fatigue, weak topics, recent misses, target company, placement timeline.
- Add dynamic difficulty and load adjustments.
- Include “reason” for every generated task.

8. **Mock Intelligence Pipeline**
- After each mock, auto-generate:
  - topic loss map, speed breakdown, error-type clusters, damaging mistakes, correction plan.
- Store evaluator output into coaching memory and next-day planner input.

9. **Behavioral Intervention Engine**
- Rules + model signals for:
  - weak-topic avoidance, consistency drop, burnout risk, overconfidence, easy-problem bias.
- Trigger proactive mentor nudges with severity tiers (gentle/strict).

10. **Product Surfaces (V1 UX)**
- Mentor chat with tool-backed responses.
- Daily mission panel (AI tasks + rationale).
- Readiness dashboard (overall + DSA/Aptitude/Core CS).
- Weekly reflection report generator.

11. **Safety, Reliability, and Controls**
- Guardrails: no fabricated stats, no hidden assumptions, confidence-aware responses.
- Fallback behavior when data is sparse.
- Strict mode/accountability mode toggles.
- Observability: trace each recommendation to source signals.

12. **Phased Delivery**
- **Phase 1:** Analytics + Planner + Mentor orchestration (core loop).
- **Phase 2:** Goal Strategy + Company Tracks + Mock Evaluator depth.
- **Phase 3:** Behavioral intelligence maturity + weekly reflections + simulator hooks.

I’m ready to start implementation when you send the next instruction.


Point - 2 :) 
**Added Discussion Summary (MVP AI Model Strategy)**

1. **Use Owl Alpha (OpenRouter) for V1**
- Current listing shows free usage (`$0` input/output), so it’s ideal for student/startup MVP iteration.
- Good fit for mentor chat, planning, mock analysis, weak-topic coaching, and roadmap generation.

2. **Primary V1 Goal**
- Don’t optimize for “best model quality” yet.
- Optimize for daily student usage validation:
  - fast iteration
  - low infra cost
  - rapid agent experiments
  - feedback loops

3. **Critical Architecture Rule**
- Keep analytics deterministic in backend.
- Use LLM only for reasoning/planning/explanations.
- Backend computes: accuracy, readiness, streaks, consistency, weak/strong topics.
- Model decides: prioritization, communication style, adaptive tasks, roadmap.

4. **Data to Model: Summaries Only**
- Never send raw DB dumps.
- Send compressed structured profile snapshots.
- Benefits: lower token use, faster responses, fewer hallucinations, better reliability.

5. **Model Abstraction Layer (Day 1)**
- Define provider interface and multiple providers (`Owl`, `OpenAI`, `Claude`).
- Enables fallback, migration, A/B testing, reliability control if free tier changes.

6. **Known Free-Tier Risks**
- Rate limits, intermittent downtime, unstable availability, response latency variation.
- Free models can disappear or change limits suddenly.
- Plan graceful degradation + fallback routing.

7. **Cost Discipline**
- No LLM calls for numeric/analytic computation.
- LLM calls only for mentor reasoning and personalized planning language.

8. **MVP Scope to Build First**
- AI mentor chat
- Daily adaptive task generation (3–4 tasks)
- Weak-topic detection integration
- Company-specific roadmap
- Weekly reflection report

9. **What to Avoid in Initial Release**
- Voice AI
- Autonomous browsing
- Over-complex multi-agent webs
- Large orchestration before usage validation

10. **Prompting Pattern**
- Use structured context (XML-style blocks) for Owl Alpha:
  - `system role`
  - `user_profile summary`
  - `task objective`
- This improves consistency for planning-style outputs.

If you want, next step I can merge this directly into the implementation plan as a phased “Model & Reliability Strategy” section.


point - 3 :)
IMPORTANT: Build TOOLS First

Your intelligence should come from tools.

Example:

const weakTopics = await getWeakTopics(userId);
const readiness = await calculateReadiness(userId);
const recentMocks = await getRecentMocks(userId);

Then send summarized data to AI.

Example Agent Flow
User asks:

“What should I study today?”

Backend Flow
Step 1

Fetch analytics.

const weakTopics = ...
const recentPerformance = ...
Step 2

Build compact AI context.

const context = {
  weakTopics,
  readiness,
  studyHours,
  recentTrend
};
Step 3

Send to Owl Alpha.

Step 4

Return adaptive tasks.

VERY IMPORTANT

Do NOT send entire DB records to AI.

Always compress data first.

Good:

{
  "weakTopics": ["DP", "Graphs"],
  "studyHours": 3,
  "consistency": 61
}

Important Performance Suggestion

AI responses can become slow.

So:

cache analytics
precompute readiness
precompute weak topics nightly

Use cron jobs.

Example:

daily analytics worker

This is MUCH better than recalculating everything on every request.


------- AI DEMO ------------------------------------
---- created a basic test AI implementation in server/openai.js -------

'Based on your profile, Rahul, here's a tailored plan to help you crack Amazon placements:

🎯 **Focus Areas:
- **Dynamic Programming (DP)** and **Graphs** are critical for Amazon — prioritize these.
- Leverage your strength in **Arrays** and **Strings** to build confidence and score quick wins.

📚 **Daily Study Plan (3 hours):
- **Hour 1**: DP problems (start with classic problems like Longest Common Subsequence, Coin Change).
- **Hour 2**: Graph algorithms (BFS/DFS, shortest path).
- **Hour 3**: Revise Arrays/Strings + mock interviews.

📈 **Mock Score Analysis:
- Your recent mock score of 62 suggests gaps in problem-solving speed and possibly weak topic mastery. Aim for 75+ in the next mock.
- Consistency score 71 is decent — maintain it with daily practice.

💡 **Pro Tip:
- Amazon loves DP and Graph questions. Use LeetCode’s Amazon-tagged problems. Practice explaining your thought process aloud.

You’ve got this, Rahul! 🚀'

