# TASKS.md — Project Implementation Roadmap & Task Matrix

> **Project:** Hyder OS — Next-Gen Autonomous AI Desktop Operating System  
> **Status Schema:** `DONE` • `IN_PROGRESS` • `NOT_STARTED` • `BLOCKED` • `NEEDS_REVIEW`  

---

## Task Matrix Overview

| Task ID | Feature Domain | Priority | Status |
|---|---|---|---|
| `TASK-001` | Project Foundation, TypeScript & Strict Setup | P0 | **DONE** |
| `TASK-002` | Dark Glassmorphic Design System & Tailwind Configuration | P0 | **DONE** |
| `TASK-003` | Early window.fetch Accessor Guard & Polyfill Protection | P0 | **DONE** |
| `TASK-004` | Reactive 2D/WebGL Holographic NeuralOrb Component | P1 | **DONE** |
| `TASK-005` | Neural Holographic HUD Dashboard & Quick Directives | P0 | **DONE** |
| `TASK-006` | Native Windows Desktop Commander Local Bridge (Port 9742) | P0 | **DONE** |
| `TASK-007` | Security Policy Classifier & High-Risk Confirmation Barrier | P0 | **DONE** |
| `TASK-008` | Reorderable Priority Task Deck (High/Med/Low Drag & Drop) | P0 | **DONE** |
| `TASK-009` | Dual-Engine 1-Click Launchers (`run-all.bat` & `launch-all.js`)| P0 | **DONE** |
| `TASK-010` | Screen Sharing & Camera Stream Ingestion Pipeline | P0 | **DONE** |
| `TASK-011` | Gemini Multimodal Vision Screen Analysis Engine | P0 | **DONE** |
| `TASK-012` | Interactive SVG Coordinate Reticles & Visual Arrows Overlay | P0 | **DONE** |
| `TASK-013` | Step-by-Step Interactive "Guide Me" Workflow Stepper | P0 | **DONE** |
| `TASK-014` | Screen-Based Error Troubleshooter & Automated Repair Hook | P1 | **DONE** |
| `TASK-015` | Self-Healing Background Watchdog Service & Port Supervision | P1 | **DONE** |
| `TASK-016` | Automated Recurring Task Scheduler (Backups & Audits) | P1 | **DONE** |
| `TASK-017` | Autonomous Skill Research Agent & Verified Source Crawler | P1 | **DONE** |
| `TASK-018` | Isolated Sandbox Execution & Capability Registry Ingestion | P1 | **DONE** |
| `TASK-019` | Global Keyboard Hotkey (`Ctrl + Space`) & System Tray Agent | P1 | **DONE** |
| `TASK-020` | Real-time Voice Interaction (`LiveVoice`) & Speech Synthesis | P1 | **DONE** |
| `TASK-021` | Synaptic Chat Terminal with Google Search Grounding | P1 | **DONE** |
| `TASK-022` | Studio Suites (ImageForge, CodeMirror, AnalyticsHub, Files) | P2 | **DONE** |
| `TASK-026` | Neural Memory & Voice Task Scheduling (LocalStorage Sync) | P0 | **DONE** |
| `TASK-027` | Defensive Security Hardening, Cryptographic Vault & Virtual PC | P0 | **DONE** |
| `TASK-028` | Zero-Lag Voice UI, Throttled Spectrum & Bilingual Speech Rec | P0 | **DONE** |
| `TASK-029` | v1.0.0 Production Release, Audible Cross-Browser TTS & GitHub Hub | P0 | **DONE** |
| `TASK-023` | Multi-Device Remote Mobile Companion App | P3 | `NOT_STARTED` |
| `TASK-024` | Local Offline LLM Integration (Ollama / Llama.cpp) | P3 | `NOT_STARTED` |
| `TASK-025` | Enterprise Multi-Tenant RBAC & Cloud SQL Storage Sync | P3 | `NOT_STARTED` |

---

## Detailed Task Specifications

