# Arogya Sathi (आरोग्य साथी / આરોગ્ય સાથી)
### Complete Project Documentation, Architecture & College Viva Master Guide

> **Tagline:** Simple Health Information. For Everyone.  
> **Locality:** Mira-Bhayandar Municipal Corporation (MBMC), Thane District, Maharashtra  
> **Stack:** React 19, TypeScript, Tailwind CSS v4, Vite, Node.js, Express 5, SQLite3, JWT, BCrypt, HTML5-QRCode, Web Speech API

---

## 📚 Master Viva Documentation Library

This documentation suite has been prepared by auditing the actual source files, database schema, and configuration of Arogya Sathi. Every file is organized in the `docs/viva/` folder:

| Module | Document Title | Description | Link |
| :---: | :--- | :--- | :---: |
| **01** | **Project Overview & Foundations** | Real-world problem statement, objectives, scope, target users, and ready-to-speak viva introduction scripts (30s, 1m, 3m). | [Read 01](docs/viva/01-project-overview.md) |
| **02** | **Features & User Workflows** | Master feature inventory (26 features) with step-by-step usage, affected files, APIs, and verification status. | [Read 02](docs/viva/02-features-and-workflows.md) |
| **03** | **Technology Stack** | Exact packages & versions, technology rationale, and foundational differences (frontend, backend, DB, API, framework, library). | [Read 03](docs/viva/03-technology-stack.md) |
| **04** | **Folder Structure & File Reference** | Directory map, file-by-file reference table (30+ files), and startup execution flow from CLI to first render. | [Read 04](docs/viva/04-folder-structure.md) |
| **05** | **System Architecture & Mermaid Diagrams** | 9 comprehensive Mermaid diagrams: System architecture, request pipeline, auth flow, RBAC matrix, verification gates, waitlist engine, and QR ecosystem. | [Read 05](docs/viva/05-system-architecture.md) |
| **06** | **Frontend Code Explanation** | React 19 hooks, 5 Context Providers (`Auth`, `Language`, `SeniorMode`, `TTS`, `App`), components, modals, and client-side logic. | [Read 06](docs/viva/06-frontend-explanation.md) |
| **07** | **Backend & Complete API Reference** | Express 5 architecture, middleware order, complete 35+ API endpoint reference table, request/response examples, and booking workflow trace. | [Read 07](docs/viva/07-backend-and-api-reference.md) |
| **08** | **Database & SQL Deep Dive** | SQLite vs Supabase truth, ER diagram, 11-table dictionary, line-by-line SQL query breakdowns, and DB viva questions. | [Read 08](docs/viva/08-database-and-sql.md) |
| **09** | **Authentication & Security Review** | AuthN vs AuthZ, BCrypt hashing, JWT lifecycle, RBAC enforcement, cybersecurity vulnerability assessment, and fixes. | [Read 09](docs/viva/09-authentication-and-security.md) |
| **10** | **Integrations & Safe Environment** | External services audit (Supabase, Google OAuth, Unsplash, Web Speech), and safe `.env` reference (no secrets exposed). | [Read 10](docs/viva/10-integrations-and-environment.md) |
| **11** | **QR, Multilingual & Accessibility** | Touchless QR pass generation vs scanning, 4-language localization (EN, MR, HI, GU), Senior Mode, and offline browser TTS engine. | [Read 11](docs/viva/11-qr-language-and-tts.md) |
| **12** | **Testing, QA & Debugging** | Practical test case matrix (20 test cases), Oxlint linter audit results (0 errors), build diagnostics, and common debugging steps. | [Read 12](docs/viva/12-testing-and-debugging.md) |
| **13** | **Setup & Viva Demonstration Script** | Installation commands, pre-seeded test accounts, and an 11-step rehearsed demonstration script for the examiner. | [Read 13](docs/viva/13-setup-and-demo-guide.md) |
| **14** | **100 Viva Questions & Answers Bank** | 100 categorized questions (Basic, Tech Stack, React, Node, Database, Auth, Security, Follow-ups) with concise spoken answers. | [Read 14](docs/viva/14-viva-question-bank.md) |
| **15** | **Important Code Snippets & Viva Defense** | 18 critical code excerpts with line-by-line analysis and likely examiner questions and model defenses. | [Read 15](docs/viva/15-important-code-snippets.md) |
| **16** | **Project Limitations & Future Scope** | Honest assessment of current limitations and a 4-phase engineering roadmap (Twilio SMS, EHR lab records, PWA, Cloud DB). | [Read 16](docs/viva/16-limitations-and-future-scope.md) |
| **17** | **Last-Minute Viva Revision Sheet** | Quick one-page summary, tech stack table, top 30 rapid-fire questions, and core workflows for the night before viva. | [Read 17](docs/viva/17-last-minute-revision.md) |
| **18** | **Feature Verification Checklist** | Complete verification audit checking code evidence and classifying status for every claimed feature. | [Read 18](docs/viva/18-feature-verification-checklist.md) |

---

## 🚀 Quick Start Commands

```bash
# 1. Copy backend/.env.example to backend/.env and set a random JWT_SECRET.

# 2. Start Backend Server (Terminal 1)
cd backend
npm install
npm run dev
# -> Express running on http://localhost:5000

# 3. Start Frontend Dev Server (Terminal 2)
cd frontend
npm install
npm run dev
# -> Vite running on http://localhost:5173
```

---

## 🔐 Local Administrator Setup

The backend no longer creates accounts with published default passwords. To seed a local administrator, set `ADMIN_EMAIL` and a unique `ADMIN_PASSWORD` in the private `backend/.env` file. Optional demonstration accounts require `SEED_DEMO_DATA=true` and private `DEMO_*_PASSWORD` values, and are never created in production.
