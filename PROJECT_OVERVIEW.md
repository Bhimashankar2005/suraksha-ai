# SURAKSHA AI – Comprehensive Project Architecture & Build Specification

[![Tests](https://img.shields.io/badge/Tests-152%2F152%20Passing%20(100%25)-brightgreen.svg)](backend/tests/)
[![Python](https://img.shields.io/badge/Python-3.13-blue.svg)](https://python.org)
[![FastAPI](https://img.shields.io/badge/Backend-FastAPI%20Async-teal.svg)](https://fastapi.tiangolo.com)
[![Next.js](https://img.shields.io/badge/Frontend-Next.js%2014%20App%20Router-black.svg)](https://nextjs.org)
[![License](https://img.shields.io/badge/License-MIT%20%2F%20Open%20Source-green.svg)](LICENSE)
[![Cost](https://img.shields.io/badge/Cloud%20Cost-%240%20(100%25%20Free%20%26%20Open%20Source)-orange.svg)](#1-executive-summary--mission)
[![Emergency Helpline](https://img.shields.io/badge/National%20Cyber%20Helpline-1930-red.svg)](https://cybercrime.gov.in)

> **Document Purpose**: This file provides an exhaustive, end-to-end technical breakdown of **SURAKSHA AI**, detailing its core mission, architectural design, database modeling, defensive security implementations, complete feature set, and a step-by-step engineering walkthrough of how the platform was constructed from scratch.

---

## Table of Contents
1. [Executive Summary & Mission](#1-executive-summary--mission)
2. [Strict $0 Budget / Local-First Philosophy](#2-strict-0-budget--local-first-philosophy)
3. [High-Level System Architecture](#3-high-level-system-architecture)
4. [Complete Technology Stack](#4-complete-technology-stack)
5. [Project Directory & File Structure](#5-project-directory--file-structure)
6. [Database Schema & Data Architecture (25 Tables)](#6-database-schema--data-architecture-25-tables)
7. [In-Depth Feature & Module Breakdown](#7-in-depth-feature--module-breakdown)
   - [7.1 AI Scam Message Detection](#71-ai-scam-message-detection)
   - [7.2 Intelligent Phishing URL Scanner](#72-intelligent-phishing-url-scanner)
   - [7.3 Screenshot & Fake Payment Receipt Scanner](#73-screenshot--fake-payment-receipt-scanner)
   - [7.4 Multilingual AI Cyber Assistant](#74-multilingual-ai-cyber-assistant)
   - [7.5 Voice & Call Scam Forensics Analyzer](#75-voice--call-scam-forensics-analyzer)
   - [7.6 Community Threat Intelligence Registry](#76-community-threat-intelligence-registry)
   - [7.7 Tamper-Evident Cybercrime Evidence Vault](#77-tamper-evident-cybercrime-evidence-vault)
   - [7.8 Senior Citizen Digital Safety Hub](#78-senior-citizen-digital-safety-hub)
   - [7.9 Women's Digital Safety & Anti-Harassment](#79-womens-digital-safety--anti-harassment)
   - [7.10 Personal Data & Sensitive PII Redactor](#710-personal-data--sensitive-pii-redactor)
   - [7.11 Deepfake & Media Authenticity Verifier](#711-deepfake--media-authenticity-verifier)
   - [7.12 Gamified Cyber Defense Academy](#712-gamified-cyber-defense-academy)
   - [7.13 Citizen Profile & Settings Suite](#713-citizen-profile--settings-suite)
   - [7.14 SOC Administrator Command & Security Center](#714-soc-administrator-command--security-center)
8. [Defensive Security Hardening & OWASP Compliance](#8-defensive-security-hardening--owasp-compliance)
9. [Step-by-Step Engineering Walkthrough (How It Was Built)](#9-step-by-step-engineering-walkthrough-how-it-was-built)
10. [Execution & Operational Guide](#10-execution--operational-guide)
11. [Statutory Disclaimers & Emergency Helpline Integrations](#11-statutory-disclaimers--emergency-helpline-integrations)

---

## 1. Executive Summary & Mission

The rapid democratization of digital payments (Unified Payments Interface - UPI), low-cost smartphone access, and widespread digital literacy across India have coincided with an exponential surge in sophisticated cybercrime:
- **Financial Extortion**: "Digital Arrest" scams impersonating CBI/ED/Cyber Cell officials over video and voice calls.
- **Urgent Utility Threats**: Electricity or water disconnection SMS threats containing fake APK downloads or malicious payment links.
- **Payment Gateway Fraud**: Fraudulent UPI QR codes, collect-request traps, and fabricated transaction screenshots with invalid 12-digit UTR numbers.
- **Targeted Cyber Harassment & Blackmail**: Morphing, non-consensual image manipulation, and persistent cyberstalking targeting women and minors.
- **Vulnerable Demographics**: Senior citizens targeted through pension verification, bank KYC freeze threats, and fake family emergency calls.

**SURAKSHA AI** was designed as a public-good, AI-enabled community defense platform. Its primary mission is to democratize digital safety tools so that any citizen—regardless of technical background, language, or age—can instantly analyze suspicious content, preserve court-admissible digital evidence, learn defensive cyber habits, and receive immediate statutory assistance.

---

## 2. Strict $0 Budget / Local-First Philosophy

A foundational design constraint of SURAKSHA AI is **100% Free & Open Source Software (FOSS)** with **zero recurring cloud bills**.

| Constraint | Strategy Used | Direct Benefit |
|---|---|---|
| **Zero Cloud Subscriptions** | Local-first architecture (standard Python 3.13 + Node.js 18+) | $0.00 Hosting / Cloud Bills |
| **Zero Paid AI / LLM APIs** | Hybrid Scikit-Learn TF-IDF + Naive Bayes pipelines, heuristic rules, and local Ollama hooks | $0.00 Token / Metered API Costs |
| **Zero Cloud Database Fees** | Dual-mode SQLite (WAL mode with foreign keys) and self-hosted PostgreSQL 15+ | Zero database hosting dependencies |
| **Zero Cloud Storage Bills** | Local filesystem evidence vault with SHA-256 cryptographic hashing | Zero AWS S3 or Google Cloud Storage costs |
| **Zero Paid Speech/TTS APIs** | Client-side HTML5 Web Speech API for voice dictation and synthesized speech | $0.00 Speech API overhead |
| **Zero Redis Cluster Overhead** | Thread-safe, in-memory sliding-window rate limiter | Zero key-value store server requirements |

---

## 3. High-Level System Architecture

SURAKSHA AI utilizes a modern, decoupled client-server architecture:

```mermaid
flowchart TD
    subgraph ClientLayer ["Client Presentation Layer (Next.js 14 App Router)"]
        UI_Home["Landing & Safety Hub (/)"]
        UI_Citizen["Citizen Tools (/scam-detection, /url-scanner, /screenshot-scanner, /voice-analysis)"]
        UI_Vulnerable["Specialized Hubs (/senior-protection, /women-safety)"]
        UI_Vault["Evidence Vault (/evidence-vault)"]
        UI_Academy["Cyber Academy (/cyber-awareness)"]
        UI_Admin["SOC Command Center (/admin/*)"]
    end

    subgraph DefenseLayer ["Edge & Defensive Hardening Layer"]
        RateLimiter["Sliding-Window Rate Limiter (Memory)"]
        SecurityHeaders["OWASP Security Headers (CSP, HSTS, X-Frame)"]
        Sanitizer["Path Traversal & XSS Input Sanitizer"]
    end

    subgraph BackendLayer ["FastAPI 0.111+ Async Application Server"]
        AuthModule["Argon2id Auth & Jose JWT RBAC Engine"]
        ScamEngine["Scikit-Learn TF-IDF + Heuristic Scanner"]
        URLEngine["SSRF Guard & Homoglyph URL Auditor"]
        VisionEngine["Pillow / OpenCV / OCR Text Engine"]
        VoiceEngine["Acoustic Artifact & Deepfake Forensics"]
        VaultEngine["SHA-256 Cryptographic Integrity Vault"]
        ChatEngine["Trilingual Rule-Based Dialogue Tree"]
        AdminEngine["SOC Threat Moderation & Audit System"]
    end

    subgraph StorageLayer ["Persistence & Storage Layer"]
        DB[(Dual-Engine DB: SQLite WAL / PostgreSQL 15+)]
        EvidenceStore[("Local Secure Vault: /storage/evidence/")]
    end

    UI_Home --> DefenseLayer
    UI_Citizen --> DefenseLayer
    UI_Vulnerable --> DefenseLayer
    UI_Vault --> DefenseLayer
    UI_Academy --> DefenseLayer
    UI_Admin --> DefenseLayer

    DefenseLayer --> BackendLayer

    BackendLayer --> DB
    VaultEngine --> EvidenceStore
```

---

## 4. Complete Technology Stack

### 4.1 Frontend Architecture
- **Framework**: [Next.js 14.2.35](https://nextjs.org/) utilizing React 18 and the modern App Router (`app/` directory).
- **Language**: TypeScript 5.5+ configured with strict type-checking.
- **Styling & UI**: [Tailwind CSS 3.4](https://tailwindcss.com/) with `@tailwindcss/typography`, custom dark-mode cybersecurity palette (`slate-950`, `emerald-500`, `crimson-600`, `amber-500`), and `clsx` / `tailwind-merge` utility helpers.
- **Icons**: [Lucide React](https://lucide.dev/) (modern, accessible SVG iconography).
- **Data Visualization**: [Recharts 2.12](https://recharts.org/) for real-time threat trend graphs, risk radar plots, and security analytics.
- **Audio & Accessibility**: HTML5 Web Speech API (`webkitSpeechRecognition` for microphone dictation; `speechSynthesis` for multilingual voice readouts).

### 4.2 Backend Architecture
- **Framework**: [FastAPI 0.111+](https://fastapi.tiangolo.com/) with asynchronous endpoint handlers (`async`/`await`).
- **Server**: [Uvicorn 0.30+](https://www.uvicorn.org/) running ASGI workers.
- **Data Validation**: [Pydantic v2](https://docs.pydantic.dev/) schemas with strict type validation, field length constraints, and custom validators.
- **ORM & Database**: [SQLAlchemy 2.0](https://www.sqlalchemy.org/) with declarative mapping, compound indexes, and foreign-key integrity constraints.

### 4.3 Machine Learning & Threat Detection
- **Text Classification**: [Scikit-Learn 1.5+](https://scikit-learn.org/) TF-IDF Vectorization coupled with Multinomial Naive Bayes, trained on public scam patterns, augmented by an extensive heuristic rule matrix.
- **Computer Vision & Image Forensics**: [Pillow (PIL)](https://python-pillow.org/) and OpenCV for image metadata inspection, Error Level Analysis (ELA), luminance variance, and compression artifact detection.
- **OCR Engine**: Tesseract OCR wrapper with a resilient fallback mechanism ensuring zero crashes on minimal environments.

### 4.4 Cryptography & Defensive Security
- **Password Security**: Argon2id (`argon2-cffi`) hashing algorithm with salt generation.
- **Token Signing**: Python-Jose generating cryptographically signed HMAC-SHA256 JWT access tokens.
- **Evidence Integrity**: SHA-256 cryptographic digest verification calculated upon file stream arrival.

---

## 5. Project Directory & File Structure

```
suraksha-ai/
├── backend/
│   ├── app/
│   │   ├── api/
│   │   │   ├── api_v1.py                     # Central router mounting all 15 endpoints
│   │   │   └── endpoints/
│   │   │       ├── admin_management.py        # SOC admin moderation, review, system health
│   │   │       ├── auth.py                    # Citizen & admin login, register, profile, password
│   │   │       ├── chat.py                    # Trilingual conversational safety assistant
│   │   │       ├── community_reports.py       # Crowdsourced scam submission & verification
│   │   │       ├── dashboard.py               # Aggregated safety metrics & threat alerts
│   │   │       ├── deepfake.py                # Deepfake media & voice forensics scanner
│   │   │       ├── demographics.py            # Senior citizen & women safety modules
│   │   │       ├── education.py               # Cyber awareness courses & quizzes
│   │   │       ├── evidence.py                # Cryptographic evidence vault & FIR generator
│   │   │       ├── health.py                  # API health check endpoint
│   │   │       ├── image_scanner.py           # Screenshot & fake payment receipt analyzer
│   │   │       ├── notifications.py           # In-app safety alert notifications
│   │   │       ├── privacy.py                 # Sensitive PII detector & redactor
│   │   │       ├── scam.py                    # AI SMS/message scam detection
│   │   │       └── url_scanner.py             # Phishing URL scanner with SSRF defense
│   │   ├── core/
│   │   │   ├── config.py                      # Application configuration & env settings
│   │   │   ├── database.py                    # SQLAlchemy engine & session factory
│   │   │   ├── rate_limiter.py                # Sliding-window in-memory rate limiting middleware
│   │   │   ├── sanitizer.py                   # Input sanitization & path traversal defense
│   │   │   ├── security.py                    # Argon2id hashing & JWT token generation
│   │   │   └── security_headers.py            # OWASP defensive headers middleware (CSP, HSTS)
│   │   ├── db/
│   │   │   ├── init_db.py                     # Database initialization & seed scripts
│   │   │   └── models/                        # 25 Normalized SQLAlchemy 2.0 ORM models
│   │   │       ├── audit.py                   # Audit logs
│   │   │       ├── education.py               # Courses, lessons, quizzes, attempts
│   │   │       ├── evidence.py                # Evidence files & incident dossiers
│   │   │       ├── feedback.py                # User feedback submissions
│   │   │       ├── ml_model.py                # Model registry & performance evals
│   │   │       ├── notification.py            # In-app notifications
│   │   │       ├── report.py                  # Community scam reports & admin reviews
│   │   │       ├── scan.py                    # Scan history (text, URL, image, deepfake)
│   │   │       ├── threat.py                  # Verified public threat intelligence
│   │   │       ├── trusted_contact.py         # Emergency trusted contacts
│   │   │       └── user.py                    # Users, roles, profiles, active sessions
│   │   ├── schemas/                           # Pydantic v2 validation models
│   │   └── services/                          # Business logic & AI/ML detection engines
│   │       ├── deepfake_service.py            # Synthetic media & audio forensics
│   │       ├── evidence_service.py            # Cryptographic vault & PDF FIR generator
│   │       ├── image_scanner_service.py       # OCR & receipt forgery analysis
│   │       ├── multilingual_chat_service.py   # Trilingual dialogue trees & guardrails
│   │       ├── privacy_service.py             # Regex & heuristic PII redactor
│   │       ├── scam_service.py                # TF-IDF + Naive Bayes + Heuristic rule matrix
│   │       └── url_scanner_service.py         # SSRF protection & homoglyph distance auditor
│   ├── run.py                                 # Production backend launcher script
│   └── tests/                                 # 152 Automated Pytest Unit & Integration Tests
│       ├── test_admin_and_community.py
│       ├── test_auth_and_rbac.py
│       ├── test_e2e_integration.py
│       ├── test_scam_detection.py
│       ├── test_security_hardening.py
│       └── ...
├── frontend/
│   ├── app/
│   │   ├── (admin)/                           # SOC Admin Command Center pages
│   │   │   ├── audit-logs/page.tsx
│   │   │   ├── dashboard/page.tsx
│   │   │   ├── intelligence/page.tsx
│   │   │   ├── login/page.tsx
│   │   │   ├── reports/page.tsx
│   │   │   ├── security/page.tsx
│   │   │   └── users/page.tsx
│   │   ├── (auth)/                            # Citizen Authentication pages
│   │   │   ├── login/page.tsx
│   │   │   └── register/page.tsx
│   │   ├── (user)/                            # Citizen Digital Safety suite
│   │   │   ├── assistant/page.tsx
│   │   │   ├── community-reports/page.tsx
│   │   │   ├── cyber-awareness/page.tsx
│   │   │   ├── dashboard/page.tsx
│   │   │   ├── deepfake-analysis/page.tsx
│   │   │   ├── evidence-vault/page.tsx
│   │   │   ├── notifications/page.tsx
│   │   │   ├── privacy-protection/page.tsx
│   │   │   ├── profile/page.tsx
│   │   │   ├── scam-detection/page.tsx
│   │   │   ├── screenshot-scanner/page.tsx
│   │   │   ├── senior-protection/page.tsx
│   │   │   ├── settings/page.tsx
│   │   │   ├── url-scanner/page.tsx
│   │   │   ├── voice-analysis/page.tsx
│   │   │   └── women-safety/page.tsx
│   │   ├── globals.css
│   │   ├── layout.tsx
│   │   └── page.tsx                           # Public landing page with live scam stats
│   ├── lib/
│   │   ├── api.ts                             # Complete typed frontend HTTP client
│   │   └── auth-context.tsx                   # Citizen & admin session state provider
│   ├── package.json
│   ├── tailwind.config.ts
│   └── tsconfig.json
├── storage/
│   ├── evidence/                              # Vault storage for encrypted evidence files
│   └── temp/                                  # Temporary upload scratch directory
├── ADMIN_GUIDE.md                             # SOC Operations & Incident Handling Manual
├── DATABASE_DESIGN.md                         # Detailed 25-table database specification
├── DEVELOPMENT_PROGRESS.md                    # Engineering milestone log (Phases 0–15)
├── PROJECT_OVERVIEW.md                        # Master Project Architecture (This file)
├── README.md                                  # Repository documentation & quickstart
└── USER_GUIDE.md                              # Citizen Walkthrough & Helpline Reference
```

---

## 6. Database Schema & Data Architecture (25 Tables)

The database schema is strictly normalized to **Third Normal Form (3NF)** with explicit foreign key cascading rules, UUID identification, and compound indexes for fast query resolution.

```mermaid
erDiagram
    USERS ||--o{ SESSIONS : "has active"
    USERS ||--|| PROFILES : "has profile"
    USERS ||--o{ SCAM_SCANS : "runs"
    USERS ||--o{ URL_SCANS : "runs"
    USERS ||--o{ IMAGE_SCANS : "runs"
    USERS ||--o{ PRIVACY_SCANS : "runs"
    USERS ||--o{ DEEPFAKE_SCANS : "runs"
    USERS ||--o{ REPORTS : "submits"
    USERS ||--o{ EVIDENCE_FILES : "uploads"
    USERS ||--o{ TRUSTED_CONTACTS : "configures"
    USERS ||--o{ NOTIFICATIONS : "receives"
    USERS ||--o{ QUIZ_ATTEMPTS : "completes"
    USERS ||--o{ USER_PROGRESS : "tracks"
    USERS ||--o{ USER_FEEDBACK : "submits"
    USERS ||--o{ INCIDENT_REPORTS : "creates"

    ROLES ||--o{ USERS : "assigned to"

    REPORTS ||--o{ REPORT_REVIEWS : "reviewed in"
    REPORTS ||--o{ EVIDENCE_FILES : "attached with"
    REPORTS ||--o| THREATS : "elevated to"
    USERS ||--o{ REPORT_REVIEWS : "admin reviews"

    COURSES ||--o{ LESSONS : "contains"
    COURSES ||--o{ QUIZZES : "tests via"
    QUIZZES ||--o{ QUIZ_ATTEMPTS : "attempted in"

    MODEL_REGISTRY ||--o{ MODEL_EVALUATIONS : "evaluated in"

    USERS ||--o{ AUDIT_LOGS : "triggers"
```

### Table Breakdown by Functional Domain:
1. **Identity & Access Management (4 tables)**:
   - `roles`: Defines system roles (`USER`, `ADMIN`, `COMMUNITY_MODERATOR`).
   - `users`: Core identity table with UUID primary keys, unique email, and Argon2id password hash.
   - `profiles`: Demographic settings (language preference: `en`/`kn`/`hi`, senior mode flag, phone).
   - `sessions`: Active JWT sessions with expiration and revocation tracking.
2. **Citizen Threat Scanners (5 tables)**:
   - `scam_scans`: History of text message scans, scores, and triggered rules.
   - `url_scans`: History of audited URLs, domain risk, homoglyph flags, and IP status.
   - `image_scans`: History of screenshot scans, extracted text, and fake receipt markers.
   - `privacy_scans`: Redacted PII records with masked output.
   - `deepfake_scans`: Media authenticity scores, noise variance, and spectral markers.
3. **Community Intelligence & Moderation (3 tables)**:
   - `reports`: Citizen threat submissions with tracking codes (`SUR-REP-XXXXXX`).
   - `report_reviews`: Admin moderation logs (verdicts: `VERIFIED`, `REJECTED`, `DUPLICATE`, `ESCALATED`).
   - `threats`: Curated, verified public threat alerts feed.
4. **Evidence Vault & Statutory Reporting (2 tables)**:
   - `evidence_files`: Filesystem metadata, file size, MIME type, and SHA-256 cryptographic digest.
   - `incident_reports`: Structured incident dossiers compiled for police/cybercrime portal submission.
5. **Demographic Safety & Alerts (2 tables)**:
   - `trusted_contacts`: Emergency contacts configured for rapid SMS/call alert dispatches.
   - `notifications`: Real-time system notifications and urgent threat broadcasts.
6. **Gamified Cyber Defense Academy (5 tables)**:
   - `courses`: Educational curricula across online safety topics.
   - `lessons`: Granular multimedia lessons in each course.
   - `quizzes`: Knowledge check assessments linked to lessons.
   - `quiz_attempts`: Citizen score tracking, percentage calculations, and passing states.
   - `user_progress`: Overall gamification tracking (XP points, streak, achievement badges).
7. **SOC Governance, Models & Audit Trails (4 tables)**:
   - `audit_logs`: Immutable, tamper-evident security audit log recording every admin and user action.
   - `model_registry`: Versioning for on-device ML models and rule-weights.
   - `model_evaluations`: Accuracy, F1-score, and precision tracking across model versions.
   - `user_feedback`: User ratings and false-positive/negative feedback submissions.

---

## 7. In-Depth Feature & Module Breakdown

### 7.1 AI Scam Message Detection
- **Page Route**: `/scam-detection`
- **Backend Endpoint**: `POST /api/v1/scam/scan`
- **Underlying Technology**:
  - Tokenization and n-gram analysis using Scikit-Learn TF-IDF vectorization.
  - Multi-class heuristic fraud matrix checking for 10 high-threat triggers:
    1. Digital Arrest threats (CBI, ED, Narcotics, Cyber Police impersonation).
    2. Utility cutoffs (Electricity, power, water disconnection tonight).
    3. Banking threats (Account blocked, debit card expired, KYC verification required).
    4. Lottery & Prize scams (KBC, lucky draw, tax pre-payment demand).
    5. Fake job offers (Work from home, Telegram like/subscribe jobs).
    6. Loan apps (Instant loan without PAN, extortionate interest).
    7. Suspicious URL shorteners (`bit.ly`, `tinyurl`, `is.gd`, `.apk` file links).
    8. Pressure triggers ("Urgent", "Immediate action", "Within 2 hours").
    9. Unofficial contact numbers (+92, +91 virtual VOIP numbers).
    10. UPI payment collection traps.
- **Risk Scoring**: 0 to 100 risk score with calibrated bands:
  - `0 - 29`: **Low Risk (Safe / Informational)**
  - `30 - 69`: **Medium Risk (Suspicious / Caution Advised)**
  - `70 - 100`: **Critical Threat (Confirmed Fraud Signature)**

### 7.2 Intelligent Phishing URL Scanner
- **Page Route**: `/url-scanner`
- **Backend Endpoint**: `POST /api/v1/url/scan`
- **Underlying Technology**:
  - **Server-Side Request Forgery (SSRF) Defense**: Validates domain hostnames against RFC 1918 private IPv4 addresses (`10.0.0.0/8`, `172.16.0.0/12`, `192.168.0.0/16`), loopback (`127.0.0.1`, `localhost`), link-local (`169.254.0.0/16`), and AWS/GCP cloud metadata services before initiating any HTTP probe.
  - **Homoglyph & Typosquatting Detection**: Calculates Levenshtein edit distance against 23+ major Indian banking and government institutions (SBI, HDFC, ICICI, PNB, Axis, Paytm, Income Tax, UIDAI Aadhaar, EPFO, Cybercrime Portal).
  - **Suspicious TLD Audit**: Inspects high-abuse Top-Level Domains (`.tk`, `.ml`, `.ga`, `.cf`, `.top`, `.xyz`, `.buzz`).
  - **Direct IP Hostname Flagging**: Detects raw IP addresses used in links instead of registered domain names.

### 7.3 Screenshot & Fake Payment Receipt Scanner
- **Page Route**: `/screenshot-scanner`
- **Backend Endpoint**: `POST /api/v1/image/scan`
- **Underlying Technology**:
  - **Magic-Byte Image Validation**: Rejects disguised executables by verifying initial binary magic bytes (`\xFF\xD8\xFF` for JPEG, `\x89PNG` for PNG, `RIFF` for WebP).
  - **OCR Text Extraction**: Employs Tesseract OCR to extract on-screen transaction details, mobile numbers, and bank logos.
  - **Fake Payment Receipt Detection**: Checks for simulated Google Pay, PhonePe, and Paytm receipts. Validates standard 12-digit UPI Transaction Reference (UTR) numbers, identifies font inconsistencies, and flags mismatched timestamps.
  - **Statutory Warning**: Displays a persistent alert emphasizing that only direct bank SMS and verified bank account balance updates prove real receipt of funds.

### 7.4 Multilingual AI Cyber Assistant
- **Page Route**: `/assistant`
- **Backend Endpoint**: `POST /api/v1/chat/message`
- **Underlying Technology**:
  - **Trilingual Intent Matcher**: Local rule-based dialogue tree supporting English, Kannada (ಕನ್ನಡ), and Hindi (हिन्दी).
  - **Credential Privacy Guardrails**: Real-time client and server inspection that automatically blocks users from sharing sensitive credentials (passwords, 4/6-digit UPI PINs, Aadhaar OTPs, CVVs) with the assistant, immediately warning them of the risk.
  - **Interactive Voice Readout**: Uses HTML5 Web Speech Synthesis API to read answers aloud in the citizen's preferred language.
  - **Direct Helpline Escalation**: Automatically surfaces the National Cybercrime Helpline **1930** button whenever financial extortion is detected.

### 7.5 Voice & Call Scam Forensics Analyzer
- **Page Route**: `/voice-analysis`
- **Backend Endpoints**: `POST /api/v1/scam/scan` & `POST /api/v1/deepfake/analyze`
- **Underlying Technology**:
  - **Live Microphone Dictation**: Integrated HTML5 Web Speech API (`SpeechRecognition`) allows citizens to record live scam phone calls or dictate what a scammer told them in real-time.
  - **Threat Simulation Presets**: Quick-load buttons for testing common call scam scripts (*Digital Arrest*, *Electricity Cutoff*, *Fake Grandchild Kidnap*, *Bank KYC Update*).
  - **Deepfake Audio Forensics**: Evaluates audio recordings for synthetic speech markers: mono 16kHz spectral artifacts, unnaturally constant pitch contours, robotic cadences, missing ambient room noise, and neural vocoder frequency anomalies.
  - **One-Click Community Escalation**: Allows citizens to immediately submit analyzed audio scripts to the community threat registry.

### 7.6 Community Threat Intelligence Registry
- **Page Route**: `/community-reports`
- **Backend Endpoints**: `GET /api/v1/reports`, `POST /api/v1/reports`, `GET /api/v1/reports/{id}`
- **Underlying Technology**:
  - **Crowdsourced Incident Reporting**: Citizens report scams with category, scammer phone number, phishing link, scam amount, and evidence description.
  - **Reference Code Tracking**: Generates unique tracking tokens (e.g., `SUR-REP-7A9B3C`).
  - **Verification Lifecycle**: All submissions enter a `PENDING` moderation state. Only after SOC admin review are verified threats published to the public alerts feed.
  - **Privacy Preservation**: Automatically masks the reporter's personal identity in public listings.

### 7.7 Tamper-Evident Cybercrime Evidence Vault
- **Page Route**: `/evidence-vault`
- **Backend Endpoints**: `POST /api/v1/evidence/upload`, `GET /api/v1/evidence/files`, `POST /api/v1/evidence/generate-dossier`
- **Underlying Technology**:
  - **Cryptographic Hash Verification**: Calculates an immutable SHA-256 hash at upload time. Enables on-demand re-hashing to prove the file has not been altered or tampered with since collection.
  - **UUID Isolation**: Files are stored under unique UUID tokens on the local filesystem (`storage/evidence/`), preventing path manipulation or name collisions.
  - **Structured Police Dossier Export**: Packages suspect numbers, phishing links, loss amounts, timeline events, and evidence hashes into a printable FIR dossier formatted for submission to police stations or [cybercrime.gov.in](https://cybercrime.gov.in).

### 7.8 Senior Citizen Digital Safety Hub
- **Page Route**: `/senior-protection`
- **Backend Endpoint**: `GET /api/v1/demographics/senior-tips`
- **Underlying Technology**:
  - **Accessible UI/UX**: High-contrast color palette, enlarged typography (minimum 18px), simplified non-technical explanations, and one-click voice narration.
  - **Common Scam Breakdown**: Plain-language guides on Pension Life Certificate (Jeevan Pramaan) fraud, electricity disconnection SMS scams, and fake hospital emergency calls.
  - **Interactive Scam Simulator**: A safe sandbox where elderly citizens can test recognizing fake bank messages and practice the correct defensive response ("Do not click, call 1930").

### 7.9 Women's Digital Safety & Anti-Harassment
- **Page Route**: `/women-safety`
- **Backend Endpoints**: `POST /api/v1/demographics/analyze-harassment`, `GET /api/v1/demographics/safety-guides`
- **Underlying Technology**:
  - **Cyber Harassment Risk Classifier**: Analyzes threatening messages for patterns of blackmail, non-consensual image threats, online stalking, and defamation.
  - **Immediate Emergency Quick-Dial**: Prominently features the Women Helpline (**1091**), National Emergency (**112**), and National Commission for Women WhatsApp Line (**7827170170**).
  - **Statutory Guidance**: Guides victims on taking tamper-proof screenshots without tipping off the perpetrator and outlines provisions under Sections 354D (stalking) and 66E/67 (privacy violation) of the Indian legal framework.

### 7.10 Personal Data & Sensitive PII Redactor
- **Page Route**: `/privacy-protection`
- **Backend Endpoint**: `POST /api/v1/privacy/scan`
- **Underlying Technology**:
  - **Regex & Pattern Tokenizer**: Identifies sensitive Indian identity and financial tokens:
    - **Aadhaar Numbers**: 12-digit Verhoeff-compliant format (`XXXX-XXXX-XXXX`).
    - **Permanent Account Number (PAN)**: 10-character alphanumeric format (`[A-Z]{5}[0-9]{4}[A-Z]`).
    - **Indian Mobile Numbers**: 10-digit mobile numbers with optional `+91` or `0` prefix.
    - **Debit/Credit Card Numbers**: 16-digit payment card numbers.
  - **Deterministic Masking**: Masks sensitive numbers (e.g., `XXXX-XXXX-1234`) while preserving document context for safe sharing with authorities.

### 7.11 Deepfake & Media Authenticity Verifier
- **Page Route**: `/deepfake-analysis`
- **Backend Endpoint**: `POST /api/v1/deepfake/analyze`
- **Underlying Technology**:
  - **Error Level Analysis (ELA)**: Evaluates compression difference rates across image regions to highlight spliced, manipulated, or composited elements.
  - **Luminance & Noise Inconsistency**: Scans portrait photos for unnatural facial symmetry, synthetic skin smoothness, and noise variance artifacts typical of generative adversarial networks (GANs) and diffusion models.
  - **EXIF Metadata Scraper**: Inspects image headers for AI generator signatures (Midjourney, DALL-E, Stable Diffusion) or stripped metadata tags.

### 7.12 Gamified Cyber Defense Academy
- **Page Route**: `/cyber-awareness`
- **Backend Endpoints**: `GET /api/v1/education/courses`, `POST /api/v1/education/quizzes/{id}/submit`
- **Underlying Technology**:
  - **Structured Learning Modules**: Interactive courses covering UPI Safety, Phishing Recognition, Password Hygiene, and Social Engineering.
  - **Gamified Progression**: Awards Experience Points (XP), tracks study streaks, and grants achievement badges (e.g., *Cyber Guardian*, *Phishing Buster*).
  - **Knowledge Check Quizzes**: Interactive scenario-based multiple-choice quizzes that provide immediate explanations for both correct and incorrect answers.

### 7.13 Citizen Profile & Settings Suite
- **Page Routes**: `/profile` and `/settings`
- **Backend Endpoints**:
  - `GET /api/v1/auth/me`: Fetches authenticated user identity and demographic preferences.
  - `PUT /api/v1/auth/me/profile`: Updates full name, contact phone, preferred language, and senior mode flag.
  - `PUT /api/v1/auth/me/password`: Secure Argon2id password modification with current password verification and audit logging.
- **Underlying Technology**:
  - **Show/Hide Password Toggles**: Accessible `Eye` and `EyeOff` icons on all password input fields.
  - **Accessibility Settings**: Global Senior Citizen Mode toggle, Web Speech TTS narration rate slider (0.75x to 1.5x), and offline cache clearing.

### 7.14 SOC Administrator Command & Security Center
- **Page Routes**: `/admin/dashboard`, `/admin/reports`, `/admin/users`, `/admin/security`, `/admin/audit-logs`, `/admin/intelligence`
- **Backend Endpoints**:
  - `GET /api/v1/admin/stats`: Real-time system statistics (total users, scans performed, open reports, verified threats).
  - `GET /api/v1/admin/reports`: Filterable community reports queue for moderation.
  - `PUT /api/v1/admin/reports/{id}/review`: Review workflow with decisions (`VERIFIED`, `REJECTED`, `DUPLICATE`, `ESCALATED`) and notes.
  - `GET /api/v1/admin/audit-logs`: Immutable log of administrative actions, user logins, and critical system events.
  - `GET /api/v1/admin/security/health`: Real-time memory rate limiter statistics and database connection pool health.

---

## 8. Defensive Security Hardening & OWASP Compliance

SURAKSHA AI implements enterprise-grade defensive hardening across all layers:

### 8.1 Custom In-Memory Sliding-Window Rate Limiter
- **Implementation**: `backend/app/core/rate_limiter.py`
- **Design**: Thread-safe Python `collections.deque` sliding-window limiter keyed by client IP address. Eliminates the need for external Redis infrastructure.
- **Rule Limits**:
  - Standard API endpoints: **60 requests / minute**.
  - High-sensitivity endpoints (`/auth/login`, `/auth/register`): **10 requests / minute** to defend against credential-stuffing and brute-force attacks.
- **Response**: Returns standard HTTP `429 Too Many Requests` with a `Retry-After: 60` header.

### 8.2 Strict OWASP Security Headers Middleware
- **Implementation**: `backend/app/core/security_headers.py`
- **Headers Enforced**:
  - `X-Frame-Options: DENY` (prevents clickjacking attacks).
  - `X-Content-Type-Options: nosniff` (prevents MIME-type confusion attacks).
  - `X-XSS-Protection: 1; mode=block` (activates browser-side reflected XSS filters).
  - `Strict-Transport-Security: max-age=31536000; includeSubDomains` (enforces HSTS).
  - `Content-Security-Policy`: Restricts scripts, styles, objects, and framing to trusted origins (`'self'`).
  - `Referrer-Policy: strict-origin-when-cross-origin`.

### 8.3 Input Sanitization & Path Traversal Prevention
- **Implementation**: `backend/app/core/sanitizer.py`
- **Defenses**:
  - Strips HTML tags, script injection patterns, and SQL control sequences from all incoming text fields.
  - Uses `os.path.commonpath` verification (`safe_join_path`) to ensure all evidence file operations are strictly confined within the designated `storage/evidence/` directory, preventing `../` path traversal vulnerabilities.

### 8.4 Server-Side Request Forgery (SSRF) Protection
- **Implementation**: `backend/app/services/url_scanner_service.py`
- **Defenses**: Resolves target hostnames to IP addresses before any connection is made. Blocks loopback addresses (`127.0.0.1`), RFC 1918 private ranges (`10.0.0.0/8`, `172.16.0.0/12`, `192.168.0.0/16`), and AWS/GCP instance metadata IP addresses (`169.254.169.254`).

---

## 9. Step-by-Step Engineering Walkthrough (How It Was Built)

Here is the chronological engineering progression followed to build the SURAKSHA AI platform:

```mermaid
flowchart LR
    P0["Phase 0: Architecture & Specs"] --> P1["Phase 1: DB & 25 ORM Models"]
    P1 --> P2["Phase 2: Auth & RBAC"]
    P2 --> P3["Phase 3: Text Scam Detection"]
    P3 --> P4["Phase 4: Phishing URL Scanner"]
    P4 --> P5["Phase 5: Image & OCR Scanner"]
    P5 --> P6["Phase 6: Trilingual Chat"]
    P6 --> P7["Phase 7: Community Reports"]
    P7 --> P8["Phase 8: Evidence Vault"]
    P8 --> P9["Phase 9: Demographics"]
    P9 --> P10["Phase 10: Cyber Academy"]
    P10 --> P11["Phase 11: Privacy Redactor"]
    P11 --> P12["Phase 12: Deepfake Forensics"]
    P12 --> P13["Phase 13: SOC Admin Suite"]
    P13 --> P14["Phase 14: Security Hardening"]
    P14 --> P15["Phase 15: Voice & Profiles"]
    P15 --> P16["Phase 16: Verification & Tests"]
```

### Phase 0: System Architecture & Requirements Engineering
- Formulated the core mission, credit-friendly $0 budget constraints, and legal framing aligned with India's National Cyber Crime Portal and IT Act 2000.
- Drafted initial system requirements, component interaction diagrams, and statutory helpline guidelines.

### Phase 1: Database Architecture & Relational Modeling
- Modeled 25 normalized database tables in SQLAlchemy 2.0 with foreign keys, compound indexes, and cascading deletes.
- Implemented dual-engine database initialization supporting local SQLite (WAL mode) and local PostgreSQL 15+.
- Seeded default roles (`USER`, `ADMIN`, `COMMUNITY_MODERATOR`), initial learning modules, and baseline threat models.

### Phase 2: Authentication, Cryptography & RBAC
- Built Argon2id password hashing and verification in `backend/app/core/security.py`.
- Implemented Jose JWT access token generation with expiration tracking and Role-Based Access Control (RBAC).
- Built frontend auth context (`frontend/lib/auth-context.tsx`) with automatic token refresh, role routing, and localStorage persistence.

### Phase 3: AI Scam Message Detection Engine
- Engineered hybrid text classifier combining Scikit-Learn TF-IDF vectorization with a 10-rule heuristic scoring matrix.
- Developed the citizen-facing `/scam-detection` UI with interactive risk meters, highlighted scam keywords, and recommended safety actions.

### Phase 4: Intelligent Phishing URL Scanner
- Implemented SSRF defense layer blocking private/loopback/metadata IP resolution.
- Programmed Levenshtein homoglyph distance auditor against 23+ Indian banking domains.
- Built the `/url-scanner` page with domain safety metrics and instant warning alerts.

### Phase 5: Screenshot & Payment Receipt Forensics
- Constructed binary magic-byte validation to reject disguised non-image files.
- Built OCR text extractor with fallback and 12-digit UPI UTR validation logic.
- Built `/screenshot-scanner` page with image preview and fake payment detection warnings.

### Phase 6: Multilingual AI Cyber Assistant
- Developed a trilingual rule-based dialogue tree covering English, Kannada, and Hindi.
- Integrated credential privacy guardrails that block users from sharing passwords or OTPs.
- Built `/assistant` interface with real-time text chat and HTML5 Web Speech audio readouts.

### Phase 7: Community Threat Intelligence Registry
- Engineered crowdsourced scam reporting workflow with unique `SUR-REP-XXXXXX` reference codes.
- Created moderation review endpoints for SOC administrators.
- Built the public `/community-reports` feed displaying verified threats with privacy masking.

### Phase 8: Cryptographic Evidence Vault
- Implemented SHA-256 cryptographic digest calculation upon file upload.
- Engineered tamper-verification endpoint that recalculates hashes on-demand to prove evidence integrity.
- Created PDF/HTML incident report packager formatted for police complaints.

### Phase 9: Vulnerable Demographic Safety (Seniors & Women)
- Designed `/senior-protection` with high-contrast UI, enlarged text, voice guidance, and scam simulators.
- Designed `/women-safety` with harassment pattern analysis and instant speed-dials to **1091**, **112**, and **7827170170**.

### Phase 10: Cyber Defense Academy & Gamification
- Built course curriculum, lesson viewer, and interactive scenario quizzes.
- Implemented gamified progression engine tracking XP points, streaks, and achievement badges.

### Phase 11: Personal Data & Sensitive PII Redactor
- Programmed regular expression detectors for Aadhaar (12-digit), PAN, mobile numbers, and credit cards.
- Built `/privacy-protection` interface allowing citizens to paste documents and copy redacted, safe text.

### Phase 12: Deepfake & Synthetic Media Forensics
- Engineered Error Level Analysis (ELA) and luminance variance estimators for facial manipulation detection.
- Built `/deepfake-analysis` with image upload, spectrogram inspection, and confidence scoring.

### Phase 13: SOC Admin Command Center
- Constructed comprehensive SOC administrator portal (`/admin/dashboard`, `/admin/reports`, `/admin/users`, `/admin/security`, `/admin/audit-logs`).
- Built threat moderation queue, user management, and real-time security telemetry.

### Phase 14: Defensive Security Hardening & OWASP Compliance
- Developed thread-safe in-memory sliding-window rate limiter (`backend/app/core/rate_limiter.py`).
- Implemented OWASP defensive security headers middleware (`backend/app/core/security_headers.py`).
- Added input sanitization and path traversal defenses (`backend/app/core/sanitizer.py`).
- Wrote full unit test suite achieving **152 / 152 automated Pytest tests passing**.

### Phase 15: Voice Analysis, Citizen Profile & Settings Suite
- Built `/voice-analysis` with live Web Speech dictation, scam call presets, and synthetic voice forensics.
- Built `/profile` with personal detail management, senior mode toggle, and Argon2id password changes.
- Built `/settings` for language preferences, TTS voice speeds, and local cache controls.
- Added show/hide password toggle icons across all authentication and profile forms.

### Phase 16: Full Production Build Verification
- Verified Next.js 14 App Router production compilation: **29 / 29 routes static/dynamic compiled with 0 errors**.
- Confirmed dual-server startup and seamless communication between port 3000 and port 8000.

---

## 10. Execution & Operational Guide

### 10.1 Prerequisites
- **Python**: Version 3.10 to 3.13 installed.
- **Node.js**: Version 18.x or 20.x installed with `npm`.
- **Operating System**: Windows, Linux, or macOS.

### 10.2 Starting the Backend Application
```powershell
# Navigate to the project root directory
cd c:\Users\bhima\OneDrive\Desktop\suraksha-ai

# Activate your Python virtual environment (if configured)
# .\venv\Scripts\Activate.ps1

# Start the FastAPI server using Uvicorn
python backend/run.py
```
- **Backend API**: [http://127.0.0.1:8000](http://127.0.0.1:8000)
- **Interactive Swagger Documentation**: [http://127.0.0.1:8000/api/v1/docs](http://127.0.0.1:8000/api/v1/docs)
- **OpenAPI JSON**: [http://127.0.0.1:8000/api/v1/openapi.json](http://127.0.0.1:8000/api/v1/openapi.json)

### 10.3 Starting the Frontend Application
```powershell
# Open a second terminal and navigate to the frontend directory
cd c:\Users\bhima\OneDrive\Desktop\suraksha-ai\frontend

# Install dependencies (first time only)
npm install

# Start the Next.js development server
npm run dev

# Or start the optimized production server (after running npm run build)
npm run start
```
- **Citizen Portal**: [http://localhost:3000](http://localhost:3000)
- **Admin Command Login**: [http://localhost:3000/admin/login](http://localhost:3000/admin/login)

### 10.4 Default Administrator Credentials
- **Email**: `admin@suraksha.gov.in`
- **Password**: `AdminSecure2026!`
- **Role**: `ADMIN` (Full SOC privileges)

### 10.5 Executing the Automated Test Suite
```powershell
# From the project root, run all 152 tests
pytest backend/tests -v
```
All 152 tests execute cleanly in under 5 seconds without network dependencies.

---

## 11. Statutory Disclaimers & Emergency Helpline Integrations

SURAKSHA AI is an educational, technical assistance, and evidence preservation platform. It does not replace official police reporting.

### Immediate Statutory Cyber Helpline Numbers:
- **National Cybercrime Reporting Helpline**: **1930** (Toll-Free, 24x7)
- **National Emergency Number**: **112**
- **Women's Safety Helpline**: **1091**
- **National Commission for Women (NCW) WhatsApp**: **7827170170**
- **Official Cybercrime Portal**: [https://cybercrime.gov.in](https://cybercrime.gov.in)

### Golden Hour Reporting Window:
> [!IMPORTANT]
> In cases of financial fraud (unauthorized UPI transfers, net banking fraud), reporting within the **"Golden Hour" (first 2 to 3 hours)** via helpline **1930** or [cybercrime.gov.in](https://cybercrime.gov.in) enables the Indian Cyber Crime Coordination Centre (I4C) and partner banks to freeze fraudulent beneficiary accounts and recover lost funds.

---
*SURAKSHA AI – Public Digital Safety Platform. 100% Free and Open Source.*