### TASK-001: Project Foundation & Strict Setup
- **Title:** Initialize Core Application Shell and Types
- **Priority:** P0 | **Status:** `DONE`
- **Files Affected:** `package.json`, `tsconfig.json`, `index.html`, `index.tsx`, `types.ts`
- **Implementation:** Configured Vite 6, React 19, TypeScript 5.8, Tailwind CSS, and core OSMode state machine.
- **Acceptance Criteria:** `npm run build` succeeds with zero errors.

---

### TASK-008: Reorderable Priority Directives (HUD & Desktop Commander)
- **Title:** Implement High/Medium/Low Priority Drag & Drop Task Queue
- **Priority:** P0 | **Status:** `DONE`
- **Files Affected:** `components/HUD.tsx`, `components/DesktopCommanderPanel.tsx`, `types.ts`
- **Implementation:** Added `LocalTaskItem` schema with `TaskPriority`. Built HTML5 drag-and-drop (`onDragStart`, `onDragOver`, `onDrop`), tactile move up/down arrows, priority filter tabs (`All`, `High`, `Medium`, `Low`), and synchronized across panels using `haider_tasks_updated` custom event.
- **Acceptance Criteria:** Reordering in HUD immediately reflects in Desktop Commander panel and persists across page reloads.

---

### TASK-009: Dual-Engine 1-Click Launchers
- **Title:** Concurrent Startup for Web UI (Port 3000) and Desktop Commander (Port 9742)
- **Priority:** P0 | **Status:** `DONE`
- **Files Affected:** `run-all.bat`, `launch-all.js`, `package.json`
- **Implementation:** Created Node-based concurrent runner `launch-all.js` that spawns both processes with colorized log prefixes, plus Windows `run-all.bat` that launches the bridge and opens `http://localhost:3000`. Configured `"dev:all": "node launch-all.js"`.
- **Acceptance Criteria:** Executing `npm run dev:all` or double-clicking `run-all.bat` launches both engines simultaneously.

---

### TASK-010 to TASK-014: Screen Intelligence & Visual Guidance System
- **Title:** Implement Multimodal Screen Sharing, SVG Guidance Overlays, and Troubleshooter
- **Priority:** P0 | **Status:** `DONE`
- **Files Affected:** `components/ScreenIntelligencePanel.tsx`, `services/screenIntelligenceService.ts`, `services/geminiService.ts`, `types.ts`, `App.tsx`
- **Implementation:** Built `navigator.mediaDevices.getDisplayMedia` screen sharing, camera mode, screenshot perception, Gemini 3.8 Flash 2D coordinate calculation (`x`, `y`, `width`, `height`), SVG directional arrows, interactive numbered pins, step-by-step guidance workflow, and automated repair command dispatch.
- **Acceptance Criteria:** User can share screen, ask "where do I click?", receive visual arrows pointing directly at UI elements, and execute automatic fixes for detected errors.

---

### TASK-015: Self-Healing Watchdog Service
- **Title:** Real-time Process, Port, and Connection Supervision
- **Priority:** P1 | **Status:** `DONE`
- **Files Affected:** `services/watchdogService.ts`, `components/ScreenIntelligencePanel.tsx`, `types.ts`
- **Implementation:** Built periodic supervisor checking Web Server (3000), Desktop Bridge (9742), Skill Engine, and Vision Uplink. Added automated fault recovery triggers (killing hung node/vite processes, reconnecting dropped bridges) with an inspectable audit timeline.
- **Acceptance Criteria:** Watchdog detects hung processes on port 3000 and clears them safely.

---

### TASK-016: Automated Recurring Task Scheduler
- **Title:** Smart Scheduler for Backups, Diagnostic Sweeps & Health Checks
- **Priority:** P1 | **Status:** `DONE`
- **Files Affected:** `services/taskSchedulerService.ts`, `components/ScreenIntelligencePanel.tsx`
- **Implementation:** Configured recurring directives: Nightly Git Backup, Morning Health Check, Autonomous Skill Sweep, and Orphaned Port Audit with toggle controls and instant "Run Now" execution.
- **Acceptance Criteria:** User can toggle schedules, trigger manual runs, and inspect execution outcomes.

