<div align="center">
  <img src="public/logo.png" alt="MedCheck Logo" width="84" height="84" />
  <h1>MedCheck</h1>
  <p><strong>AI-Powered Clinical Safety Verification & Zero-Drift Medical Report Simplification</strong></p>
  <p>
    A bounded Clinical Decision Support (CDS) platform combining deterministic pharmacotherapy rules,
    dual-stage Vision-LLM prescription parsing (<b>PaliGemma + MedGemma</b>), and verbatim-safe laboratory report simplification.
  </p>

  <p>
    <img src="https://img.shields.io/badge/React-18.3-087F5B?style=for-the-badge&logo=react&logoColor=white" alt="React 18" />
    <img src="https://img.shields.io/badge/TypeScript-5.7-172B25?style=for-the-badge&logo=typescript&logoColor=white" alt="TypeScript" />
    <img src="https://img.shields.io/badge/FastAPI-Uvicorn-0F5E59?style=for-the-badge&logo=fastapi&logoColor=white" alt="FastAPI" />
    <img src="https://img.shields.io/badge/PaliGemma_+_MedGemma-Dual_GPU-E05252?style=for-the-badge" alt="PaliGemma and MedGemma" />
    <img src="https://img.shields.io/badge/Vercel-Serverless_Ready-172B25?style=for-the-badge&logo=vercel&logoColor=white" alt="Vercel Ready" />
  </p>

  <p>
    <a href="#-visual-tour--mockups">Mockups</a> ·
    <a href="#-core-features">Core Features</a> ·
    <a href="#-system-architecture">Architecture</a> ·
    <a href="#-api-reference">API Reference</a> ·
    <a href="#-getting-started">Getting Started</a> ·
    <a href="#-regulatory--safety-guardrails">Safety Guardrails</a>
  </p>
</div>

<br />

<div align="center">
  <img src="assets/mockups/01-home-overview.png" alt="MedCheck Platform Overview" width="100%" />
</div>

---

## 🎯 Overview

**MedCheck** bridges high-precision medication safety review with plain-language clinical lab translation under strict non-diagnostic boundaries:

1. **Clinical Prescription Checker (`/prescription-checker`)** — Ingests synthetic prescriptions (`HL7 FHIR / JSON / PDF / Image Scan`), extracts handwritten or printed drug regimens via a unified **PaliGemma + MedGemma** API pipeline, and screens every medication against **drug–drug interactions**, **renal thresholds (`eGFR` / `CrCl`)**, **allergy cross-reactivity**, and **dosage ceilings**.
2. **Zero-Drift Blood & Lab Report Simplifier (`/blood-report-analysis`)** — Parses chemistry and hematology PDFs, images, or text side-by-side while preserving every reported value, unit, and stated reference interval verbatim alongside non-diagnostic, 8th-grade plain-language explanations.
3. **Clinician-in-the-Loop Governance** — Enforces read-only dose immutability (`Dose: Read-Only`), rule-level source citations (FDA Package Inserts, KDIGO Guidelines, AGS Beers Criteria, CodeRx), credentialed override sign-offs, and exportable audit sheets.

---

## 📸 Visual Tour & Mockups

### 1. Prescription Safety Checker & Medication Error Detection
Screen multi-drug regimens against patient demographics, renal lab values (`eGFR` / `CrCl`), and allergies with 70+ loaded clinical benchmark scenarios (`TC-POLY-CKD`, `TC-DDI-DUP`, `TC-CONTRA`, and more) and instant rule-cited safety alerts.

<div align="center">
  <img src="assets/mockups/02-prescription-checker.png" alt="MedCheck Prescription Checker and Clinical Safety Analysis" width="100%" />
</div>

---

### 2. Clinician Governance, Overrides & Audit Sign-Off
Override flagged alerts only with a structured justification category, clinical safeguard notes, and attending clinician/pharmacist credential sign-off appended directly to the audit trail.

<div align="center">
  <img src="assets/mockups/03-clinical-override.png" alt="MedCheck Override Clinical Safety Warning Modal" width="100%" />
</div>

---

### 3. Zero-Drift Medical & Blood Report Simplification
Compare **Original Clinical Measurements** (unaltered values, units, and lab reference ranges) side-by-side with **Plain-Language Explanations**, physiological caveats, and structured questions to ask a healthcare provider.

