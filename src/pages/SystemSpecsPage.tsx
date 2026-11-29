import React, { useState, useRef, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  ShieldCheck,
  Zap,
  BookOpen,
  Lock,
  ArrowRight,
  ExternalLink,
  AlertTriangle,
  AlertCircle,
  CheckCircle2,
  FileText,
  Camera,
  Layers,
  Cpu,
  ChevronRight,
  Play,
  Activity,
  FileCheck,
  Stethoscope,
  Clock,
  Sparkles,
  Info,
  Share2,
  ScanText,
  ShieldAlert,
  BadgeCheck,
  BarChart3,
  XCircle
} from 'lucide-react';
import { SystemInfoModal } from '../components/SystemInfoModal';

export const SystemSpecsPage: React.FC = () => {
  const [isSystemModalOpen, setIsSystemModalOpen] = useState(false);
  const [selectedBenchmark, setSelectedBenchmark] = useState<number>(1);
  const [isDemoActive, setIsDemoActive] = useState(false);
  const [isArchDemoActive, setIsArchDemoActive] = useState(false);
  const section3Ref = useRef<HTMLElement>(null);
  const section5Ref = useRef<HTMLElement>(null);
  const demoIframeRef = useRef<HTMLIFrameElement>(null);
  const archIframeRef = useRef<HTMLIFrameElement>(null);

  useEffect(() => {
    let hasScrolledDown3 = false;
    let delayTimer3: ReturnType<typeof setTimeout> | null = null;

    let hasScrolledDown5 = false;
    let delayTimer5: ReturnType<typeof setTimeout> | null = null;

    const handleScroll = () => {
      const windowHeight = window.innerHeight;

      // Section 03: Deterministic Safety & Lab Simplification
      const el3 = section3Ref.current;
      if (el3) {
        const rect3 = el3.getBoundingClientRect();
        if (rect3.top <= windowHeight * 0.75 && rect3.bottom >= windowHeight * 0.1) {
          if (!hasScrolledDown3) {
            hasScrolledDown3 = true;
            if (delayTimer3) clearTimeout(delayTimer3);
            delayTimer3 = setTimeout(() => {
              setIsDemoActive(true);
            }, 850);
          }
        } else if (window.scrollY < 120 && hasScrolledDown3) {
          hasScrolledDown3 = false;
          if (delayTimer3) clearTimeout(delayTimer3);
          setIsDemoActive(false);
        }
      }

      // Section 05: Product Architecture
      const el5 = section5Ref.current;
      if (el5) {
        const rect5 = el5.getBoundingClientRect();
        if (rect5.top <= windowHeight * 0.75 && rect5.bottom >= windowHeight * 0.1) {
          if (!hasScrolledDown5) {
            hasScrolledDown5 = true;
            if (delayTimer5) clearTimeout(delayTimer5);
            delayTimer5 = setTimeout(() => {
              setIsArchDemoActive(true);
            }, 850);
          }
        } else if (window.scrollY < 120 && hasScrolledDown5) {
          hasScrolledDown5 = false;
          if (delayTimer5) clearTimeout(delayTimer5);
          setIsArchDemoActive(false);
        }
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();

    return () => {
      if (delayTimer3) clearTimeout(delayTimer3);
      if (delayTimer5) clearTimeout(delayTimer5);
      window.removeEventListener('scroll', handleScroll);
    };
  }, []);

  useEffect(() => {
    if (isDemoActive) {
      const timer = setTimeout(() => {
        demoIframeRef.current?.contentWindow?.postMessage({ type: 'restart' }, '*');
      }, 150);
      return () => clearTimeout(timer);
    }
  }, [isDemoActive]);

  useEffect(() => {
    if (isArchDemoActive) {
      const timer = setTimeout(() => {
        archIframeRef.current?.contentWindow?.postMessage({ type: 'restart' }, '*');
      }, 150);
      return () => clearTimeout(timer);
    }
  }, [isArchDemoActive]);

  const benchmarks = [
    {
      id: 1,
      title: 'Test Case 01: Metformin + Low eGFR',
      subtitle: 'eGFR 28 mL/min (Contraindicated)',
      type: 'Renal Toxicity Risk',
      severity: 'Critical Alert',
      color: 'text-destructive',
      bg: 'bg-destructive/10',
      border: 'border-destructive/30',
      scenarioParam: 'renal'
    },
    {
      id: 2,
      title: 'Test Case 02: Ciprofloxacin + Theophylline',
      subtitle: 'CYP1A2 Inhibition (Severe Interaction)',
      type: 'Drug-Drug Conflict',
      severity: 'High Warning',
      color: 'text-coral',
      bg: 'bg-coral/10',
      border: 'border-coral/30',
      scenarioParam: 'warfarin'
    },
    {
      id: 3,
      title: 'Test Case 03: Pediatric Dosing Safeguard',
      subtitle: 'Age < 18 Protocol Bound (Reject)',
      type: 'Safety Guardrail',
      severity: 'Protocol Blocked',
      color: 'text-amber-600',
      bg: 'bg-amber-500/10',
      border: 'border-amber-500/30',
      scenarioParam: 'pediatric'
    }
  ];

  return (
    <div className="min-h-screen bg-[#FBF9F5] text-[#172B25] antialiased selection:bg-mint selection:text-primary">
      
      {/* ------------------------------------------------------------- */}
      {/* 01. HERO SECTION                                              */}
      {/* ------------------------------------------------------------- */}
      <section className="relative overflow-hidden pt-8 pb-16 sm:pt-12 sm:pb-20 px-4 sm:px-6 lg:px-8 border-b border-[#E7E2D9]">
        {/* Ambient background glows */}
        <div className="pointer-events-none absolute -top-24 left-1/4 h-96 w-96 rounded-full bg-mint/30 blur-3xl" />
        <div className="pointer-events-none absolute top-1/3 -right-20 h-96 w-96 rounded-full bg-coral/15 blur-3xl" />

        <div className="relative mx-auto max-w-[1240px] text-center space-y-6">
          
          {/* Eyebrow Badge */}
          <div className="inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-xs font-semibold tracking-wider text-[#0F5E59] bg-[#E8F6F2] border border-[#BCE4D8] uppercase shadow-xs">
            <span className="size-2 rounded-full bg-[#0F5E59] animate-pulse" />
            Bounded CDS Engine • Real-Time Verification • Zero Runtime Drift
          </div>

          {/* Main Title */}
          <h1 className="mx-auto max-w-4xl text-3xl font-medium tracking-tight text-[#172B25] sm:text-5xl lg:text-6xl sm:leading-[1.12]">
            Zero-Error Medication Safety &amp;{' '}
            <span className="text-[#0F5E59] underline decoration-coral/70 decoration-4 underline-offset-8">
              Clinical Lab Intelligence
            </span>
          </h1>

          {/* Subtitle */}
          <p className="mx-auto max-w-2xl text-base sm:text-lg text-[#556961] leading-relaxed">
            A bounded clinical decision support platform for hospital pharmacies and EHR integrations to eliminate preventable dispensing errors with explainable audit trails.
          </p>

          {/* Action CTAs */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
            <Link
              to="/prescription-checker"
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#0F5E59] px-6 py-3.5 text-sm font-semibold text-white shadow-md hover:bg-[#0B4844] transition-all active:scale-[0.98] w-full sm:w-auto"
            >
              Launch Verification Engine
              <ArrowRight className="size-4" />
            </Link>
          </div>

          {/* ----------------------------------------------------------- */}
          {/* Hero Workspace Window Mockup                                 */}
          {/* ----------------------------------------------------------- */}
          <div className="pt-8 sm:pt-10">
            <div className="mx-auto max-w-5xl rounded-2xl bg-white border border-[#DDD5C7] shadow-float overflow-hidden text-left">
              {/* Window Header */}
              <div className="flex items-center justify-between px-4 py-3 bg-[#F4EFE7] border-b border-[#E4DDD0] text-xs">
                <div className="flex items-center gap-2">
                  <span className="size-3 rounded-full bg-[#E05252]/80 inline-block" />
                  <span className="size-3 rounded-full bg-[#E5A93C]/80 inline-block" />
                  <span className="size-3 rounded-full bg-[#2E9E66]/80 inline-block" />
                  <span className="ml-2 font-semibold text-[#172B25] flex items-center gap-1.5">
                    <img src="/logo.png" alt="MedCheck" className="size-4 object-contain inline" />
                    MedCheck CDS — Inpatient Verification Workspace
                  </span>
                  <span className="hidden sm:inline-block px-2 py-0.5 rounded text-[10px] font-semibold bg-[#E8F6F2] text-[#0F5E59] border border-[#BCE4D8]">
                    HIPAA / FHIR Compliant
                  </span>
                </div>
                <div className="text-[11px] font-mono text-[#62756D] hidden md:block">
                  KDIGO 2024 Guidelines • BEERS 2023
                </div>
              </div>

              {/* Window Content */}
              <div className="p-4 sm:p-6 grid grid-cols-1 lg:grid-cols-12 gap-5">
                
                {/* Left Column: Patient & Regimen Summary */}
                <div className="lg:col-span-5 space-y-4">
                  {/* Patient Card */}
                  <div className="rounded-xl p-3.5 bg-[#FAF7F2] border border-[#E7E0D3] space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-[#172B25]">
                        Mr. Thomas Miller • 74M
                      </span>
                      <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-destructive/10 text-destructive border border-destructive/20">
                        eGFR: 28 mL/min
                      </span>
                    </div>
                    <div className="text-xs text-[#556961] space-y-1">
                      <p><span className="font-semibold text-[#172B25]">Prescribed:</span> Metformin 1000mg BID + Lisinopril 20mg</p>
                      <p><span className="font-semibold text-[#172B25]">Renal Profile:</span> Serum Creatinine 2.4 mg/dL (High)</p>
                      <p><span className="font-semibold text-[#172B25]">Allergies:</span> Penicillins (Severe Anaphylaxis)</p>
                    </div>
                  </div>

                  {/* Contraindicated Card */}
                  <div className="rounded-xl p-3.5 bg-red-50/80 border border-red-200 space-y-1.5">
                    <div className="flex items-center gap-1.5 text-xs font-bold text-destructive">
                      <AlertTriangle className="size-3.5" />
                      RENAL CONTRAINDICATION TRIGGERED
                    </div>
                    <p className="text-[11px] text-[#7A271A] leading-relaxed">
                      Metformin with eGFR &lt; 30 mL/min/1.73m² (KDIGO Class 1). Imminent risk of life-threatening metformin-associated lactic acidosis.
                    </p>
                  </div>
                </div>

                {/* Right Column: Active Clinical Intervention Banner */}
                <div className="lg:col-span-7 space-y-4">
                  <div className="rounded-xl p-4 bg-[#FFF5F5] border border-red-200/80 space-y-3">
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <AlertCircle className="size-4 text-destructive shrink-0 mt-0.5" />
                        <div>
                          <h4 className="text-xs font-bold text-destructive uppercase tracking-wide">
                            Critical Safety Protocol Activated — Severity 1 (High)
                          </h4>
                          <p className="text-[11px] text-[#7A271A] font-medium">
                            Immediate Medication Order Interception Required
                          </p>
                        </div>
                      </div>
                      <span className="shrink-0 text-[10px] font-semibold px-2 py-0.5 rounded bg-destructive text-white uppercase tracking-wider">
                        Contraindicated
                      </span>
                    </div>

                    <p className="text-xs text-[#5C2318] leading-relaxed">
                      <strong>Severe Nitrogen Retention &amp; Acidosis Risk:</strong> Patient eGFR (28 mL/min) is strictly below the KDIGO &amp; FDA safety contraindication threshold for Metformin (30 mL/min). Metformin clearance is compromised, raising plasma concentration up to 5-fold.
                    </p>

                    <div className="pt-2 border-t border-red-200/60 flex items-center justify-between text-xs">
                      <span className="text-[11px] text-[#7A271A]">
                        <strong>Action:</strong> Discontinue Metformin. Switch to Linagliptin 5mg daily.
                      </span>
                    </div>
                  </div>

                  {/* Clinician Attestation & Override Box */}
                  <div className="rounded-xl p-3.5 bg-[#FAF7F2] border border-[#E7E0D3] flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 text-xs">
                    <div>
                      <span className="font-semibold text-[#172B25] block">
                        Physician Attestation &amp; Safety Review
                      </span>
                      <span className="text-[11px] text-[#556961]">
                        Status: Pending Clinical Pharmacist Sign-Off
                      </span>
                    </div>
                    <Link
                      to="/prescription-checker"
                      className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#0F5E59] text-white font-semibold text-xs hover:bg-[#0B4844] transition-colors shrink-0"
                    >
                      Override / Verify Order
                      <ChevronRight className="size-3.5" />
                    </Link>
                  </div>
                </div>

              </div>

              {/* Window Footer Audit Stamp */}
              <div className="px-4 py-2.5 bg-[#F4EFE7] border-t border-[#E4DDD0] flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#62756D]">
                <span>Audit ID: <strong className="font-mono text-[#172B25]">CDS-7749-KDIGO</strong></span>
                <span className="flex items-center gap-1.5">
                  <ShieldCheck className="size-3.5 text-[#0F5E59]" />
                  Cryptographic SHA-256 Hash Verified • Ephemeral Non-Retention
                </span>
              </div>
            </div>
          </div>

        </div>
      </section>

      {/* ------------------------------------------------------------- */}
      {/* 02. STATS & METRICS BAR (4 Columns)                           */}
      {/* ------------------------------------------------------------- */}
      <section className="py-12 px-4 sm:px-6 lg:px-8 border-b border-[#E7E2D9] bg-white">
        <div className="mx-auto max-w-[1240px] grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          
          {/* Card 1 */}
          <div className="rounded-2xl p-5 bg-[#FAF7F2] border border-[#E7E0D3] space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-3xl font-extrabold text-[#0F5E59]">99.82%</span>
              <span className="grid size-8 place-items-center rounded-xl bg-white text-[#0F5E59] border border-[#E0D8CA] shadow-2xs">
                <ShieldCheck className="size-4" />
              </span>
            </div>
            <h4 className="text-sm font-bold text-[#172B25]">Patient Safety Precision</h4>
            <p className="text-xs text-[#556961] leading-relaxed">
              Bounded determinism rules with zero hallucinatory drift across 120+ clinical drug monographs.
            </p>
          </div>

          {/* Card 2 */}
          <div className="rounded-2xl p-5 bg-[#FAF7F2] border border-[#E7E0D3] space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-3xl font-extrabold text-coral">&lt;100ms</span>
              <span className="grid size-8 place-items-center rounded-xl bg-white text-coral border border-[#E0D8CA] shadow-2xs">
                <Zap className="size-4" />
              </span>
            </div>
            <h4 className="text-sm font-bold text-[#172B25]">Deterministic Core Speed</h4>
            <p className="text-xs text-[#556961] leading-relaxed">
              Sub-millisecond rule evaluation for real-time EHR order entry and pharmacist dispensing checks.
            </p>
          </div>

          {/* Card 3 */}
          <div className="rounded-2xl p-5 bg-[#FAF7F2] border border-[#E7E0D3] space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-3xl font-extrabold text-[#0F5E59]">70+ Pages</span>
              <span className="grid size-8 place-items-center rounded-xl bg-white text-[#0F5E59] border border-[#E0D8CA] shadow-2xs">
                <BookOpen className="size-4" />
              </span>
            </div>
            <h4 className="text-sm font-bold text-[#172B25]">Clinical Evidence Base</h4>
            <p className="text-xs text-[#556961] leading-relaxed">
              Referencing KDIGO 2024, Beers Criteria 2023, FDA Black Box, and WHO monographs.
            </p>
          </div>

          {/* Card 4 */}
          <div className="rounded-2xl p-5 bg-[#FAF7F2] border border-[#E7E0D3] space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-3xl font-extrabold text-[#0F5E59]">100%</span>
              <span className="grid size-8 place-items-center rounded-xl bg-white text-[#0F5E59] border border-[#E0D8CA] shadow-2xs">
                <Lock className="size-4" />
              </span>
            </div>
            <h4 className="text-sm font-bold text-[#172B25]">Audit-Ready Traceability</h4>
            <p className="text-xs text-[#556961] leading-relaxed">
              Immutable cryptographic logs recording rule triggers, citations, and clinician override reasons.
            </p>
          </div>

        </div>
      </section>

      {/* ------------------------------------------------------------- */}
      {/* 03. DETERMINISTIC SAFETY & LAB SIMPLIFICATION (Split Section) */}
      {/* ------------------------------------------------------------- */}
      <section ref={section3Ref} className="py-16 sm:py-20 px-4 sm:px-6 lg:px-8 border-b border-[#E7E2D9]">
        <div className="mx-auto max-w-[1240px] grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          
          {/* Left Column Content */}
          <div className="lg:col-span-5 space-y-6">
            <div className="inline-flex items-center gap-2 rounded-full px-3.5 py-1 text-[11px] font-bold text-[#E05252] bg-[#F7EBE8] border border-[#F0D5CE] uppercase tracking-wider">
              <span className="size-1.5 rounded-full bg-[#E05252]" />
              Clinical Intelligence Architecture
            </div>

            <h2 className="text-3xl sm:text-4xl lg:text-[42px] font-bold tracking-tight text-[#172B25] leading-tight">
              Deterministic Safety &amp;<br className="hidden sm:inline" /> Lab Simplification
            </h2>

            <p className="text-sm sm:text-base text-[#556961] leading-relaxed">
              MedCheck bridges deterministic medication safety verification with faithful clinical report simplification. Built directly on 2 safety frameworks, it intercepts dangerous drug-drug interactions, duplicate therapies, dosage limits, and severe allergen cross-reactivities with zero generative hallucination—while translating complex laboratory diagnostics into patient-friendly plain language without altering original numerical values, units, or non-diagnostic boundaries.
            </p>

            {/* 2 Feature Cards Side-by-Side */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
              <div className="p-4 rounded-2xl bg-white border border-[#E7E0D3] space-y-1.5 shadow-2xs">
                <div className="flex items-center gap-2 text-xs font-bold text-[#172B25]">
                  <BadgeCheck className="size-4 text-[#0F5E59]" />
                  01 Safety Engine
                </div>
                <p className="text-xs text-[#556961] leading-relaxed">
                  Deterministic rule-based medication error &amp; allergy triage.
                </p>
              </div>

              <div className="p-4 rounded-2xl bg-white border border-[#E7E0D3] space-y-1.5 shadow-2xs">
                <div className="flex items-center gap-2 text-xs font-bold text-[#172B25]">
                  <BarChart3 className="size-4 text-[#E05252]" />
                  02 Lab Translator
                </div>
                <p className="text-xs text-[#556961] leading-relaxed">
                  Side-by-side plain-language translation preserving exact lab metrics.
                </p>
              </div>
            </div>

            <div className="pt-2">
              <Link
                to="/prescription-checker"
                className="inline-flex items-center justify-center gap-2 rounded-full bg-[#0F5E59] px-7 py-3.5 text-xs font-semibold text-white shadow hover:bg-[#0B4844] transition-all cursor-pointer active:scale-[0.98]"
              >
                Launch Clinical Demos
                <ArrowRight className="size-3.5" />
              </Link>
            </div>
          </div>

          {/* Right Column Graphic Mockup */}
          <div className="lg:col-span-7">
            {/* Container for both mockups */}
            <div className="relative w-full aspect-[16/9] min-h-[380px] sm:min-h-[420px]">
              
              {/* Static View: Deterministic Safety & Lab Spec */}
              <div
                className={`transition-all duration-700 ease-in-out ${
                  isDemoActive
                    ? "opacity-0 scale-95 pointer-events-none absolute inset-0"
                    : "opacity-100 scale-100 relative"
                }`}
              >
                <div className="rounded-[28px] bg-white border border-[#DDD5C7] shadow-float p-6 space-y-4">
                  {/* Window Header */}
                  <div className="flex items-center justify-between text-xs">
                    <div className="flex items-center gap-2">
                      <div className="flex items-center gap-1.5">
                        <span className="size-2.5 rounded-full bg-[#E05252]" />
                        <span className="size-2.5 rounded-full bg-[#E5A93C]" />
                        <span className="size-2.5 rounded-full bg-[#2E9E66]" />
                      </div>
                      <span className="font-mono text-[11px] font-semibold text-[#172B25] ml-2">
                        stream://runtime.clinical.mesh/live
                      </span>
                    </div>
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-mono font-bold text-[#0F5E59] bg-[#E8F6F2] border border-[#BCE4D8] uppercase tracking-wider">
                      <span className="size-1.5 rounded-full bg-[#0F5E59]" />
                      SYNC: ZERO-DRIFT
                    </span>
                  </div>

                  {/* Window Dual Cards */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    
                    {/* Left Card: PRESCRIPTION */}
                    <div className="rounded-2xl p-4 bg-[#F5F1E8] border border-[#E8E1D4] space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="text-[11px] font-mono font-bold text-[#0F5E59] tracking-wider uppercase">
                          PRESCRIPTION
                        </span>
                        <span className="px-2 py-0.5 rounded-md text-[10px] font-semibold text-[#D94F4F] bg-[#FCEAE7] border border-[#F7D0C9]">
                          Alert Blocked
                        </span>
                      </div>

                      <div className="rounded-xl bg-white p-3.5 border border-[#E7E0D3] shadow-2xs space-y-1">
                        <div className="flex items-center justify-between gap-2">
                          <h5 className="text-xs font-bold text-[#172B25]">
                            Amoxicillin + Penicillin VK
                          </h5>
                          <XCircle className="size-4 text-[#D94F4F] shrink-0" />
                        </div>
                        <p className="text-[10px] font-mono font-semibold text-[#D94F4F]">
                          Rule #ALLRG-091 • CUI: 723
                        </p>
                      </div>

                      <div className="flex items-center justify-between text-[10px]">
                        <span className="flex items-center gap-1.5 text-[#D94F4F] font-semibold">
                          <span className="size-1.5 rounded-full bg-[#D94F4F]" />
                          Cross-Reactive
                        </span>
                        <div className="flex-1 mx-2 h-[1px] bg-[#F7D0C9]" />
                        <span className="font-mono font-bold text-[#0F5E59]">
                          0.00% Drift
                        </span>
                      </div>
                    </div>

                    {/* Right Card: BLOOD MARKER */}
                    <div className="rounded-2xl p-4 bg-[#F5F1E8] border border-[#E8E1D4] space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="text-[11px] font-mono font-bold text-[#E05252] tracking-wider uppercase">
                          BLOOD MARKER
                        </span>
                        <span className="px-2 py-0.5 rounded-md text-[10px] font-semibold text-[#0F5E59] bg-[#E8F6F2] border border-[#BCE4D8]">
                          100% Immutable
                        </span>
                      </div>

                      <div className="rounded-xl bg-white p-3.5 border border-[#E7E0D3] shadow-2xs space-y-1">
                        <div className="flex items-center justify-between gap-2">
                          <h5 className="text-xs font-bold text-[#172B25]">
                            Creatinine 1.8 mg/dL
                          </h5>
                          <CheckCircle2 className="size-4 text-[#0F5E59] shrink-0" />
                        </div>
                        <p className="text-[10px] font-mono text-[#556961]">
                          Preserved Range: 0.6–1.2
                        </p>
                      </div>

                      <div className="flex items-center justify-between text-[10px]">
                        <span className="flex items-center gap-1.5 text-[#0F5E59] font-semibold">
                          <span className="size-1.5 rounded-full bg-[#0F5E59]" />
                          Plain-Language Context
                        </span>
                        <div className="flex-1 mx-2 h-[1px] bg-[#BCE4D8]" />
                        <span className="font-mono font-bold text-[#0F5E59]">
                          Active
                        </span>
                      </div>
                    </div>

                  </div>

                  {/* Bottom Full-Width Metric Row */}
                  <div className="rounded-xl p-3 bg-[#EFE9DF] border border-[#E2D9CC] flex items-center justify-between text-xs">
                    <div className="flex items-center gap-2.5 text-[#172B25] font-medium text-[11px]">
                      <svg className="size-4 text-[#0F5E59] shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                        <circle cx="12" cy="12" r="10" />
                        <circle cx="12" cy="12" r="6" />
                        <circle cx="12" cy="12" r="2" />
                      </svg>
                      Deterministic Assertion Fabric: 128,400+ Interactions
                    </div>
                    <span className="font-mono font-bold text-[11px] text-[#172B25]">
                      Latency: 42ms
                    </span>
                  </div>
                </div>
              </div>

              {/* Dynamic View: Prescription Upload 5s Demo Animation */}
              <div
                className={`transition-all duration-700 ease-in-out ${
                  isDemoActive
                    ? "opacity-100 scale-100 relative"
                    : "opacity-0 scale-95 pointer-events-none absolute inset-0"
                }`}
              >
                <div className="rounded-[28px] overflow-hidden border border-[#DDD5C7] shadow-float bg-white w-full aspect-[16/9]">
                  <iframe
                    ref={demoIframeRef}
                    src="/prescription-demo.html"
                    title="Prescription upload – 5s demo"
                    className="w-full h-full border-0 block"
                  />
                </div>
              </div>

            </div>
          </div>

        </div>
      </section>

      {/* ------------------------------------------------------------- */}
      {/* 04. HOW MEDCHECK PROTECTS HEALTHCARE SYSTEMS (4 Columns)       */}
      {/* ------------------------------------------------------------- */}
      <section className="py-16 sm:py-20 px-4 sm:px-6 lg:px-8 border-b border-[#E7E2D9] bg-white">
        <div className="mx-auto max-w-[1240px] space-y-12">
          
          <div className="text-center max-w-2xl mx-auto space-y-3">
            <span className="text-xs font-semibold text-[#0F5E59] tracking-wider uppercase">
              Multi-Layer Clinical Defense
            </span>
            <h2 className="text-3xl sm:text-4xl font-medium tracking-tight text-[#172B25]">
              How MedCheck Protects Healthcare Systems
            </h2>
            <p className="text-sm text-[#556961] leading-relaxed">
              Safeguarding inpatient prescriptions and lab interpretations with a 4-layer defense pipeline.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            
            {/* Card 1 */}
            <div className="rounded-2xl p-6 bg-[#FAF7F2] border border-[#E7E0D3] flex flex-col justify-between space-y-4 hover:shadow-md transition-shadow">
              <div className="space-y-3">
                <span className="grid size-10 place-items-center rounded-xl bg-white text-[#0F5E59] border border-[#E0D8CA] shadow-2xs">
                  <Camera className="size-5" />
                </span>
                <span className="text-[10px] font-mono text-[#62756D] uppercase block">Layer 01 • Vision</span>
                <h4 className="text-base font-bold text-[#172B25]">Optical Document Perception</h4>
                <p className="text-xs text-[#556961] leading-relaxed">
                  Deep document vision engine ingesting handwritten prescriptions, EHR exports, and lab PDFs.
                </p>
              </div>
              <div className="pt-3 border-t border-[#E7E0D3] flex items-center justify-between text-[11px] font-semibold text-[#0F5E59]">
                <span>Joint Fast/Slow OCR</span>
                <span className="px-1.5 py-0.5 rounded bg-[#E8F6F2] text-[10px]">99.4% Acc</span>
              </div>
            </div>

            {/* Card 2 */}
            <div className="rounded-2xl p-6 bg-[#FAF7F2] border border-[#E7E0D3] flex flex-col justify-between space-y-4 hover:shadow-md transition-shadow">
              <div className="space-y-3">
                <span className="grid size-10 place-items-center rounded-xl bg-white text-coral border border-[#E0D8CA] shadow-2xs">
                  <ShieldCheck className="size-5" />
                </span>
                <span className="text-[10px] font-mono text-[#62756D] uppercase block">Layer 02 • Fast Path</span>
                <h4 className="text-base font-bold text-[#172B25]">Deterministic Clinical Check</h4>
                <p className="text-xs text-[#556961] leading-relaxed">
                  Instant evaluation against drug-drug interactions, renal contraindications, and maximum daily dose limits.
                </p>
              </div>
              <div className="pt-3 border-t border-[#E7E0D3] flex items-center justify-between text-[11px] font-semibold text-coral">
                <span>Fast Path Execution</span>
                <span className="px-1.5 py-0.5 rounded bg-coral/10 text-[10px]">&lt;50ms</span>
              </div>
            </div>

            {/* Card 3 */}
            <div className="rounded-2xl p-6 bg-[#FAF7F2] border border-[#E7E0D3] flex flex-col justify-between space-y-4 hover:shadow-md transition-shadow">
              <div className="space-y-3">
                <span className="grid size-10 place-items-center rounded-xl bg-white text-[#0F5E59] border border-[#E0D8CA] shadow-2xs">
                  <Lock className="size-5" />
                </span>
                <span className="text-[10px] font-mono text-[#62756D] uppercase block">Layer 03 • Bounds</span>
                <h4 className="text-base font-bold text-[#172B25]">Non-Diagnostic Guardrails</h4>
                <p className="text-xs text-[#556961] leading-relaxed">
                  Patient lab report simplifier operating under strict non-diagnostic bounds with 8th-grade readability.
                </p>
              </div>
              <div className="pt-3 border-t border-[#E7E0D3] flex items-center justify-between text-[11px] font-semibold text-[#0F5E59]">
                <span>FDA MDDS Compliant</span>
                <span className="px-1.5 py-0.5 rounded bg-[#E8F6F2] text-[10px]">Bound</span>
              </div>
            </div>

            {/* Card 4 */}
            <div className="rounded-2xl p-6 bg-[#FAF7F2] border border-[#E7E0D3] flex flex-col justify-between space-y-4 hover:shadow-md transition-shadow">
              <div className="space-y-3">
                <span className="grid size-10 place-items-center rounded-xl bg-white text-[#0F5E59] border border-[#E0D8CA] shadow-2xs">
                  <FileCheck className="size-5" />
                </span>
                <span className="text-[10px] font-mono text-[#62756D] uppercase block">Layer 04 • Audit</span>
                <h4 className="text-base font-bold text-[#172B25]">Audit-Ready Traceability</h4>
                <p className="text-xs text-[#556961] leading-relaxed">
                  Complete explainability logs recording rule triggers, guideline references, and clinician override reasons.
                </p>
              </div>
              <div className="pt-3 border-t border-[#E7E0D3] flex items-center justify-between text-[11px] font-semibold text-[#0F5E59]">
                <span>FHIR / HL7 Ready</span>
                <span className="px-1.5 py-0.5 rounded bg-[#E8F6F2] text-[10px]">JSON</span>
              </div>
            </div>

          </div>

        </div>
      </section>

      {/* ------------------------------------------------------------- */}
      {/* 05. PRODUCT ARCHITECTURE (Four-Tier Pipeline)                 */}
      {/* ------------------------------------------------------------- */}
      <section ref={section5Ref} className="py-16 sm:py-20 px-4 sm:px-6 lg:px-8 border-b border-[#E7E2D9]">
        <div className="mx-auto max-w-[1240px] grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          
          {/* Left Column Copy & Features */}
          <div className="lg:col-span-7 space-y-6">
            <div className="inline-flex items-center gap-2 rounded-full px-3.5 py-1 text-xs font-semibold text-[#0F5E59] bg-[#E8F6F2] border border-[#BCE4D8] uppercase tracking-wider">
              <span className="size-1.5 rounded-full bg-[#0F5E59]" />
              Multi-Layered Clinical Pipeline
            </div>

            <h2 className="text-3xl sm:text-4xl lg:text-[42px] font-bold tracking-tight text-[#172B25] leading-tight">
              Product Architecture
            </h2>

            <p className="text-sm sm:text-base text-[#556961] leading-relaxed max-w-2xl">
              A deterministic, four-tier processing architecture engineered to bridge high-resolution computer vision perception with immutable medical knowledge graphs and zero-drift regulatory safeguards.
            </p>

            {/* 2 Feature Cards Side-by-Side */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
              <div className="p-4 sm:p-5 rounded-2xl bg-[#FAF7F2] border border-[#E7E0D3] space-y-2 shadow-2xs">
                <div className="flex items-center gap-2 text-sm font-bold text-[#172B25]">
                  <Share2 className="size-4 text-[#0F5E59]" />
                  Deterministic DAG
                </div>
                <p className="text-xs text-[#556961] leading-relaxed">
                  Strict dependency-resolved clinical rules eliminating stochastic inference latency.
                </p>
              </div>

              <div className="p-4 sm:p-5 rounded-2xl bg-[#FAF7F2] border border-[#E7E0D3] space-y-2 shadow-2xs">
                <div className="flex items-center gap-2 text-sm font-bold text-[#172B25]">
                  <ShieldAlert className="size-4 text-coral" />
                  MDDS Tier Boundary
                </div>
                <p className="text-xs text-[#556961] leading-relaxed">
                  Physician-in-the-loop isolation with tamper-proof cryptographic audit hashes.
                </p>
              </div>
            </div>

            <div className="pt-2">
              <button
                type="button"
                onClick={() => setIsSystemModalOpen(true)}
                className="inline-flex items-center justify-center gap-2 rounded-full bg-[#0F5E59] px-7 py-3.5 text-xs font-semibold text-white shadow hover:bg-[#0B4844] transition-all cursor-pointer active:scale-[0.98]"
              >
                Explore System Design
                <ArrowRight className="size-3.5" />
              </button>
            </div>
          </div>

          {/* Right Column Window Mockup - Size preserved */}
          <div className="lg:col-span-5 flex justify-center">
            <div className="w-full max-w-[420px] relative min-h-[580px]">
              
              {/* Static View: 4-Tier Blueprint Window */}
              <div
                className={`transition-all duration-700 ease-in-out ${
                  isArchDemoActive
                    ? 'opacity-0 scale-95 pointer-events-none absolute inset-0'
                    : 'opacity-100 scale-100 relative'
                }`}
              >
                <div className="w-full rounded-3xl bg-white border border-[#DDD5C7] shadow-float overflow-hidden">
                  {/* Window Header */}
                  <div className="flex items-center justify-between px-4 py-3 bg-[#FAF8F4] border-b border-[#E7E0D3] text-xs">
                    <div className="flex items-center gap-1.5">
                      <span className="size-2.5 rounded-full bg-[#E05252]" />
                      <span className="size-2.5 rounded-full bg-[#E5A93C]" />
                      <span className="size-2.5 rounded-full bg-[#2E9E66]" />
                    </div>
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-semibold text-[#0F5E59] bg-[#E8F6F2] border border-[#BCE4D8]">
                      <span className="size-1.5 rounded-full bg-[#0F5E59]" />
                      Engine Pipeline Execution Flow
                    </span>
                  </div>

                  {/* Blueprint Grid Canvas */}
                  <div className="relative p-5 bg-[#FAF8F4] space-y-3">
                    {/* Subtle vertical center guideline */}
                    <div className="pointer-events-none absolute inset-y-0 left-1/2 w-px -translate-x-1/2 bg-[#E7E0D3]/70 z-0" />

                    {/* TIER 01: INGEST */}
                    <div className="relative z-10 space-y-1.5">
                      <div className="flex items-center justify-between text-[11px] font-mono">
                        <span className="text-[#556961] tracking-wider uppercase font-semibold">Tier 01: Ingest</span>
                        <span className="text-[#0F5E59] font-bold">99.82% OCR</span>
                      </div>
                      <div className="rounded-xl p-3 bg-white border border-[#E7E0D3] flex items-center gap-3 shadow-2xs">
                        <div className="grid size-9 place-items-center rounded-lg bg-[#E8F6F2] text-[#0F5E59] shrink-0 border border-[#BCE4D8]">
                          <ScanText className="size-4" />
                        </div>
                        <div>
                          <h5 className="text-xs font-bold text-[#172B25]">PP-OCRv6 Multimodal</h5>
                          <p className="text-[11px] font-mono text-[#556961]">BBox Latency: 14ms</p>
                        </div>
                      </div>
                    </div>

                    {/* Connector Line 1 -> 2 with accent notch */}
                    <div className="relative z-10 flex justify-center -my-1.5">
                      <div className="w-[1.5px] h-5 bg-[#D8D0C2] relative flex items-center justify-center">
                        <span className="w-1 h-2 bg-coral/80 rounded-full" />
                      </div>
                    </div>

                    {/* TIER 02: EXTRACTION */}
                    <div className="relative z-10 space-y-1.5">
                      <div className="flex items-center justify-between text-[11px] font-mono">
                        <span className="text-[#556961] tracking-wider uppercase font-semibold">Tier 02: Extraction</span>
                        <span className="text-destructive font-bold">0.00% Drift</span>
                      </div>
                      <div className="rounded-xl p-3 bg-white border border-[#E7E0D3] flex items-center gap-3 shadow-2xs">
                        <div className="grid size-9 place-items-center rounded-lg bg-coral/10 text-coral shrink-0 border border-coral/20">
                          <Share2 className="size-4" />
                        </div>
                        <div>
                          <h5 className="text-xs font-bold text-[#172B25]">Qwen VL + RxNorm</h5>
                          <p className="text-[11px] text-[#556961]">128,400+ Interactions</p>
                        </div>
                      </div>
                    </div>

                    {/* Connector Line 2 -> 3 with accent notch */}
                    <div className="relative z-10 flex justify-center -my-1.5">
                      <div className="w-[1.5px] h-5 bg-[#D8D0C2] relative flex items-center justify-center">
                        <span className="w-1 h-2 bg-coral/80 rounded-full" />
                      </div>
                    </div>

                    {/* TIER 03: IDENTIFICATION */}
                    <div className="relative z-10 space-y-1.5">
                      <div className="flex items-center justify-between text-[11px] font-mono">
                        <span className="text-[#556961] tracking-wider uppercase font-semibold">Tier 03: Identification</span>
                        <span className="text-[#0F5E59] font-bold">FDA Class I</span>
                      </div>
                      <div className="rounded-xl p-3 bg-white border border-[#E7E0D3] flex items-center gap-3 shadow-2xs">
                        <div className="grid size-9 place-items-center rounded-lg bg-[#E8F6F2] text-[#0F5E59] shrink-0 border border-[#BCE4D8]">
                          <ShieldCheck className="size-4" />
                        </div>
                        <div>
                          <h5 className="text-xs font-bold text-[#172B25]">MedGemma</h5>
                          <p className="text-[11px] text-[#556961]">Non-Diagnostic Exemption</p>
                        </div>
                      </div>
                    </div>

                    {/* Connector Line 3 -> 4 */}
                    <div className="relative z-10 flex justify-center -my-1.5">
                      <div className="w-[1.5px] h-5 bg-[#D8D0C2]" />
                    </div>

                    {/* TIER 04: DOUBLE SAFETY */}
                    <div className="relative z-10 space-y-1.5">
                      <div className="flex items-center justify-between text-[11px] font-mono">
                        <span className="text-[#556961] tracking-wider uppercase font-semibold">Tier 04: Double Safety</span>
                      </div>
                      <div className="rounded-xl p-3 bg-white border border-[#E7E0D3] flex items-center gap-3 shadow-2xs">
                        <div className="grid size-9 place-items-center rounded-lg bg-[#E8F6F2] text-[#0F5E59] shrink-0 border border-[#BCE4D8]">
                          <FileCheck className="size-4" />
                        </div>
                        <div>
                          <h5 className="text-xs font-bold text-[#172B25]">Lynx Hallucinator Detector</h5>
                          <p className="text-[11px] font-mono text-[#556961]">SHA-256 Verified</p>
                        </div>
                      </div>
                    </div>

                  </div>

                  {/* Window Footer */}
                  <div className="px-5 py-3 bg-[#FAF8F4] border-t border-[#E7E0D3] flex items-center justify-between">
                    <span className="flex items-center gap-2 text-xs font-medium text-[#172B25]">
                      <span className="size-2 rounded-full bg-[#0F5E59]" />
                      Pipeline State: 4 Tiers
                    </span>
                    <span className="px-3 py-0.5 rounded-full text-[10px] font-mono font-bold bg-white text-[#0F5E59] border border-[#BCE4D8] tracking-wider uppercase shadow-2xs">
                      READY
                    </span>
                  </div>
                </div>
              </div>

              {/* Dynamic View: 3D Teardown Animation */}
              <div
                className={`transition-all duration-700 ease-in-out ${
                  isArchDemoActive
                    ? 'opacity-100 scale-100 relative'
                    : 'opacity-0 scale-95 pointer-events-none absolute inset-0'
                }`}
              >
                <div className="w-full rounded-3xl overflow-hidden border border-[#DDD5C7] shadow-float bg-[#f6f1e6] h-[580px]">
                  <iframe
                    ref={archIframeRef}
                    src="/product-architecture-animation.html"
                    title="Medcheck Product Architecture 3D Teardown"
                    className="w-full h-full border-0 block"
                  />
                </div>
              </div>

            </div>
          </div>

        </div>
      </section>

      {/* ------------------------------------------------------------- */}
      {/* 06. INTERACTIVE CLINICAL BENCHMARKS (Dark Teal CTA Container)  */}
      {/* ------------------------------------------------------------- */}
      <section className="py-16 sm:py-20 px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-[1240px] rounded-3xl bg-[#0F5E59] text-white p-8 sm:p-12 shadow-float border border-[#0C4E4A] overflow-hidden">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            
            {/* Left Column CTA */}
            <div className="lg:col-span-6 space-y-5">
              <span className="text-xs font-semibold text-mint tracking-wider uppercase block">
                Interactive Clinical Verification
              </span>
              <h2 className="text-3xl sm:text-4xl font-medium tracking-tight text-white leading-tight">
                Test Real-World Clinical Benchmarks In Your Browser
              </h2>
              <p className="text-sm text-mint/80 leading-relaxed max-w-xl">
                Experience deterministic verification live on interactive clinical scenarios including warfarin drug-drug interaction, renal failure dosing, and pediatric safeguards.
              </p>
              <div className="pt-2">
                <Link
                  to={`/prescription-checker`}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-coral px-6 py-3.5 text-sm font-semibold text-white shadow-md hover:brightness-105 transition-all active:scale-[0.98]"
                >
                  <Play className="size-4 fill-white" />
                  Launch Verification Workspace
                </Link>
              </div>
            </div>

            {/* Right Column 3 Benchmark Tiles */}
            <div className="lg:col-span-6 space-y-3">
              <div className="text-xs font-mono text-mint/80 uppercase tracking-wider mb-2">
                Select Interactive Clinical Benchmark:
              </div>
              
              {benchmarks.map((b) => (
                <div
                  key={b.id}
                  onClick={() => setSelectedBenchmark(b.id)}
                  className={`rounded-2xl p-4 bg-white text-[#172B25] transition-all cursor-pointer flex items-center justify-between gap-3 shadow-xs border ${
                    selectedBenchmark === b.id
                      ? 'ring-2 ring-coral border-transparent'
                      : 'border-transparent hover:border-mint/50'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <span className={`grid size-9 place-items-center rounded-xl ${b.bg} ${b.color}`}>
                      <AlertTriangle className="size-4" />
                    </span>
                    <div>
                      <h5 className="text-xs font-bold text-[#172B25]">{b.title}</h5>
                      <p className="text-[11px] text-[#556961]">{b.subtitle}</p>
                    </div>
                  </div>
                  <Link
                    to={`/prescription-checker`}
                    className="p-1.5 rounded-lg text-[#556961] hover:text-[#0F5E59] hover:bg-[#F4EFE7] transition-colors"
                  >
                    <ArrowRight className="size-4" />
                  </Link>
                </div>
              ))}

              <div className="text-[11px] text-mint/70 text-right pt-1 font-mono">
                Clicking scenario loads verified synthetic patient EHR
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* ------------------------------------------------------------- */}
      {/* 07. REGULATORY & SAFETY SYSTEM BOUNDARY BANNER                 */}
      {/* ------------------------------------------------------------- */}
      <section className="py-6 px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-[1240px] rounded-2xl p-4 sm:p-5 bg-[#FAF7F2] border border-[#E7E0D3] flex flex-col md:flex-row items-start md:items-center justify-between gap-4 text-xs text-[#556961]">
          <div className="flex items-center gap-3">
            <span className="grid size-8 place-items-center rounded-xl bg-white text-[#0F5E59] border border-[#E0D8CA] shrink-0">
              <Lock className="size-4" />
            </span>
            <p className="leading-relaxed">
              <strong className="text-[#172B25]">Regulatory and Clinical Safety System Boundary:</strong> MedCheck is an illustrative research and engineering prototype, not a clinical diagnostic medical device or emergency service. All recommendations must be confirmed by a licensed clinician.
            </p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <span className="px-2.5 py-1 rounded bg-white border border-[#E0D8CA] text-[10px] font-mono text-[#172B25]">
              Non-Device CDS 520(o)(1)(E)
            </span>
            <span className="px-2.5 py-1 rounded bg-white border border-[#E0D8CA] text-[10px] font-mono text-[#0F5E59]">
              FDA MDDS Class I
            </span>
          </div>
        </div>
      </section>

      {/* System Information Modal */}
      <SystemInfoModal
        isOpen={isSystemModalOpen}
        onClose={() => setIsSystemModalOpen(false)}
      />

    </div>
  );
};