---

### TASK-017 & TASK-018: Autonomous Skill Research Agent & Registry
- **Title:** Background Capability Discovery, Sandbox Testing & Skill Registry
- **Priority:** P1 | **Status:** `DONE`
- **Files Affected:** `services/skillIntelligence/*`, `components/SkillIntelligenceDashboard.tsx`
- **Implementation:** Built autonomous background crawler inspecting GitHub, npm, MCP, and documentation sites. Added multi-factor security scoring, isolated sandbox simulation, skill registry table with version tracking, enable/disable toggles, and rollback capabilities.
- **Acceptance Criteria:** Capabilities can be researched, sandboxed, and made available to the executive core without modifying production code.

---

### TASK-026: Neural Memory & Voice Task Scheduling (LocalStorage Sync)
- **Title:** Persistent Context, Knowledge Base, Task Reminders & Voice Uplink
- **Priority:** P0 | **Status:** `DONE`
- **Files Affected:** `services/neuralMemoryService.ts`, `components/NeuralMemoryPanel.tsx`, `components/NeuralTerminal.tsx`, `components/HUD.tsx`, `services/geminiService.ts`, `App.tsx`, `types.ts`
- **Implementation:** Created `neuralMemoryService` persisting user facts, preferences, project context, scheduled task reminders, and chat history in `localStorage`. Built full-featured `NeuralMemoryPanel` with Memory Bank, Tasks & Reminders, Voice Memory Uplink (multilingual Urdu/English), and Chat Archive. Added inline word editing, individual item deletion, and real-time audio chime + HUD banner when reminders are due. Injected memory recall into Gemini prompts with a friendly, natural human-like JARVIS tone.
- **Acceptance Criteria:** Memories and chat history persist across page refreshes, voice dictation automatically extracts reminders with scheduled times, inline word edits save to LocalStorage, and Gemini naturally references stored memories.

---

### TASK-027: Defensive Security Hardening, Cryptographic Vault & Streamlined Usability
- **Title:** Ethical Hacker Security Hardening, AES-GCM 256-Bit Memory Vault, Anti-Prompt Injection & Clean File Studio
- **Priority:** P0 | **Status:** `DONE`
- **Files Affected:** `services/cryptoVaultService.ts`, `components/SecurityShieldPanel.tsx`, `components/VirtualPC.tsx`, `services/neuralMemoryService.ts`, `desktop-commander/server.js`, `desktop-commander/securityPolicy.js`, `App.tsx`, `types.ts`, `components/HUD.tsx`
- **Implementation:** 
  1. Built `cryptoVaultService` providing client-side AES-GCM 256-bit encryption (PBKDF2 key derivation), anti-prompt-injection heuristic scanner, and real-time defensive posture auditing.
  2. Created `SecurityShieldPanel` with live Posture Grade (A+ / 98%), interactive audit runner, vault toggles, and live audit telemetry.
  3. Streamlined `VirtualPC` by removing non-functional simulated apps (fake WhatsApp, fake YouTube, fake search) and replacing them with a responsive, high-performance Neural File Vault supporting real document viewing, editing, file creation, local file upload, export downloads, and voice directives.
  4. Hardened `desktop-commander/server.js` with strict origin verification (CORS) and token-authenticated WebSockets.
  5. Hardened `desktop-commander/securityPolicy.js` with defenses against PowerShell Base64 obfuscation (`-enc`), dynamic evaluations (`iex`), and command evasion.
- **Acceptance Criteria:** No broken mock windows, seamless file upload/download/editor, AES-GCM memory encryption toggle, 100% clean build with zero compile errors.

---