<div align="center">
  <img src="assets/mockups/04-blood-report-simplifier.png" alt="MedCheck Zero-Drift Blood Report Simplification" width="100%" />
</div>

---

### 4. System Specifications & Inpatient Safety Console
Inspect the multi-layer clinical defense framework, SHA-256 audit verification stamps, and clinical benchmark profiles on `/system-specs`.

<div align="center">
  <img src="assets/mockups/05-system-specs-console.png" alt="MedCheck System Specifications and Inpatient Safety Console" width="100%" />
</div>

---

## ✨ Core Features

| Module | Capabilities | Clinical / Engineering Safeguards |
| :--- | :--- | :--- |
| **Prescription Checker** (`/prescription-checker`) | • Upload synthetic prescriptions (`PDF`, `PNG`, `JPG`, `WEBP`, `JSON/FHIR`)<br>• **70+ Benchmarking Scenarios** (`TC-POLY-CKD`, `TC-DDI-DUP`, `TC-CONTRA`, and full vector selector)<br>• Interactive **Patient Profile Selector**, **Medicine Database Modal**, **Analysis History Modal**, and manual `+ Add Medication` editor<br>• Live Camera / Vision Scan Extraction Studio | • **Read-Only Dose Immutability** (`Dose: Read-Only` prevents AI from mutating prescribed dosages)<br>• **120+ SQLite GoldenDataset drugs** & **118+ RxNorm/NDC** drug profiles<br>• Hardcoded convergence disclaimer (`Prototype Limits: No pediatric dosing`) |
| **Dual-Stage Vision Pipeline** (`PaliGemma + MedGemma`) | • **Stage 1 (`google/paligemma-3b-mix-448`)**: Vision OCR transcribing raw prescription lines from scans<br>• **Stage 2 (`google/medgemma-1.5-4b-it`)**: 4-bit NF4 clinical entity parsing (`name`, `genericName`, `dose`, `route`, `frequency`, `standardDose`, `clinicalAlert`)<br>• **Kaggle Dual-GPU Server** (`scripts/kaggle_prescription_pipeline.py`) exposed via tunnel | • Unified API flow for every uploaded image<br>• Structured JSON extraction with schema validation and fallback error handling<br>• Cross-origin preflight support for local Vite and deployed Vercel apps |
| **Blood Report Simplifier** (`/blood-report-analysis`) | • Parses lab reports from `PDF`, `Image`, pasted raw text, or preloaded clinical panels<br>• Evaluates intervals deterministically (`within` vs. `outside` with High/Low flags)<br>• Built-in searchable **Blood Tests Directory** covering **66 clinical analytes** across **6 Core Screening Panels** (`CBC / FBC`, `BMP`, `CMP`, `Lipid panel`, `Thyroid panel`, `Coagulation panel`) | • **Zero-Drift Preservation**: Original numbers, units, and stated lab intervals are never altered<br>• **Non-Diagnostic Language**: Explains *what it measures*, *high/low considerations*, and *caveats* without diagnosing disease |
| **Clinician Governance** (`DecisionModals`) | • **Override Clinical Safety Warning** modal with category & rationale logging<br>• **Flag for Pharmacist / Prescriber** urgency triage workflow<br>• Printable / exportable **Clinical Audit Sheet** (`Export Audit Sheet`) | • Audit rule traceability (`audit_trail`, FDA labels, KDIGO, Beers Criteria, CodeRx)<br>• SHA-256 hash validation for reproducible integrity<br>• `PatronusAI/Lynx-8B` hallucination verification support in backend router |

---

## 🏗 System Architecture

Every uploaded prescription scan routes through the unified API pipeline without client-side shortcuts, connecting the React frontend to the FastAPI / Vercel backend and the remote Kaggle Dual-GPU inference server (`PaliGemma` + `MedGemma`).

