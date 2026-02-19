<div align="center">

# YellowPad

### _From Sketch to Onchain Agent in 30 Seconds._

[![Vite](https://img.shields.io/badge/Vite-Frontend-646CFF?style=for-the-badge&logo=vite)](https://vitejs.dev/)
[![Flask](https://img.shields.io/badge/Flask-Backend-000000?style=for-the-badge&logo=flask)](https://flask.palletsprojects.com/)
[![OpenAI Vision](https://img.shields.io/badge/OpenAI-Vision-412991?style=for-the-badge&logo=openai)](https://platform.openai.com/)
[![BNB Chain](https://img.shields.io/badge/BNB-Chain-F3BA2F?style=for-the-badge&logo=binance)](https://www.bnbchain.org/)
[![OpenClaw](https://img.shields.io/badge/OpenClaw-Agent%20SDK-0EA5E9?style=for-the-badge)](https://github.com/bnb-chain)
[![Telegram Bot API](https://img.shields.io/badge/Telegram-Bot%20API-26A5E4?style=for-the-badge&logo=telegram)](https://core.telegram.org/bots/api)

**Built for Good Vibes Only: OpenClaw Edition (BNB Chain)**

</div>

## Executive Summary

YellowPad is an AI visual compiler that converts a hand-drawn flowchart or plain-language prompt into a typed OpenClaw agent script, Mermaid graph, and runnable execution plan.

It is designed for builders, founders, and vibe coders who want to ship agent logic fast without wrestling with low-level setup.

> **Draw it. Prompt it. Simulate it. Launch it.**

---

## The Problem

Building autonomous onchain agents is still too hard for most people:

- Complex SDK and RPC setup before first result
- Fragmented workflow between idea, logic, and execution
- High risk from malformed logic and unsafe spending paths
- Weak reproducibility for hackathon judging and verification

---

## The Solution

YellowPad compresses the path from concept to onchain action into one workflow:

1. **Input** via sketch photo, prompt text, or Telegram chat
2. **Compile** into canonical logic graph + Mermaid + TypeScript agent
3. **Simulate** in a safe execution console
4. **Launch** through wallet confirmation on BSC/opBNB

---

## Core Features

### 1) Visual Compiler (Sketch-to-Node)

- Detects shapes and flow from uploaded napkin images
- Maps circles to triggers, squares to actions, arrows to conditions
- Produces strict JSON + Mermaid + OpenClaw TypeScript

### 2) Prompt-to-Node Compiler

- Converts plain language into a typed logic graph
- Normalizes trigger/action semantics for deterministic code generation
- Uses the same validation and safety layer as image input

### 3) BNB Optimizer

- Shows gas estimate comparison (BSC/opBNB vs alternatives)
- Applies Fusion auto-correct for legacy naming:
  - Beacon Chain / Binance Chain / BEP2 → BNB Smart Chain (BEP20)

### 4) Execution Console

- Simulation mode with deterministic logs (no funds)
- Live mode via RainbowKit/Wagmi/Viem
- Hard safety guard for high spend amounts

### 5) Messaging Channel (Telegram)

- Upload sketch in chat
- Receive Mermaid + generated code response
- Continue flow with `/simulate` and `/launch`

---

## System Flow

### A) Sketch-to-Code

1. User uploads image
2. `POST /api/analyze`
3. Vision extraction + schema validation
4. Fusion auto-correct + safety injection
5. Mermaid + `agent.ts` generated

### B) Prompt-to-Code

1. User writes strategy text
2. `POST /api/prompt`
3. Prompt parser builds canonical graph
4. Same normalize → codegen pipeline

### C) Telegram Flow

1. User sends `/scan` + image in Telegram
2. `POST /api/webhooks/telegram`
3. Backend fetches media and runs analyze pipeline
4. Bot replies with outputs + launch handoff link

---

## Tech Stack

| Layer | Technology | Why |
| :-- | :-- | :-- |
| Frontend | Vite + React + TypeScript + Tailwind + shadcn/ui | Fast SPA iteration and lightweight DX |
| Backend | Flask + Python | Clear API boundaries, webhook support, and simple deployment |
| AI Vision | OpenAI Vision | Diagram/OCR understanding |
| Agent Generation | OpenClaw SDK | Hackathon-aligned agent output |
| Web3 | RainbowKit + Wagmi + Viem | Reliable wallet and chain execution |
| Visualization | Mermaid.js | Human-readable digital twin |
| Messaging | Telegram Bot API | Popular low-friction chat entry point |

---

## Project Structure (Planned)

```text
.
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── camera-upload.tsx
│   │   │   ├── scan-button.tsx
│   │   │   ├── mermaid-preview.tsx
│   │   │   ├── code-panel.tsx
│   │   │   ├── execution-console.tsx
│   │   │   ├── gas-widget.tsx
│   │   │   └── trust-badges.tsx
│   │   ├── pages/
│   │   ├── lib/
│   │   └── main.tsx
│   └── vite.config.ts
├── backend/
│   ├── app.py
│   ├── routes/
│   │   ├── analyze.py
│   │   ├── prompt.py
│   │   ├── simulate.py
│   │   ├── gas.py
│   │   └── telegram_webhook.py
│   ├── services/
│   │   ├── prompts.py
│   │   ├── parser.py
│   │   ├── prompt_parser.py
│   │   ├── fusion_autocorrect.py
│   │   ├── codegen.py
│   │   ├── validators.py
│   │   ├── safety.py
│   │   └── channels/telegram.py
│   └── requirements.txt
├── docs/ARCHITECTURE_PLAN.md
└── README.md
```

---

## Environment Variables

```bash
OPENAI_API_KEY=
TELEGRAM_BOT_TOKEN=
TELEGRAM_WEBHOOK_SECRET=
VITE_API_BASE_URL=
VITE_WALLETCONNECT_PROJECT_ID=
VITE_BSC_RPC_URL=
VITE_OPBNB_RPC_URL=
```

---

## Local Setup

### 1) Backend (Flask)

```bash
cd backend
python -m venv .venv
.venv\Scripts\activate
pip install -r requirements.txt
python app.py
```

Backend runs on `http://localhost:5000`.

### 2) Frontend (Vite)

```bash
cd frontend
npm install
npm run dev
```

Frontend runs on `http://localhost:5173`.

### 3) Starter API Endpoints

- `GET /health`
- `POST /api/analyze`
- `POST /api/prompt`
- `POST /api/simulate`
- `POST /api/gas`
- `POST /api/webhooks/telegram`

Current scaffold behavior is intentionally stubbed for quick hacking; wire OpenAI Vision and OpenClaw generation in `backend/services` next.

### 4) Mock Testing Notes

- Use **Sketch-to-Node (Mock)** and **Prompt-to-Node** directly in the UI to test end-to-end logic.
- The UI includes an **API Key** field. In mock mode it is optional, but payload already forwards it to backend routes for easy transition to live model calls.
- Mock compiler returns deterministic trigger/action mapping from your input text so you can validate core UX before connecting real AI providers.

---

## Demo Script (2 Minutes)

1. Show a hand-drawn napkin flow
2. Click the large Scan button
3. Show generated Mermaid + TypeScript
4. Run simulation logs
5. Trigger launch and show wallet pop-up
6. Display tx hash proof on BSC/opBNB

---

## Roadmap

### Phase 1 — Eye

- Upload pipeline
- Analyze API
- Valid graph JSON output

### Phase 2 — Brain

- Codegen + Mermaid
- Prompt-to-Node endpoint
- Fusion auto-correct + safety injection

### Phase 3 — Hands

- Wallet integration
- Simulation + live execution
- Gas widget

### Phase 4 — Ship

- AGNT Hub export
- Submission packaging
- Telegram webhook rollout

---

## Submission Checklist

- Public repo + reproducible setup instructions
- Live demo link
- Onchain proof (tx hash or contract address)
- 2-minute demo video (Sketch/Prompt → Code → Transaction)
- Clear mention of OpenClaw, BNB Chain, and Fusion

---

## Current Status

**Status:** Planning + architecture complete, implementation in progress.

See [docs/ARCHITECTURE_PLAN.md](docs/ARCHITECTURE_PLAN.md) for the full technical plan.