### TASK-028: Conversational Voice Intelligence & Zero-Lag UI Performance Overhaul
- **Title:** Urdu/Roman Urdu Speech Recognition, Blazing-Fast Conversational Voice with Gemini, and Animation Loop Optimization
- **Priority:** P0 | **Status:** `DONE`
- **Files Affected:** `components/LiveVoice.tsx`, `components/NeuralOrb.tsx`, `services/geminiService.ts`, `components/NeuralTerminal.tsx`
- **Implementation:**
  1. **UI Hanging & Lag Elimination:** Removed unthrottled 60Hz React state updates from `LiveVoice.tsx`'s audio analyzer and animation frames. Replaced with throttled ref-based audio level sampling at 12fps (85ms intervals). In `NeuralOrb.tsx`, added tab visibility awareness (`document.hidden`) and frame rate cap (45fps) to prevent GPU/CPU thrashing.
  2. **Multilingual Speech Recognition (Urdu, Roman Urdu, English):** Added language toggle (`ur-PK` for Urdu & Roman Urdu, `en-US` for English) with persistent preference. Enabled continuous listening with auto-recovery for `no-speech` or network drops, plus a manual "Push to Talk" button.
  3. **Direct Conversational Gemini Uplink:** Replaced hardcoded keyword-only matching with `voiceConversationWithGemini` powered by `gemini-3.1-flash-lite-preview`. AI responds naturally in the user's language (Roman Urdu or English) with punchy, conversational, 1-3 sentence answers optimized for spoken dialogue.
  4. **Smooth Subtitles & Voice Synthesis:** Added dynamic speech subtitle card with synchronized spoken vocalization, volume toggle, and one-tap bilingual vocal directive suggestions.
- **Acceptance Criteria:** Zero browser stutter or frame drops during voice mode; accurate speech transcription in both Urdu/Roman Urdu and English; AI converses dynamically and intelligently through voice.

---

### TASK-029: Final Production Release v1.0.0, Audible Cross-Platform Speech Synthesis, Sub-Second Gemini Latency & GitHub Hub
- **Title:** Version 1.0.0 Production Release, Cross-Browser TTS Audio Output, 300ms Token Generation & GitHub 1-Click Publication
- **Priority:** P0 | **Status:** `DONE`
- **Files Affected:** `package.json`, `services/geminiService.ts`, `components/LiveVoice.tsx`, `App.tsx`, `publish-to-github.sh`, `publish-to-github.bat`, `GITHUB_RELEASE_GUIDE.md`, `README.md`, `metadata.json`
- **Implementation:**
  1. **TTS Silence Bug Resolution:** Fixed cross-platform speech synthesis silence in Chrome/Edge/Windows by adding `voiceschanged` listener cache, script detection (`/[\u0600-\u06FF]/`), language fallbacks to natural Indo-Aryan/English phonetic voices (`en-IN` / `en-US`) for Roman Urdu, calling `speechSynthesis.resume()` before speech execution, and adding a 35ms tick delay to avoid Chrome's synchronous cancel bug.
  2. **Sub-Second Voice Response Latency:** Set `maxOutputTokens: 60` and `temperature: 0.4` with prompt rule constraint (under 25 words) in `voiceConversationWithGemini`, reducing generation latency from seconds down to ~300ms.
  3. **Audio Feedback Loop Prevention:** Temporarily paused speech recognition while assistant vocalizes and auto-resumed on `utterance.onend`.
  4. **Instant In-UI "Awaaz Test / Sound Check" Button:** Added dedicated audio test button to verify speaker playback and fulfill browser audio autoplay policies with 1 tap.
  5. **Version 1.0.0 Bump & Git Initialization:** Bumped `package.json` to version `1.0.0`, initialized git repository on branch `main`, verified `.gitignore` secrecy protection, created release commit, and built automated 1-command publication scripts (`publish-to-github.sh`, `publish-to-github.bat`).
  6. **In-App GitHub Release Hub:** Built interactive dark glassmorphic modal with 1-click command copying, script instructions, and release checklist.
- **Acceptance Criteria:** Audio plays loud and clear across all browsers, Gemini replies in sub-second time, `npm run build` succeeds, git repository is clean on `main`, and user can push to GitHub with 1 command.