```mermaid
flowchart LR
    UI["React 18 + Vite UI<br/>(Prescription & Blood Workspaces)"]
    API["FastAPI Backend / Vercel Serverless<br/>POST /api/scan-prescription<br/>POST /api/extract-blood-report"]

    subgraph Kaggle["Kaggle Dual-GPU Pipeline (scripts/kaggle_prescription_pipeline.py)"]
        PG["GPU 0: PaliGemma-3B-Mix-448<br/>(Vision OCR Transcription)"]
        MG["GPU 1: MedGemma-1.5-4B-IT (4-bit)<br/>(Structured Entity & Safety Parsing)"]
        PG --> MG
    end

    subgraph CDS["Clinical Safety & Grounding Core"]
        DB["SQLite GoldenDataset (120 Drugs)<br/>& RxNorm / NDC Knowledge Base"]
        RULES["CodeRx Rules + MedGemma + Lynx-8B<br/>Dose Ceiling, DDI, Renal & Allergy Checks"]
        LAB["Blood Tests Directory (66 Analytes)<br/>& Verbatim Interval Evaluator"]
    end

    OUT["Audit-Ready Payload<br/>Read-Only Doses · Rule Citations · Disclaimer"]

    UI --> API
    API -->|Image Base64 via Tunnel| PG
    MG -->|Structured JSON| RULES
    API --> DB
    API --> LAB
    DB --> RULES
    RULES --> OUT
    LAB --> OUT
    OUT --> UI
```

---

## 📡 API Reference

### Local FastAPI Backend (`backend/main.py`) & Vercel Functions (`api/`)

| Method | Endpoint | Purpose |
| :--- | :--- | :--- |
| `GET` | `/api/health` | Health check returning active models, SQLite drug count, and legal disclaimer |
| `POST` | `/api/scan-prescription` | Unified prescription scan & evaluation endpoint (routes scans to PaliGemma + MedGemma & applies clinical rules) |
| `POST` | `/api/vision/ingest` | Direct image ingestion returning `ocrLines`, patient context, and detected drugs |
| `POST` | `/api/vision/extract` | Alias for unified vision extraction (`PaliGemma + MedGemma`) |
| `POST` | `/api/cds/evaluate` | Evaluates structured OCR JSON or prescription payload through the CDS router |
| `POST` | `/api/medgemma/evaluate` | Evaluates a single drug against CodeRx rules, allergy cross-reactivity, and renal clearance (`api/medgemma/evaluate.ts` on Vercel) |
| `POST` | `/api/coderx/rules` | Returns clinical ceiling rules and contraindications for a target drug |
| `GET` | `/api/golden-drugs` | Lists all 120 drugs indexed in `backend/goldendataset.db` |
| `POST` | `/api/extract-blood-report` | Extracts laboratory analytes from PDF, image, or text and computes interval status against the 66-analyte directory |

---

## 🛠 Tech Stack & Repository Structure

- **Frontend:** React `18.3`, TypeScript `5.7`, Vite `6.1`, Tailwind CSS `3.4`, React Router DOM `7`, Lucide React, Tesseract.js `7`
- **Backend:** FastAPI, Uvicorn, SQLite (`goldendataset.db`), Pillow, pypdfium2 / pypdf, Requests
- **AI / Vision Models:** `google/paligemma-3b-mix-448` (Vision OCR), `google/medgemma-1.5-4b-it` (Clinical Extraction & Reasoning), `PatronusAI/Lynx-8B` (Hallucination Verification)
- **Deployment:** Vercel (`vercel.json` + `/api/*.ts` serverless functions) & Kaggle GPU Tunnel (`scripts/kaggle_prescription_pipeline.py`)

