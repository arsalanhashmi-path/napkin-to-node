# YellowPad Architecture Plan

## 1) Objectives

YellowPad must deliver a fast and verifiable path from hand-drawn logic to onchain-capable agent execution.

Primary success targets:

- Time-to-first-output (photo upload to generated code) under 30 seconds for simple flows
- Time-to-first-output (text prompt to generated code) under 15 seconds for simple flows
- Deterministic, structured output that can be simulated safely
- At least one reproducible onchain proof action on BSC/opBNB
- Reproducible build and clear demo path for judges

---

## 2) System Context

### Actors

- **Builder/User**: uploads flowchart image or writes plain-language prompt, reviews outputs, runs simulation/live execution
- **YellowPad Frontend**: upload, preview, code/mermaid display, execution controls
- **YellowPad Backend API**: image analysis orchestration, normalization, code generation, simulation and gas estimation
- **OpenAI Vision**: extracts flow graph from image
- **BNB Chain RPC (BSC/opBNB)**: gas estimation and live transaction execution
- **Wallet Provider (RainbowKit/Wagmi)**: user signature + transaction broadcast
- **Telegram Bot API**: messaging channel for image upload and command-driven compile flow

### Boundaries

- Private keys are never handled server-side.
- AI-generated logic is always passed through deterministic normalization and safety enforcement.

---

## 3) Logical Architecture

## Channel Adapters

- **Web App Channel**
  - Vite + React SPA flow

- **Telegram Channel (MVP+)**
  - Webhook receiver for bot updates
  - Media fetch adapter (Telegram File API)
  - Command handler (`/start`, `/scan`, `/simulate`, `/launch`)
  - Reuses same normalize + codegen pipeline as web

## Frontend (Vite + React)

- **Upload Layer**
  - Camera/upload input
  - Preview + validation (size/type)

- **Prompt Composer**
  - Structured text box for natural-language strategy input
  - Optional helper chips for trigger/action templates

- **Compilation Workspace**
  - Side-by-side: image, Mermaid graph, generated TypeScript
  - Scan CTA is primary action (largest button)

- **Execution Console**
  - Simulation logs (no funds)
  - Live mode transaction launcher

- **Trust + Cost Signals**
  - Powered by OpenClaw badge
  - Secured by BNB Chain badge
  - Gas comparison widget

## Backend (Flask Blueprints / Route Handlers)

- `POST /api/analyze`
  - Accept image
  - Call OpenAI Vision with fixed system prompt
  - Parse/validate structured JSON output
  - Apply Fusion auto-correct + safety check injection
  - Return `{ logic, mermaid, code, warnings }`

- `POST /api/prompt`
  - Accept plain-language strategy text
  - Call LLM extraction prompt for typed trigger/action/condition graph
  - Parse/validate against canonical schema
  - Apply Fusion auto-correct + safety check injection
  - Return `{ logic, mermaid, code, warnings }`

- `POST /api/simulate`
  - Accept normalized logic/code
  - Return deterministic simulated execution logs

- `POST /api/gas`
  - Estimate action cost by chain
  - Return simplified UX message for comparison

- `POST /api/export` (optional in MVP)
  - Export generated code bundle for AGNT Hub handoff

- `POST /api/webhooks/telegram`
  - Verify webhook secret
  - Parse inbound commands/messages
  - Download image attachment from Telegram
  - Call shared analyze pipeline
  - Reply with generated artifacts and action links

Implementation note:
- Flask app registers blueprints for `analyze`, `prompt`, `simulate`, `gas`, and `webhooks.telegram`.
- CORS is enabled only for trusted frontend origins.

## Shared Library Layer

- `lib/prompts.ts`: canonical system prompt
- `lib/parser.ts`: parse model output to typed internal graph
- `lib/prompt-parser.ts`: parse prompt extraction output to typed internal graph
- `lib/validators.ts`: shape/node/edge schema validation
- `lib/fusion-autocorrect.ts`: legacy term normalization
- `lib/codegen.ts`: OpenClaw TypeScript template generation
- `lib/safety.ts`: inject amount threshold guard
- `lib/channels/telegram.ts`: telegram message parsing, reply formatting, and command routing

---

## 4) Data Model (Canonical)

```ts
type NodeType = "trigger" | "action";

type TriggerKind = "twitter" | "price" | "time";
type ActionKind = "swap" | "transfer" | "alert";

interface LogicNode {
  id: string;
  type: NodeType;
  kind: TriggerKind | ActionKind;
  label: string;
  params?: Record<string, string | number | boolean>;
}

interface LogicEdge {
  from: string;
  to: string;
  condition?: string;
}

interface LogicGraph {
  nodes: LogicNode[];
  edges: LogicEdge[];
  metadata: {
    source: "image";
    correctedTerms: string[];
    safetyGuardInjected: boolean;
  };
}
```

Key rule: model output is never used directly for execution; only normalized `LogicGraph` is used.

---

## 5) Sequence Flows

## A) Analyze Flow

1. User uploads image.
2. Frontend sends multipart request to `/api/analyze`.
3. Backend calls OpenAI Vision with system prompt.
4. Backend validates and normalizes JSON.
5. Fusion auto-correct runs on labels/comments.
6. Code generator creates `agent.ts` with safety guard.
7. Mermaid string generated from canonical graph.
8. Frontend renders side-by-side outputs.

## B) Simulation Flow

1. User clicks Run Simulation.
2. Frontend sends normalized graph to `/api/simulate`.
3. Backend returns deterministic mock logs (trigger, condition eval, action execution).
4. Console displays logs progressively.

## C) Live Execution Flow

