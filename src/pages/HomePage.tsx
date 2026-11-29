import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Stethoscope,
  ShieldCheck,
  Fingerprint,
  ClipboardCheck,
  FileText,
  Workflow,
  Sparkles,
  Layers,
  Search,
  ArrowRight,
  ShieldAlert,
  ChevronRight,
  Activity,
  CheckCircle2,
} from 'lucide-react';

export const HomePage: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'medication' | 'report'>('medication');

  return (
    <div className="mx-auto max-w-[1180px] space-y-16 px-4 py-6 sm:px-6 animate-rise">
      {/* Hero Section */}
      <section className="surface grid-paper grid items-center gap-10 overflow-hidden p-6 sm:p-10 lg:grid-cols-[1fr_1.3fr] border border-border/80">
        {/* Left Interactive Graphic Emblem */}
        <div className="relative mx-auto aspect-square w-full max-w-sm">
          <div className="absolute inset-0 rounded-full border border-border"></div>
          <div className="absolute inset-[15%] rounded-full border-2 border-border/70 border-dashed"></div>
          <div className="absolute inset-[30%] grid place-items-center rounded-full bg-card shadow-float">
            <span className="grid size-20 place-items-center rounded-3xl bg-ink text-ink-foreground shadow-sm">
              <Stethoscope className="size-9" />
            </span>
          </div>
          {/* Floating Pill Badges */}
          <span className="absolute right-[16%] top-[10%] grid size-12 place-items-center rounded-2xl bg-card text-primary shadow-float border border-border/50">
            <ShieldCheck className="size-6 text-primary" />
          </span>
          <span className="absolute left-[6%] top-[45%] grid size-12 place-items-center rounded-2xl bg-card text-success shadow-float border border-border/50">
            <Fingerprint className="size-6 text-success" />
          </span>
          <span className="absolute right-[12%] bottom-[16%] grid size-12 place-items-center rounded-2xl bg-card text-coral shadow-float border border-border/50">
            <Activity className="size-6 text-coral" />
          </span>
        </div>

        {/* Right Hero Copy */}
        <div className="space-y-6">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[0.7rem] font-semibold leading-none bg-panel-strong text-secondary-foreground border border-border/50">
              <span className="size-1.5 rounded-full bg-primary animate-pulse"></span>
              Clinical Safety Engine // Prototype
            </span>
          </div>

          <h1 className="text-3xl font-medium tracking-tight text-primary sm:text-5xl sm:leading-[1.15]">
            AI-powered clinical safety &amp;{' '}
            <span className="font-serif italic font-normal text-coral">zero-drift</span>{' '}
            medical report simplification
          </h1>

          <p className="text-base text-secondary-foreground leading-relaxed sm:text-lg">
            A bounded system for medication safety review and plain-language medical report summaries designed to support qualified clinical review without hallucinations or diagnostic drift.
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <Link
              to="/prescription-checker"
              className="btn-coral inline-flex items-center justify-center gap-2 whitespace-nowrap cursor-pointer transition-colors rounded-full font-semibold shadow-coral hover:brightness-105 active:scale-[0.98] h-12 px-6 text-base"
            >
              Test prescription checks
              <ArrowRight className="size-4" />
            </Link>
            <Link
              to="/blood-report-analysis"
              className="btn-secondary-pill inline-flex items-center justify-center gap-2 whitespace-nowrap cursor-pointer transition-colors rounded-full font-semibold h-12 px-6 text-base"
            >
              Simplify a demo report
            </Link>
            <Link
              to="/system-specs"
              className="btn-secondary-pill inline-flex items-center justify-center gap-2 whitespace-nowrap cursor-pointer transition-colors rounded-full font-semibold h-12 px-6 text-base"
            >
              System specs
            </Link>
          </div>
        </div>
      </section>

      {/* Two Specialized Clinical AI Modules */}
      <section className="space-y-6">
        <div>
          <p className="eyebrow flex items-center gap-2 text-coral">
            <span className="size-1.5 rounded-full bg-success"></span>
            Core system specifications
          </p>
          <h2 className="mt-2 text-2xl font-medium text-primary sm:text-3xl">
            Two specialized clinical AI modules
          </h2>
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          {/* Module 01 */}
          <article className="surface p-6 sm:p-7 border border-border/80 flex flex-col justify-between hover:border-primary/40 transition-colors">
            <div className="space-y-4">
              <span className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[0.7rem] font-semibold leading-none bg-ink text-ink-foreground">
                Module 01 · Prescription checker
              </span>
              <h3 className="flex items-center gap-3 text-xl font-medium text-primary">
                <span className="grid size-9 place-items-center rounded-xl bg-mint text-primary">
                  <ClipboardCheck className="size-4" />
                </span>
                A bounded system for medication safety review
              </h3>
              <p className="text-sm text-secondary-foreground leading-relaxed">
                A structured review of synthetic prescriptions against a defined set of deterministic medication-safety rules.
              </p>

              <div className="rounded-2xl bg-panel p-4 border border-border/40">
                <p className="eyebrow text-primary">Suggested scope</p>
                <ul className="mt-2.5 space-y-2 text-sm text-secondary-foreground">
                  <li className="flex items-start gap-2">
                    <span className="text-coral font-bold">•</span>
                    <span>Flag duplicate ingredients and documented allergy conflicts</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-coral font-bold">•</span>
                    <span>Compare entered doses with example reference limits and ceiling bands</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-coral font-bold">•</span>
                    <span>Show the matched rule and its authoritative reference for clinician review</span>
                  </li>
                </ul>
              </div>

              <div className="grid gap-3 sm:grid-cols-2 pt-1">
                <div className="rounded-xl bg-panel/60 p-3 border border-border/40">
                  <span className="eyebrow text-[0.62rem] text-muted-foreground">Example rule checks</span>
                  <p className="text-xs font-semibold text-primary mt-1">Duplicate therapy, max dose, allergy match</p>
                </div>
                <div className="rounded-xl bg-panel/60 p-3 border border-border/40">
                  <span className="eyebrow text-[0.62rem] text-muted-foreground">Auditable trail</span>
                  <p className="text-xs font-semibold text-primary mt-1">Rule identifier &amp; reference label displayed</p>
                </div>
              </div>
            </div>

            <div className="mt-6 pt-4 border-t border-border/60">
              <Link
                to="/prescription-checker"
                className="btn-coral inline-flex items-center justify-center gap-2 whitespace-nowrap cursor-pointer transition-colors rounded-full font-semibold shadow-coral hover:brightness-105 active:scale-[0.98] h-12 px-6 text-base"
              >
                Open checker
                <ArrowRight className="size-4" />
              </Link>
            </div>
          </article>

          {/* Module 02 */}
          <article className="surface p-6 sm:p-7 border border-border/80 flex flex-col justify-between hover:border-primary/40 transition-colors">
            <div className="space-y-4">
              <span className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[0.7rem] font-semibold leading-none bg-panel-strong text-secondary-foreground">
                Module 02 · Report review
              </span>
              <h3 className="flex items-center gap-3 text-xl font-medium text-primary">
                <span className="grid size-9 place-items-center rounded-xl bg-coral-soft text-coral">
                  <FileText className="size-4" />
                </span>
                Plain-language medical report review
              </h3>
              <p className="text-sm text-secondary-foreground leading-relaxed">
                A non-diagnostic walkthrough of synthetic laboratory results that keeps original measurements unchanged.
              </p>

              <div className="rounded-2xl bg-panel p-4 border border-border/40">
                <p className="eyebrow text-primary">Suggested scope</p>
                <ul className="mt-2.5 space-y-2 text-sm text-secondary-foreground">
                  <li className="flex items-start gap-2">
                    <span className="text-coral font-bold">•</span>
                    <span>Translate complex clinical terminology into accessible everyday language</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-coral font-bold">•</span>
                    <span>Explain the purpose of tests without diagnosing causes or pathologies</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-coral font-bold">•</span>
                    <span>Provide structured questions to discuss with a licensed healthcare clinician</span>
                  </li>
                </ul>
              </div>

              <div className="grid gap-3 sm:grid-cols-2 pt-1">
                <div className="rounded-xl bg-panel/60 p-3 border border-border/40">
                  <span className="eyebrow text-[0.62rem] text-muted-foreground">Measurement preservation</span>
                  <p className="text-xs font-semibold text-primary mt-1">Reported numbers, units, &amp; ranges unchanged</p>
                </div>
                <div className="rounded-xl bg-panel/60 p-3 border border-border/40">
                  <span className="eyebrow text-[0.62rem] text-muted-foreground">Non-diagnostic summary</span>
                  <p className="text-xs font-semibold text-primary mt-1">Zero causal claims; questions for clinicians</p>
                </div>
              </div>
            </div>

            <div className="mt-6 pt-4 border-t border-border/60">
              <Link
                to="/blood-report-analysis"
                className="btn-secondary-pill inline-flex items-center justify-center gap-2 whitespace-nowrap cursor-pointer transition-colors rounded-full font-semibold h-12 px-6 text-base"
              >
                Open report review
                <ArrowRight className="size-4" />
              </Link>
            </div>
          </article>
        </div>
      </section>

      {/* 4 Pillars of Absolute Clinical Fidelity */}
      <section className="space-y-6">
        <div>
          <p className="eyebrow flex items-center gap-2 text-coral">
            <span className="size-1.5 rounded-full bg-success"></span>
            Safety &amp; architecture principles
          </p>
          <h2 className="mt-2 text-2xl font-medium text-primary sm:text-3xl">
            Designed for absolute clinical fidelity
          </h2>
          <p className="mt-1 text-sm text-secondary-foreground">
            Deterministic logic, careful language, and an auditable trail—without autonomous clinical decisions.
          </p>
        </div>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {/* Pillar 1 */}
          <article className="surface p-5 border border-border/80 flex flex-col justify-between">
            <div>
              <div className="flex items-start justify-between">
                <span className="grid size-10 place-items-center rounded-xl bg-coral-soft text-coral">
                  <Workflow className="size-5" />
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-[0.65rem] font-semibold bg-coral-soft text-coral">
                  Zero hallucination
                </span>
              </div>
              <h3 className="mt-4 text-base font-semibold text-primary">
                Deterministic clinical rule engine
              </h3>
              <p className="mt-2 text-xs text-secondary-foreground leading-relaxed">
                Every example alert points to a known check and its reference; it does not invent an arbitrary treatment recommendation.
              </p>
            </div>
            <div className="mt-4 flex flex-wrap gap-1.5">
              <span className="rounded-md bg-panel-strong px-2 py-0.5 text-[0.65rem] font-medium text-secondary-foreground">Beers Criteria</span>
              <span className="rounded-md bg-panel-strong px-2 py-0.5 text-[0.65rem] font-medium text-secondary-foreground">FDA labels</span>
              <span className="rounded-md bg-panel-strong px-2 py-0.5 text-[0.65rem] font-medium text-secondary-foreground">Rule-bounded</span>
            </div>
          </article>

          {/* Pillar 2 */}
          <article className="surface p-5 border border-border/80 flex flex-col justify-between">
            <div>
              <div className="flex items-start justify-between">
                <span className="grid size-10 place-items-center rounded-xl bg-mint text-primary">
                  <Sparkles className="size-5" />
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-[0.65rem] font-semibold bg-mint text-mint-foreground">
                  Patient clarity
                </span>
              </div>
              <h3 className="mt-4 text-base font-semibold text-primary">
                Plain-language explanations
              </h3>
              <p className="mt-2 text-xs text-secondary-foreground leading-relaxed">
                Explains laboratory names and units in accessible terms while steering clear of definitive medical assertions.
              </p>
            </div>
            <div className="mt-4 flex flex-wrap gap-1.5">
              <span className="rounded-md bg-panel-strong px-2 py-0.5 text-[0.65rem] font-medium text-secondary-foreground">Clear phrasing</span>
              <span className="rounded-md bg-panel-strong px-2 py-0.5 text-[0.65rem] font-medium text-secondary-foreground">Everyday terms</span>
              <span className="rounded-md bg-panel-strong px-2 py-0.5 text-[0.65rem] font-medium text-secondary-foreground">Clinician prompts</span>
            </div>
          </article>

          {/* Pillar 3 */}
          <article className="surface p-5 border border-border/80 flex flex-col justify-between">
            <div>
              <div className="flex items-start justify-between">
                <span className="grid size-10 place-items-center rounded-xl bg-panel-strong text-primary">
                  <Layers className="size-5" />
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-[0.65rem] font-semibold bg-panel-strong text-secondary-foreground">
                  Strict boundaries
                </span>
              </div>
              <h3 className="mt-4 text-base font-semibold text-primary">
                No diagnostic drift
              </h3>
              <p className="mt-2 text-xs text-secondary-foreground leading-relaxed">
                Original values and reference ranges remain unaltered. The interface avoids speculating on possible underlying conditions.
              </p>
            </div>
            <div className="mt-4 flex flex-wrap gap-1.5">
              <span className="rounded-md bg-panel-strong px-2 py-0.5 text-[0.65rem] font-medium text-secondary-foreground">Preserved values</span>
              <span className="rounded-md bg-panel-strong px-2 py-0.5 text-[0.65rem] font-medium text-secondary-foreground">Unaltered numbers</span>
              <span className="rounded-md bg-panel-strong px-2 py-0.5 text-[0.65rem] font-medium text-secondary-foreground">Stated limits</span>
            </div>
          </article>

          {/* Pillar 4 */}
          <article className="surface p-5 border border-border/80 flex flex-col justify-between">
            <div>
              <div className="flex items-start justify-between">
                <span className="grid size-10 place-items-center rounded-xl bg-ink text-ink-foreground">
                  <Search className="size-5" />
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-[0.65rem] font-semibold bg-ink text-ink-foreground">
                  Traceable trail
                </span>
              </div>
              <h3 className="mt-4 text-base font-semibold text-primary">
                Traceable example reviews
              </h3>
              <p className="mt-2 text-xs text-secondary-foreground leading-relaxed">
                Illustrative checks link directly to predefined guidance for easy peer and clinical evaluation.
              </p>
            </div>
            <div className="mt-4 flex flex-wrap gap-1.5">
              <span className="rounded-md bg-panel-strong px-2 py-0.5 text-[0.65rem] font-medium text-secondary-foreground">Matched rule codes</span>
              <span className="rounded-md bg-panel-strong px-2 py-0.5 text-[0.65rem] font-medium text-secondary-foreground">FDA monographs</span>
              <span className="rounded-md bg-panel-strong px-2 py-0.5 text-[0.65rem] font-medium text-secondary-foreground">Audit ready</span>
            </div>
          </article>
        </div>
      </section>

      {/* Scope, Deliverables & Success Indicators */}
      <section className="space-y-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="eyebrow flex items-center gap-2 text-coral">
              <span className="size-1.5 rounded-full bg-success"></span>
              Engineering deliverable specifications
            </p>
            <h2 className="mt-2 text-2xl font-medium text-primary sm:text-3xl">
              Scope, deliverables &amp; success indicators
            </h2>
          </div>

          <div className="flex gap-2" role="tablist">
            <button
              onClick={() => setActiveTab('medication')}
              className={`inline-flex items-center gap-2 rounded-full border px-4 py-2 text-sm font-semibold transition-colors ${
                activeTab === 'medication'
                  ? 'border-ink bg-ink text-ink-foreground'
                  : 'border-border bg-card text-secondary-foreground hover:bg-panel'
              }`}
            >
              <ClipboardCheck className="size-4" />
              Medication safety
            </button>
            <button
              onClick={() => setActiveTab('report')}
              className={`inline-flex items-center gap-2 rounded-full border px-4 py-2 text-sm font-semibold transition-colors ${
                activeTab === 'report'
                  ? 'border-ink bg-ink text-ink-foreground'
                  : 'border-border bg-card text-secondary-foreground hover:bg-panel'
              }`}
            >
              <FileText className="size-4" />
              Medical report review
            </button>
          </div>
        </div>

        {/* Tab Content */}
        {activeTab === 'medication' ? (
          <div className="surface p-6 sm:p-7 border border-border/80 space-y-6">
            <div className="flex flex-col gap-4 rounded-2xl bg-ink p-5 text-ink-foreground sm:flex-row sm:items-center">
              <span className="grid size-10 place-items-center rounded-xl bg-ink-foreground/10 shrink-0">
                <ShieldCheck className="size-5" />
              </span>
              <div>
                <h3 className="text-base font-semibold">AI medication safety review</h3>
                <p className="text-xs text-ink-foreground/80 mt-0.5">
                  Evaluates synthetic prescriptions across high-risk medication categories and outputs deterministic alerts with source citations.
                </p>
              </div>
            </div>

            <div className="grid gap-6 md:grid-cols-3">
              <div className="rounded-2xl bg-panel p-5 border border-border/40 space-y-3">
                <h4 className="text-sm font-semibold text-primary flex items-center gap-2">
                  <span className="size-2 rounded-full bg-coral"></span>
                  Key Deliverables
                </h4>
                <ul className="space-y-2 text-xs text-secondary-foreground">
                  <li>• Dual-pipeline query router (Fast path &lt;50ms, Slow path Lynx-8B/MedGemma)</li>
                  <li>• RxNorm active ingredient &amp; ATC normalization</li>
                  <li>• Beers Criteria 2023 geriatric risk assessment</li>
                  <li>• Read-only dose immutability audit logging</li>
                </ul>
              </div>

              <div className="rounded-2xl bg-panel p-5 border border-border/40 space-y-3">
                <h4 className="text-sm font-semibold text-primary flex items-center gap-2">
                  <span className="size-2 rounded-full bg-mint-foreground"></span>
                  Benchmarking Criteria
                </h4>
                <ul className="space-y-2 text-xs text-secondary-foreground">
                  <li>• 70+ synthetic test cases covering polymedication</li>
                  <li>• High-risk combinations (Warfarin + Fluconazole, Apixaban + NSAIDs)</li>
                  <li>• Severe allergy cross-reactivity (Penicillin, Cephalosporin)</li>
                  <li>• Renal dosage adjustment thresholds (CKD Stages 3–5)</li>
                </ul>
              </div>

              <div className="rounded-2xl bg-panel p-5 border border-border/40 space-y-3">
                <h4 className="text-sm font-semibold text-primary flex items-center gap-2">
                  <span className="size-2 rounded-full bg-success"></span>
                  Success Indicators
                </h4>
                <ul className="space-y-2 text-xs text-secondary-foreground">
                  <li>• Zero hallucinations on deterministic rule checks</li>
                  <li>• 100% source attribution (Rule code, FDA monograph, Beers)</li>
                  <li>• Sub-100ms average deterministic execution latency</li>
                  <li>• Clear coverage boundary notice (SCOPE-LIMIT-04)</li>
                </ul>
              </div>
            </div>
          </div>
        ) : (
          <div className="surface p-6 sm:p-7 border border-border/80 space-y-6">
            <div className="flex flex-col gap-4 rounded-2xl bg-ink p-5 text-ink-foreground sm:flex-row sm:items-center">
              <span className="grid size-10 place-items-center rounded-xl bg-ink-foreground/10 shrink-0">
                <FileText className="size-5" />
              </span>
              <div>
                <h3 className="text-base font-semibold">Medical report simplification</h3>
                <p className="text-xs text-ink-foreground/80 mt-0.5">
                  Translates laboratory reports into accessible plain language while strictly preserving all original measurements and reference ranges.
                </p>
              </div>
            </div>

            <div className="grid gap-6 md:grid-cols-3">
              <div className="rounded-2xl bg-panel p-5 border border-border/40 space-y-3">
                <h4 className="text-sm font-semibold text-primary flex items-center gap-2">
                  <span className="size-2 rounded-full bg-coral"></span>
                  Key Deliverables
                </h4>
                <ul className="space-y-2 text-xs text-secondary-foreground">
                  <li>• Side-by-side display of original numerical values &amp; units</li>
                  <li>• Layperson definitions of biochemical analytes</li>
                  <li>• Zero diagnostic drift protocol (no disease speculation)</li>
                  <li>• Dynamic clinician discussion prompt generator</li>
                </ul>
              </div>

              <div className="rounded-2xl bg-panel p-5 border border-border/40 space-y-3">
                <h4 className="text-sm font-semibold text-primary flex items-center gap-2">
                  <span className="size-2 rounded-full bg-mint-foreground"></span>
                  Supported Test Panels
                </h4>
                <ul className="space-y-2 text-xs text-secondary-foreground">
                  <li>• Comprehensive Metabolic Panel (eGFR, Creatinine, Glucose, BUN)</li>
                  <li>• Hepatic Function &amp; Lipid Profile (ALT, AST, LDL, HDL, Triglycerides)</li>
                  <li>• Glycemic Control (HbA1c, Fasting Glucose)</li>
                  <li>• Complete Blood Count with differential (WBC, RBC, Platelets)</li>
                </ul>
              </div>

              <div className="rounded-2xl bg-panel p-5 border border-border/40 space-y-3">
                <h4 className="text-sm font-semibold text-primary flex items-center gap-2">
                  <span className="size-2 rounded-full bg-success"></span>
                  Success Indicators
                </h4>
                <ul className="space-y-2 text-xs text-secondary-foreground">
                  <li>• Exact numerical match between source lab and display table</li>
                  <li>• Verified readability at 8th-grade Flesch-Kincaid level</li>
                  <li>• Clear separation of observation from diagnostic interpretation</li>
                  <li>• Explicit clinical disclaimer on all printed/exported records</li>
                </ul>
              </div>
            </div>
          </div>
        )}
      </section>

      {/* Safety Notice Footer Card */}
      <section className="rounded-[1.75rem] bg-ink p-6 text-ink-foreground sm:p-8">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-start gap-4">
            <span className="grid size-11 place-items-center rounded-xl bg-ink-foreground/10 shrink-0">
              <ShieldAlert className="size-6 text-coral" />
            </span>
            <div className="space-y-1">
              <p className="eyebrow text-ink-foreground/75">
                FDA MDDS Non-Prescribing Boundary • Clinical Protocol
              </p>
              <h2 className="text-xl font-medium sm:text-2xl">
                Boundaries and Safeguards: Prototype Limits
              </h2>
              <p className="text-xs text-ink-foreground/80 max-w-2xl leading-relaxed">
                This software is an illustrative research prototype. It does not provide medical diagnosis, calculate pediatric dosages, or substitute for a qualified healthcare practitioner.
              </p>
            </div>
          </div>
          <Link
            to="/prescription-checker"
            className="btn-coral inline-flex items-center justify-center gap-2 whitespace-nowrap cursor-pointer transition-colors rounded-full font-semibold shadow-coral hover:brightness-105 active:scale-[0.98] h-12 px-6 text-base self-start lg:self-center"
          >
            Launch Clinical Safety Checker
            <ArrowRight className="size-4" />
          </Link>
        </div>
      </section>
    </div>
  );
};