```text
MedCheck/
├── api/
│   ├── medgemma/evaluate.ts          # Vercel serverless MedGemma safety evaluator
│   └── scan-prescription.ts          # Vercel serverless unified scan + RxNorm grounding
├── assets/
│   ├── logo/logo.png                 # High-resolution MedCheck emblem
│   └── mockups/                      # Framed UI showcase mockups
├── backend/
│   ├── main.py                       # FastAPI application entrypoint & REST endpoints
│   ├── vision_ingest.py              # Kaggle PaliGemma + MedGemma client & fallback
│   ├── medgemma_service.py           # Clinical rule, allergy cross-reactivity & renal evaluator
│   ├── router.py                     # Unified CDS evaluation pipeline & disclaimer injection
│   ├── fast_path.py                  # Deterministic dose & DDI computation utilities
│   ├── external_llm.py               # CodeRx, MedGemma & Lynx-8B API integrations
│   ├── blood_report_service.py       # Zero-drift PDF/image/text lab parser
│   ├── blood_tests_directory.py      # 66-analyte clinical directory & screening panels
│   ├── database.py                   # SQLite GoldenDataset manager (120 drugs, 5 DDIs)
│   └── goldendataset.db              # Pre-seeded SQLite clinical drug database
├── scripts/
│   ├── kaggle_prescription_pipeline.py # Kaggle Dual-GPU PaliGemma + MedGemma + FastAPI server
│   └── build_ocr_database.py         # Precomputed dataset utility
├── src/
│   ├── components/
│   │   ├── PrescriptionSafetyWorkspace.tsx
│   │   ├── DecisionModals.tsx        # Extraction Studio, Clinical Override & Flag modals
│   │   ├── MedicineDatabaseModal.tsx
│   │   ├── AnalysisHistoryModal.tsx
│   │   ├── Navbar.tsx
│   │   └── Footer.tsx
│   ├── pages/
│   │   ├── HomePage.tsx
│   │   ├── PrescriptionCheckerPage.tsx
│   │   ├── BloodReportPage.tsx
│   │   ├── SystemSpecsPage.tsx
│   │   └── ContactPage.tsx
│   ├── data/                         # 66-analyte Blood Directory, 118-drug JSON KB, test scenarios
│   └── utils/                        # Client OCR API caller, RxNorm evaluator, blood parser
├── tests/                            # Pytest suite covering CDS constraints, MedGemma & blood parser
├── package.json
└── vercel.json
```

---

## 🚀 Getting Started

### Prerequisites
- **Node.js** `v18+` and `npm`
- **Python** `3.9+`
- *(Optional for GPU Inference)* A Kaggle notebook with **GPU T4 x2** and a Hugging Face token (`HF_TOKEN`) granted access to `google/medgemma-1.5-4b-it`

### 1. Clone & Install Frontend Dependencies

```bash
git clone https://github.com/amit047-byte/MedCheck.git
cd MedCheck
npm install
```

### 2. Configure Backend & Environment

```bash
pip install -r backend/requirements.txt
```

Create `.env` (root) and `backend/.env` pointing to your live Kaggle GPU tunnel URL if running remote vision inference:

```env
# .env
VITE_API_BASE_URL=https://your-live-tunnel-url
KAGGLE_API_URL=https://your-live-tunnel-url
```

### 3. Start Local Development Servers

Run the **FastAPI backend** (`port 8000`) and **Vite frontend** (`port 3000`):

```bash
# Terminal 1: Start FastAPI backend
PYTHONPATH=backend python3 -m uvicorn main:app --host 0.0.0.0 --port 8000 --reload

# Terminal 2: Start Vite frontend (proxies /api -> 127.0.0.1:8000)
npm run dev
```

Open **[http://localhost:3000](http://localhost:3000)** in your browser.

### 4. Run Automated Tests & Production Build

```bash
# Run Python CDS & blood report test suite
python3 -m pytest

# Build production frontend bundle
npm run build
```

---

## ⚡ Kaggle Dual-GPU Vision Setup (`PaliGemma + MedGemma`)

1. Open a new Kaggle Notebook with **Accelerator: GPU T4 x2** and **Internet: ON**.
2. Add your Hugging Face token (`HF_TOKEN`) under **Add-ons > Secrets** (only `MedGemma` is gated; `PaliGemma` uses open weights).
3. Run the modular cells from [`scripts/kaggle_prescription_pipeline.py`](scripts/kaggle_prescription_pipeline.py) to serve `google/paligemma-3b-mix-448` on `cuda:0` and 4-bit `google/medgemma-1.5-4b-it` on `cuda:1` via FastAPI + a public HTTPS tunnel.
4. Copy the generated HTTPS URL into `VITE_API_BASE_URL` / `KAGGLE_API_URL`.

---

## ⚖️ Regulatory & Safety Guardrails

- **Non-Device CDS Scope:** Engineered as a research and engineering prototype aligned with **FDA Section 520(o)(1)(E)** transparency principles—all alerts display matched rules and clinical references for human verification.
- **Explicit Prototype Limits:** Enforces the convergence disclaimer **`Prototype Limits: No pediatric dosing`**. Does not replace autonomous clinical judgment, pharmacy verification, or licensed physician review.
- **Synthetic Data Only:** All bundled prescriptions, patient demographics, and laboratory test panels are synthetic benchmarks for verification and UI demonstration.