1. User clicks Launch.
2. Frontend performs preflight checks (network, amount threshold).
3. If amount > 0.1 BNB, explicit signature confirmation path required.
4. Wallet signs and sends transaction.
5. UI displays tx hash + explorer link.

## D) Prompt-to-Node Flow

1. User enters strategy text in Prompt Composer.
2. Frontend sends request to `/api/prompt`.
3. Server runs extraction prompt and receives structured candidate graph.
4. Server validates schema and enforces allowed trigger/action kinds.
5. Fusion auto-correct and safety guard injection run.
6. Server generates Mermaid and OpenClaw TypeScript.
7. Frontend displays results and enables simulate/launch.

## E) Telegram Chat Flow

1. User sends `/scan` and uploads an image in Telegram.
2. Telegram sends update to `/api/webhooks/telegram`.
3. Server validates secret and resolves user session context.
4. Server fetches file bytes via Telegram File API.
5. Shared analyze pipeline returns normalized graph, Mermaid, and code.
6. Bot responds with summary + generated output snippet/file.
7. User sends `/simulate` to receive deterministic execution log output.
8. User sends `/launch` and receives deep link to web execution page for wallet signature.

---

## 6) Security, Safety, and Guardrails

- Mandatory spend guard in generated code for high-value operations.
- Strict parser/validator to reject malformed or ambiguous model output.
- Prompt intent validation to block unsupported or unsafe action patterns.
- No arbitrary code execution from model text.
- Frontend warning banner if low confidence extraction or missing edges.
- Optional allowlist for action targets in MVP+.
- Webhook signature/secret validation for Telegram updates.
- Per-chat rate limiting to avoid abuse or API cost spikes.

---

## 7) Performance and Reliability

- Target p95 analyze latency: 30 seconds for simple diagrams.
- Image preprocessing (resize/compress) before model call.
- Retry policy for transient AI/API errors (bounded retries).
- Cache hash-based duplicate analysis results in session.

---

## 8) Observability and Developer Experience

- Structured logs per request with correlation IDs.
- Error taxonomy: validation, model, network, wallet, chain.
- Minimal analytics:
  - upload started
  - prompt compile started
  - analyze success/failure
  - prompt compile success/failure
  - simulation run
  - live transaction initiated/success
  - telegram scan request
  - telegram simulation request

- Include `AI_BUILD_LOG.md` documenting prompts → code diffs → tests.

---

## 9) Delivery Phases

## Phase 1: Eye (0-12h)

- Bootstrap Vite (React + TypeScript) + Tailwind frontend
- Bootstrap Flask backend with health check and CORS
- Build upload component + analyze API
- Return valid normalized JSON from image

Exit criteria:
- One sample napkin reliably parses into graph JSON

## Phase 2: Brain (12-24h)

- Implement code generator + Mermaid generator
- Add Fusion auto-correct and safety injection
- Side-by-side visual workspace
- Add Prompt-to-Node endpoint and Prompt Composer UI

Exit criteria:
- Upload image and receive valid TypeScript + Mermaid
- Enter text prompt and receive valid TypeScript + Mermaid

## Phase 3: Hands (24-36h)

- Integrate RainbowKit/Wagmi/Viem
- Simulation console + live transaction path
- Gas comparison widget

Exit criteria:
- Click run, simulate logs, wallet popup works

## Phase 4: Ship (36-48h)

- Export action for AGNT Hub
- Polish UX and trust signals
- Demo recording + submission packaging
- Add Telegram webhook deployment + bot command setup

Exit criteria:
- Full demo flow and reproducible setup published

## Phase 5: Messaging Channel (parallel or post-MVP)

- Configure Telegram Bot + webhook endpoint
- Implement command and media handlers
- Return code artifacts and launch deep links from chat

Exit criteria:
- User can complete Napkin → Code → Simulate from Telegram chat

---

## 10) Risks and Mitigations

- **Risk:** OCR misreads hand-drawn nodes
  - **Mitigation:** confidence scoring + editable node corrections

- **Risk:** Generated code unsafe or invalid
  - **Mitigation:** canonical schema + compile-time checks + guard injection

- **Risk:** Prompt ambiguity creates incorrect logic graph
  - **Mitigation:** confidence score + clarifying fallback (“confirm extracted steps”) before launch

- **Risk:** Wallet/network friction in demo
  - **Mitigation:** simulation-first fallback + one-click test account path

- **Risk:** Judging disqualification due to missing proof
  - **Mitigation:** include tx hash, public repo, live demo, and setup docs early

- **Risk:** Messaging API downtime/rate limits
  - **Mitigation:** graceful fallback to web UI and retry with backoff

---

## 11) Submission Artifact Plan

Required artifacts:

- Public repo with README and setup
- Live app URL
- At least one tx hash on BSC/opBNB
- 2-minute demo video
- AI build log with reproducibility notes

Recommended extras:

- Architecture diagram screenshot in README
- Example napkins and expected outputs
- Test script for parse + codegen determinism

---

## 12) Definition of Done (MVP)

YellowPad is MVP-complete when:

1. User can upload a napkin photo and receive normalized graph JSON.
2. User can submit a plain-language prompt and receive normalized graph JSON.
3. App renders Mermaid and generated OpenClaw TypeScript side-by-side.
4. Simulation mode produces believable deterministic logs.
5. Live mode can trigger one real BSC/opBNB transaction with wallet confirmation.
6. Generated code enforces safety threshold logic.
7. Submission package is reproducible and includes onchain proof.

Messaging extension is complete when:

8. User can send an image via Telegram and receive Mermaid + generated code.
9. Chat supports `/simulate` output and `/launch` web deep link.
