import type { BuilderTrack } from '../types';

export const builderTracks: BuilderTrack[] = [
  {
    id: 'bt-mcp-agent',
    title: 'Production MCP Tool-Use Agent',
    subtitle: 'Build a typed, sandboxed agent server with Model Context Protocol tools, structured outputs, and human-in-the-loop approval gates.',
    difficulty: 'Starter',
    estimatedHours: '6–8 hrs',
    category: 'Agent Infra & Memory',
    stackTags: ['TypeScript', 'MCP SDK', 'Zod', 'Claude / Gemini', 'JSON-RPC'],
    architectureSummary:
      'Decouple model orchestration from tool execution using an MCP server exposing strictly validated Zod schemas. Enforce read/write capability tiers so destructive tools pause for human approval while read-only tools execute autonomously.',
    milestones: [
      {
        id: 'bt-mcp-agent:m1',
        title: 'Define Typed MCP Server & Tool Schemas',
        detail: 'Stand up a stdio/SSE MCP server with 3 deterministic tools (search, read, write) validated via Zod.',
        deliverable: 'mcp-server.ts passing schema inspection',
      },
      {
        id: 'bt-mcp-agent:m2',
        title: 'Implement Agent Loop with Tool-Call Budget',
        detail: 'Wire a bounded ReAct loop (max 8 steps, token ceiling, retry with error feedback) against Claude or Gemini.',
        deliverable: 'agent-runner.ts with structured trace logs',
      },
      {
        id: 'bt-mcp-agent:m3',
        title: 'Add Human-in-the-Loop Approval Gate',
        detail: 'Classify tools as safe vs. mutating; suspend execution and emit a diff preview before any mutating call runs.',
        deliverable: 'Approval middleware + CLI/UI confirmation prompt',
      },
      {
        id: 'bt-mcp-agent:m4',
        title: 'Ship Golden-Path Regression Suite',
        detail: 'Record 10 multi-step tool-use tasks and assert tool selection accuracy, schema validity, and latency.',
        deliverable: 'eval/mcp-suite.test.ts with >= 90% pass rate',
      },
    ],
    relatedStartupIds: ['st-mastra', 'st-cline', 'st-continue', 'st-e2b'],
    relatedHandles: ['@hwchase17', '@simonw', '@rauchg', '@DarioAmodei'],
    starterSpecMarkdown: `# GEMINI.md / CLAUDE.md — Production MCP Tool-Use Agent

## Project Goal
Build a reliable, typed Model Context Protocol (MCP) agent that connects an LLM loop to local and API tools with strict Zod schema validation, bounded step budgets, and human-in-the-loop approval for mutating actions.

## Architecture Constraints
- **Language:** TypeScript (strict mode, ESM)
- **Protocol:** \`@modelcontextprotocol/sdk\` over stdio + optional Streamable HTTP
- **Validation:** Every tool input & output MUST be validated with Zod schemas; return structured error objects rather than throwing raw stack traces.
- **Safety Gate:** Partition tools into \`read\` (auto-execute) and \`write\` (require explicit approval token + preview payload).
- **Loop Bounds:** Hard cap of \`MAX_STEPS = 8\`, per-tool timeout of 15s, and structured JSONL trace logging for every turn.

## Directory Layout
\`\`\`text
src/
  server/mcpServer.ts      # MCP tool registry & capability tiers
  agent/loop.ts            # Bounded tool-calling orchestration loop
  agent/approvalGate.ts    # Interactive diff/confirm hook for write tools
  eval/goldenTasks.json    # 10 deterministic test scenarios
\`\`\`

## Verification Checklist
1. \`npm run typecheck\` passes with 0 errors.
2. Mutating tool calls are blocked until approved and logged with full arguments.
3. All 10 golden tasks complete within step budget and pass schema assertions.
`,
  },
  {
    id: 'bt-browser-agent',
    title: 'Hybrid DOM + Vision Browser Agent',
    subtitle: 'Combine accessibility-tree indexing with Playwright actions and deterministic caching to automate live web workflows reliably.',
    difficulty: 'Intermediate',
    estimatedHours: '8–10 hrs',
    category: 'Browser & Computer Use',
    stackTags: ['Playwright', 'Accessibility Tree', 'Vision LLM', 'TypeScript'],
    architectureSummary:
      'Instead of brittle CSS selectors or slow pixel-only clicking, extract a pruned accessibility/DOM index with numeric element IDs, let a fast VLM pick semantic actions, and cache verified selector paths for repeat runs.',
    milestones: [
      {
        id: 'bt-browser-agent:m1',
        title: 'Build Interactive DOM & A11y Indexer',
        detail: 'Inject a lightweight Playwright script that tags visible interactive nodes with numeric IDs and bounding boxes.',
        deliverable: 'dom-indexer.ts returning compact JSON node map',
      },
      {
        id: 'bt-browser-agent:m2',
        title: 'Wire Observe -> Plan -> Act Loop',
        detail: 'Send the pruned DOM map + annotated screenshot to a multimodal model returning typed actions (click, type, scroll, extract).',
        deliverable: 'browser-agent.ts completing a 3-step form workflow',
      },
      {
        id: 'bt-browser-agent:m3',
        title: 'Add Action Caching & Self-Healing Fallback',
        detail: 'Cache successful Playwright locators keyed by URL + intent; re-invoke the LLM only when a cached selector fails.',
        deliverable: 'action-cache.ts cutting repeat-run LLM calls by >70%',
      },
      {
        id: 'bt-browser-agent:m4',
        title: 'Guardrails for Navigation & Session Isolation',
        detail: 'Enforce domain allowlists, block credential/payment origins, and capture step-by-step screenshots for audit.',
        deliverable: 'policy-guard.ts + HTML trace viewer',
      },
    ],
    relatedStartupIds: ['st-browser-use', 'st-stagehand', 'st-firecrawl'],
    relatedHandles: ['@simonw', '@rauchg', '@karpathy'],
    starterSpecMarkdown: `# GEMINI.md / CLAUDE.md — Hybrid DOM + Vision Browser Agent

## Project Goal
Build a resilient Playwright-based browser automation agent that pairs a pruned accessibility/DOM tree with multimodal visual grounding and a self-healing action cache.

## Architecture Constraints
- **Runtime:** Node.js + TypeScript + Playwright (\`chromium\`)
- **Observation:** Extract only visible, interactive elements (\`role\`, \`name\`, \`aria-label\`, \`bbox\`, numeric \`nodeId\`). Keep DOM snapshots under 4,000 tokens.
- **Action Schema:** Strictly typed union: \`click(nodeId)\`, \`fill(nodeId, text)\`, \`press(key)\`, \`scroll(dir)\`, \`extract(schema)\`, \`done(result)\`.
- **Caching:** Persist successful \`(origin, intent) -> locator\` mappings in JSON; attempt deterministic replay first and fall back to LLM planning on timeout.
- **Security:** Require explicit \`allowedOrigins[]\`; never auto-submit payment or auth forms.

## Directory Layout
\`\`\`text
src/
  browser/indexer.ts       # DOM & accessibility tree extractor
  browser/executor.ts      # Playwright action runner + screenshot capture
  agent/planner.ts         # Multimodal step planner
  cache/actionCache.ts     # Deterministic replay + self-healing store
\`\`\`

## Verification Checklist
1. Agent completes a multi-page search + extraction task on a live site with 0 unhandled Playwright errors.
2. Second run hits the action cache and reduces token usage by >70%.
3. Attempting to navigate outside \`allowedOrigins\` is cleanly blocked and logged.
`,
  },
  {
    id: 'bt-hybrid-memory-rag',
    title: 'Hybrid Memory & Agentic RAG Engine',
    subtitle: 'Pair BM25 + dense vector retrieval with episodic user memory, fact extraction, and citation-grounded synthesis.',
    difficulty: 'Intermediate',
    estimatedHours: '8–12 hrs',
    category: 'Agent Infra & Memory',
    stackTags: ['Postgres / pgvector', 'BM25', 'RRF Rerank', 'Memory Graph', 'Python / TS'],
    architectureSummary:
      'Combine lexical BM25 and dense embeddings via Reciprocal Rank Fusion (RRF), then layer a structured episodic memory store (extract -> deduplicate -> update/invalidate) so the agent remembers user facts across sessions without context bloat.',
    milestones: [
      {
        id: 'bt-hybrid-memory-rag:m1',
        title: 'Clean Ingestion & Semantic Chunking Pipeline',
        detail: 'Crawl Markdown/HTML docs into structure-preserving chunks with source URL, heading hierarchy, and content hash.',
        deliverable: 'ingest.ts with idempotent upsert',
      },
      {
        id: 'bt-hybrid-memory-rag:m2',
        title: 'Hybrid Retrieval with RRF + Cross-Encoder Rerank',
        detail: 'Fuse BM25 lexical scores and vector cosine similarity using Reciprocal Rank Fusion, then rerank top-20 to top-5.',
        deliverable: 'retriever.ts returning ranked chunks + citations',
      },
      {
        id: 'bt-hybrid-memory-rag:m3',
        title: 'Episodic Memory Extractor (Add / Update / Delete)',
        detail: 'After each conversation turn, extract durable facts and reconcile conflicts against existing memory records.',
        deliverable: 'memory-manager.ts with conflict resolution log',
      },
      {
        id: 'bt-hybrid-memory-rag:m4',
        title: 'Measure Recall@5 & Faithfulness Evals',
        detail: 'Run a 25-query benchmark checking retrieval recall, citation accuracy, and hallucination rate.',
        deliverable: 'eval-report.json with Recall@5 >= 0.85',
      },
    ],
    relatedStartupIds: ['st-mem0', 'st-letta', 'st-firecrawl'],
    relatedHandles: ['@hwchase17', '@lilianweng', '@percyliang', '@rasbt'],
    starterSpecMarkdown: `# GEMINI.md / CLAUDE.md — Hybrid Memory & Agentic RAG Engine

## Project Goal
Implement a production-grade retrieval and long-term memory engine combining hybrid search (BM25 + dense embeddings + RRF) with an episodic memory reconciler that maintains up-to-date user/project facts across sessions.

## Architecture Constraints
- **Ingestion:** Preserve document headings and metadata (\`sourceUrl\`, \`section\`, \`chunkHash\`). Chunk target: 350–500 tokens with 15% overlap.
- **Retrieval:** Run lexical BM25 + dense vector search in parallel; merge with Reciprocal Rank Fusion (\`k = 60\`) and return top-5 grounded passages.
- **Memory Lifecycle:** Every extracted fact runs through \`ADD | UPDATE | DELETE | NOOP\` reconciliation against top-3 similar existing memories to prevent stale contradictions.
- **Citations:** Every synthesized claim must reference \`[chunk_id]\`; forbid uncited factual claims when retrieval returns empty.

## Directory Layout
\`\`\`text
src/
  ingest/chunker.ts        # Structure-aware Markdown/HTML splitter
  search/hybrid.ts         # BM25 + Vector + RRF merger
  memory/reconciler.ts     # Episodic fact extraction & conflict resolution
  eval/benchmark.ts        # Recall@5 & citation faithfulness harness
\`\`\`

## Verification Checklist
1. Re-ingesting unchanged docs is a 0-write no-op.
2. Updating a previously stated user preference supersedes the old memory rather than duplicating it.
3. Benchmark achieves \`Recall@5 >= 0.85\` and 100% valid citation IDs.
`,
  },
  {
    id: 'bt-voice-agent',
    title: 'Sub-500ms Realtime Voice Agent',
    subtitle: 'Stream audio over WebRTC with Voice Activity Detection, barge-in interruption handling, and streaming STT -> LLM -> TTS.',
    difficulty: 'Frontier',
    estimatedHours: '10–14 hrs',
    category: 'Voice & Multimodal',
    stackTags: ['WebRTC', 'LiveKit', 'Silero VAD', 'Streaming TTS', 'State Space / SSM'],
    architectureSummary:
      'Eliminate turn-taking lag by streaming audio frames continuously over WebRTC, detecting end-of-turn via Silero VAD + semantic endpointing, pipelining token chunks directly into low-latency TTS, and canceling in-flight audio instantly on user barge-in.',
    milestones: [
      {
        id: 'bt-voice-agent:m1',
        title: 'Establish Bi-Directional WebRTC Audio Room',
        detail: 'Connect browser mic and speaker to a LiveKit/WebRTC worker with clean PCM frame capture.',
        deliverable: 'voice-room.ts streaming audio echo test',
      },
      {
        id: 'bt-voice-agent:m2',
        title: 'Wire Streaming STT -> LLM -> Sentence-Chunked TTS',
        detail: 'Pipe partial transcripts into a fast LLM and flush TTS audio on first clause boundary rather than waiting for full completion.',
        deliverable: 'pipeline.ts with per-stage latency telemetry',
      },
      {
        id: 'bt-voice-agent:m3',
        title: 'Implement Instant Barge-In & Interruption Recovery',
        detail: 'On VAD speech-start during agent playback, abort TTS stream, truncate spoken context, and listen immediately.',
        deliverable: 'interruption-handler.ts verified on mid-sentence cut-ins',
      },
      {
        id: 'bt-voice-agent:m4',
        title: 'Latency Budget Audit (P50 < 500ms TTFA)',
        detail: 'Instrument end-of-speech to first-audio-byte (TTFA) across 20 turns and optimize slowest stage.',
        deliverable: 'latency-trace.json showing P50 TTFA < 500ms',
      },
    ],
    relatedStartupIds: ['st-vapi', 'st-cartesia', 'st-livekit-agents', 'st-sarvam'],
    relatedHandles: ['@_albertgu', '@karpathy', '@AlecRad'],
    starterSpecMarkdown: `# GEMINI.md / CLAUDE.md — Sub-500ms Realtime Voice Agent

## Project Goal
Build a real-time conversational voice agent over WebRTC targeting <500ms median Time-to-First-Audio (TTFA) with clean mid-sentence barge-in interruption handling.

## Architecture Constraints
- **Transport:** WebRTC (LiveKit or raw RTCPeerConnection) — never buffer full WAV uploads over HTTP.
- **Endpointing:** Silero VAD + configurable silence threshold (300–450ms) to trigger LLM turn generation.
- **Pipelining:** Stream LLM tokens into a clause splitter (\`[.,?!;]\`) and dispatch each clause immediately to streaming TTS.
- **Barge-In:** Maintain a monotonic \`turnId\`; when user speech interrupts, increment \`turnId\`, cancel active LLM/TTS streams, and flush the outbound audio buffer immediately.
- **Telemetry:** Log \`stt_ms\`, \`llm_ttft_ms\`, \`tts_ttfb_ms\`, and total \`ttfa_ms\` for every turn.

## Directory Layout
\`\`\`text
src/
  rtc/roomWorker.ts        # WebRTC media transport & audio track router
  voice/vad.ts             # Voice activity detection & barge-in detector
  voice/pipeline.ts        # Streaming STT -> LLM -> TTS orchestrator
  voice/metrics.ts         # Per-turn TTFA latency profiler
\`\`\`

## Verification Checklist
1. End-to-end voice turn completes with P50 TTFA < 500ms on local/cloud test.
2. Speaking while the agent talks stops audio playback within <150ms.
3. Interruption accurately updates conversation history to only what the user actually heard.
`,
  },
  {
    id: 'bt-eval-harness',
    title: 'LLM Eval, Tracing & Prompt Regression Harness',
    subtitle: 'Instrument every LLM call with OpenTelemetry traces, dataset-driven graders, and CI gates that catch silent quality regressions.',
    difficulty: 'Starter',
    estimatedHours: '5–7 hrs',
    category: 'Agent Infra & Memory',
    stackTags: ['OpenTelemetry', 'LLM-as-Judge', 'JSONL Datasets', 'GitHub Actions'],
    architectureSummary:
      'Treat prompts and agent graphs like production code: emit structured spans (tokens, cost, latency, tool calls) for every run, score outputs with deterministic assertions + calibrated rubric judges, and block PRs when pass rates drop.',
    milestones: [
      {
        id: 'bt-eval-harness:m1',
        title: 'Wrap Model Calls with Structured Trace Spans',
        detail: 'Capture prompt version, model ID, input/output tokens, latency, and USD cost per request into JSONL/SQLite.',
        deliverable: 'tracer.ts with zero-overhead wrapper',
      },
      {
        id: 'bt-eval-harness:m2',
        title: 'Curate 30-Case Stratified Eval Dataset',
        detail: 'Include happy paths, edge cases, adversarial prompt injections, and multi-turn tool failures.',
        deliverable: 'datasets/core-eval.jsonl',
      },
      {
        id: 'bt-eval-harness:m3',
        title: 'Combine Code Graders + Calibrated LLM Judge',
        detail: 'Run fast deterministic checks (JSON schema, regex, latency) first, followed by a pairwise/rubric judge for open-ended quality.',
        deliverable: 'graders/suite.ts outputting per-dimension scores',
      },
      {
        id: 'bt-eval-harness:m4',
        title: 'Add Diff-Aware CLI & CI Regression Gate',
        detail: 'Compare candidate prompt/model against baseline and exit non-zero if accuracy drops >2% or cost spikes >20%.',
        deliverable: 'npm run eval:ci + Markdown diff summary',
      },
    ],
    relatedStartupIds: ['st-langfuse', 'st-openhands', 'st-mastra'],
    relatedHandles: ['@percyliang', '@natolambert', '@_jasonwei', '@ch402'],
    starterSpecMarkdown: `# GEMINI.md / CLAUDE.md — LLM Eval, Tracing & Regression Harness

## Project Goal
Create a lightweight, CI-ready evaluation and tracing harness that captures structured LLM telemetry, scores prompt/model variants against a versioned JSONL dataset, and prevents quality regressions.

## Architecture Constraints
- **Tracing:** Every model/tool call writes an immutable span record: \`traceId\`, \`promptVersion\`, \`model\`, \`latencyMs\`, \`inputTokens\`, \`outputTokens\`, \`costUsd\`, \`status\`.
- **Grader Pyramid:**
  1. Deterministic code graders (valid JSON, required fields, forbidden strings, tool-call match).
  2. Rubric LLM judge returning strict \`{ score: 1..5, reasoning: string }\` with fixed temperature \`0\`.
- **Reproducibility:** Pin dataset hash and baseline run ID so diffs compare apples-to-apples.
- **CI Gate:** Fail the command if pass rate drops by >2% or P95 latency exceeds configured SLA.

## Directory Layout
\`\`\`text
src/
  trace/tracer.ts          # Span logger + cost calculator
  eval/runner.ts           # Concurrent dataset runner with retry
  eval/graders.ts          # Deterministic + LLM rubric graders
  eval/compare.ts          # Baseline vs candidate diff reporter
datasets/
  core-eval.jsonl          # Versioned test cases
\`\`\`

## Verification Checklist
1. \`npm run eval\` executes all 30 cases concurrently and prints a pass/cost/latency table.
2. Intentionally degrading a system prompt triggers a non-zero exit code in \`eval:ci\`.
3. Every failed test case links directly to its full input/output trace.
`,
  },
  {
    id: 'bt-coding-sandbox',
    title: 'Sandboxed SWE Coding Agent',
    subtitle: 'Run an autonomous code-editing agent inside isolated microVM/Docker containers with git diff verification and test-driven loops.',
    difficulty: 'Frontier',
    estimatedHours: '10–14 hrs',
    category: 'Coding & SWE Agents',
    stackTags: ['Docker / E2B', 'Tree-sitter', 'Git Diff', 'SWE-bench Loop'],
    architectureSummary:
      'Give an LLM a safe, ephemeral workspace where it can search code via AST/ripgrep, apply targeted search-and-replace edits, run the project test suite, inspect compiler failures, and iterate until all tests pass.',
    milestones: [
      {
        id: 'bt-coding-sandbox:m1',
        title: 'Provision Ephemeral Sandbox Runner',
        detail: 'Spin up an isolated Docker or E2B container mounting a git repo snapshot with network disabled and CPU/time caps.',
        deliverable: 'sandbox.ts with exec(), readFile(), writeFile()',
      },
      {
        id: 'bt-coding-sandbox:m2',
        title: 'Build Repo-Map & Targeted Patch Tools',
        detail: 'Provide symbol search + strict search/replace patching instead of full-file rewrites to minimize diff noise.',
        deliverable: 'code-tools.ts with fuzzy-free patch verification',
      },
      {
        id: 'bt-coding-sandbox:m3',
        title: 'Implement Test-Driven Fix Loop',
        detail: 'Require the agent to write/run a failing reproduction test first, apply the fix, and iterate until green.',
        deliverable: 'swe-loop.ts outputting clean git patch',
      },
      {
        id: 'bt-coding-sandbox:m4',
        title: 'Benchmark on 5 Real Bug-Fix Tasks',
        detail: 'Evaluate resolve rate, step count, and token cost across 5 isolated git issue fixtures.',
        deliverable: 'swe-results.md with patch diffs & pass rates',
      },
    ],
    relatedStartupIds: ['st-e2b', 'st-openhands', 'st-cline', 'st-bolt-new'],
    relatedHandles: ['@karpathy', '@simonw', '@DarioAmodei', '@rauchg'],
    starterSpecMarkdown: `# GEMINI.md / CLAUDE.md — Sandboxed SWE Coding Agent

## Project Goal
Build an autonomous software engineering agent that resolves repository issues inside an isolated sandbox container using targeted code edits and test-driven verification.

## Architecture Constraints
- **Isolation:** All shell commands execute strictly inside an ephemeral Docker/E2B container with \`--network=none\`, memory limit, and per-command timeout (30s).
- **Editing Primitive:** Use exact \`search_replace\` patches or unified diffs — never overwrite entire files blindly.
- **TDD Protocol:** Enforce workflow order: \`Locate -> Reproduce (failing test) -> Patch -> Verify (full test suite) -> Emit git diff\`.
- **Context Hygiene:** Truncate noisy stdout/stderr to the last 120 lines and provide a compact repo file tree.

## Directory Layout
\`\`\`text
src/
  sandbox/container.ts     # Ephemeral container lifecycle & command exec
  tools/repoTools.ts       # ripgrep search, file slice read, patch apply
  agent/sweLoop.ts         # Plan-Edit-Test state machine
  bench/runFixtures.ts     # Local SWE-style benchmark runner
\`\`\`

## Verification Checklist
1. Container cannot access host filesystem or external internet during execution.
2. Agent produces a clean \`git diff\` that passes the repository's unit tests.
3. Loop terminates cleanly on max-step budget without leaking orphan containers.
`,
  },
  {
    id: 'bt-local-inference',
    title: 'Local-First Quantized Inference & Speculative Router',
    subtitle: 'Serve quantized open-weights models locally with KV-cache prefix reuse and smart fallback routing to frontier APIs.',
    difficulty: 'Intermediate',
    estimatedHours: '8–10 hrs',
    category: 'Inference & Systems',
    stackTags: ['GGUF / llama.cpp', 'vLLM / Ollama', 'KV Cache', 'Confidence Router'],
    architectureSummary:
      'Cut inference bills by 80% without sacrificing quality: serve a quantized 7B–14B local model for fast drafting and routine queries, reuse system-prompt KV caches, and escalate only high-complexity or low-confidence prompts to frontier cloud models.',
    milestones: [
      {
        id: 'bt-local-inference:m1',
        title: 'Benchmark Quantized Local Serving (Q4 vs Q8)',
        detail: 'Run a local OpenAI-compatible server and measure tokens/sec, VRAM footprint, and perplexity/task quality.',
        deliverable: 'bench/quant-matrix.md',
      },
      {
        id: 'bt-local-inference:m2',
        title: 'Build Unified Local + Cloud Gateway',
        detail: 'Expose one OpenAI-compatible proxy that normalizes streaming SSE responses across local and cloud providers.',
        deliverable: 'gateway/proxy.ts',
      },
      {
        id: 'bt-local-inference:m3',
        title: 'Implement Complexity & Confidence Router',
        detail: 'Route simple classification/extraction locally and escalate multi-step reasoning or low-logprob outputs to frontier APIs.',
        deliverable: 'gateway/router.ts with fallback telemetry',
      },
      {
        id: 'bt-local-inference:m4',
        title: 'Cost vs. Quality Pareto Report',
        detail: 'Replay 50 production-like prompts through local-only, cloud-only, and hybrid-routed modes.',
        deliverable: 'bench/pareto-report.json',
      },
    ],
    relatedStartupIds: ['st-continue', 'st-cartesia'],
    relatedHandles: ['@Tim_Dettmers', '@tri_dao', '@karpathy', '@arthurmensch', '@ClementDelangue'],
    starterSpecMarkdown: `# GEMINI.md / CLAUDE.md — Local-First Quantized Inference & Router

## Project Goal
Build a hybrid inference gateway that serves quantized open-weight models locally for low-latency/zero-marginal-cost tasks and dynamically escalates hard prompts to frontier APIs.

## Architecture Constraints
- **Compatibility:** Expose an OpenAI-compatible \`/v1/chat/completions\` endpoint supporting streaming SSE.
- **Local Runtime:** Target \`llama.cpp\` / \`vLLM\` / \`Ollama\` with explicit context window and KV-cache prefix caching enabled.
- **Routing Policy:** Score incoming requests by prompt complexity + tool-use requirements; support automatic fallback if local output fails JSON schema validation.
- **Observability:** Track \`localHitRate\`, \`tokensPerSec\`, \`ttftMs\`, and estimated \`costSavedUsd\`.

## Directory Layout
\`\`\`text
src/
  gateway/server.ts        # OpenAI-compatible HTTP/SSE proxy
  gateway/router.ts        # Rule + confidence escalation router
  gateway/providers.ts     # Local & cloud upstream adapters
  bench/pareto.ts          # Cost vs accuracy replay script
\`\`\`

## Verification Checklist
1. Gateway streams tokens seamlessly from both local and cloud backends.
2. Invalid JSON from local model automatically retries on cloud fallback without surfacing an error.
3. Replay benchmark documents exact cost reduction and quality parity.
`,
  },
  {
    id: 'bt-multi-agent-orchestrator',
    title: 'Stateful Multi-Agent Workflow Graph',
    subtitle: 'Orchestrate specialist agents (Researcher, Builder, Verifier) with checkpointed state, parallel fan-out, and deterministic resume.',
    difficulty: 'Intermediate',
    estimatedHours: '8–10 hrs',
    category: 'Agent Infra & Memory',
    stackTags: ['State Machine', 'SQLite Checkpoints', 'Parallel Fan-Out', 'Typed Handoffs'],
    architectureSummary:
      'Avoid brittle free-form agent chat loops by modeling workflows as explicit directed graphs with typed state transitions, SQLite checkpoint persistence after every node, parallel worker fan-out, and a dedicated verifier gate.',
    milestones: [
      {
        id: 'bt-multi-agent-orchestrator:m1',
        title: 'Design Typed Graph Engine & Checkpoint Store',
        detail: 'Implement a lightweight DAG/state-machine runner that persists state snapshots to SQLite after every node.',
        deliverable: 'engine/graph.ts + checkpoint-store.ts',
      },
      {
        id: 'bt-multi-agent-orchestrator:m2',
        title: 'Create Specialist Nodes (Planner, Worker, Verifier)',
        detail: 'Give each agent a narrow system prompt, scoped toolset, and strict JSON handoff contract.',
        deliverable: 'agents/specialists.ts',
      },
      {
        id: 'bt-multi-agent-orchestrator:m3',
        title: 'Add Parallel Fan-Out & Bounded Retry Loop',
        detail: 'Execute independent subtasks concurrently via Promise.allSettled and route failed verifier checks back with feedback (max 2 retries).',
        deliverable: 'engine/fanout.ts',
      },
      {
        id: 'bt-multi-agent-orchestrator:m4',
        title: 'Verify Crash-Resume & Replay Determinism',
        detail: 'Simulate a mid-workflow crash after node 2 and prove the runner resumes cleanly from checkpoint without re-running completed nodes.',
        deliverable: 'tests/crash-resume.test.ts',
      },
    ],
    relatedStartupIds: ['st-mastra', 'st-letta', 'st-langfuse'],
    relatedHandles: ['@hwchase17', '@AndrewYNg', '@lilianweng', '@NoamShazeer'],
    starterSpecMarkdown: `# GEMINI.md / CLAUDE.md — Stateful Multi-Agent Workflow Graph

## Project Goal
Build a durable, checkpointed multi-agent orchestration engine with explicit typed state handoffs, parallel worker fan-out, and crash-safe resume.

## Architecture Constraints
- **Explicit Graph:** Define nodes and conditional edges in TypeScript — avoid unbounded agent-to-agent chatter.
- **Durability:** Persist \`(runId, nodeId, stateJson, timestamp)\` to SQLite after each completed node so runs can pause or crash and resume idempotently.
- **Scoped Specialists:** Each specialist receives only the slice of state it needs and must return a Zod-validated handoff payload.
- **Verification Loop:** Verifier node emits \`{ approved: boolean, feedback?: string }\`; cap revision cycles at 2 to guarantee termination.

## Directory Layout
\`\`\`text
src/
  engine/graph.ts          # State machine + conditional routing
  engine/checkpoints.ts    # SQLite snapshot persistence & resume
  agents/planner.ts        # Task decomposition specialist
  agents/verifier.ts       # Independent QA & rubric gate
\`\`\`

## Verification Checklist
1. Parallel fan-out executes 3 independent worker tasks concurrently and merges results deterministically.
2. Killing the process mid-run and restarting with \`--resume <runId>\` skips already-completed nodes.
3. Verifier rejection loops back with actionable feedback and halts cleanly after max retries.
`,
  },
];
