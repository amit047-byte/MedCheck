import React from 'react';
import { Link } from 'react-router-dom';
import { ShieldAlert, CheckCircle2 } from 'lucide-react';

export const Footer: React.FC = () => {
  return (
    <footer className="mt-20 bg-panel border-t border-border/70">
      <div className="mx-auto grid max-w-[1180px] gap-8 px-6 py-12 md:grid-cols-[1.3fr_1fr_1fr] md:items-start">
        {/* Brand Column */}
        <div className="space-y-4">
          <Link to="/" className="flex items-center gap-2.5 group" aria-label="MedCheck home">
            <img 
              src="/logo.png" 
              alt="MedCheck logo" 
              className="size-9 object-contain group-hover:scale-105 transition-transform drop-shadow-xs" 
            />
            <span className="font-display text-xl font-medium tracking-tight text-primary">
              MedCheck<span className="text-xs ml-1 font-semibold text-coral uppercase tracking-wider font-sans">AI</span>
            </span>
          </Link>
          <p className="max-w-sm text-sm text-secondary-foreground leading-relaxed">
            Bounded medication safety checks and zero-drift report simplification engineered to assist qualified clinical professionals in reducing preventable adverse drug events.
          </p>
        </div>

        {/* Modules & Specifications */}
        <div className="space-y-3">
          <h3 className="eyebrow text-primary">Clinical Modules</h3>
          <ul className="space-y-2 text-sm text-secondary-foreground">
            <li>
              <Link to="/prescription-checker" className="hover:text-coral transition-colors flex items-center gap-1.5">
                <span className="text-coral">•</span> Module 01 · Prescription Checker
              </Link>
            </li>
            <li>
              <Link to="/blood-report-analysis" className="hover:text-coral transition-colors flex items-center gap-1.5">
                <span className="text-coral">•</span> Module 02 · Blood Report Analysis
              </Link>
            </li>
            <li>
              <Link to="/presentation" className="hover:text-coral transition-colors flex items-center gap-1.5">
                <span className="text-coral">•</span> Presentation &amp; Specifications
              </Link>
            </li>
            <li>
              <Link to="/contact" className="hover:text-coral transition-colors flex items-center gap-1.5">
                <span className="text-coral">•</span> Peer Review &amp; Triage Form
              </Link>
            </li>
          </ul>
        </div>

        {/* Regulatory & Safety Disclaimers */}
        <div className="space-y-3">
          <h3 className="eyebrow flex items-center gap-1.5 text-primary">
            <ShieldAlert className="size-3.5 text-coral" />
            Safety &amp; Regulatory Protocol
          </h3>
          <div className="rounded-xl bg-card p-3.5 border border-border/80 text-xs text-secondary-foreground space-y-2">
            <p className="font-semibold text-danger">
              Prototype Limits: No pediatric dosing.
            </p>
            <p className="text-[11px] leading-relaxed text-muted-foreground">
              Designed as an FDA MDDS non-prescribing research and decision support system. MedCheck AI does not diagnose diseases, issue independent prescriptions, or override clinician judgment.
            </p>
            <p className="text-[10px] text-muted-foreground/75 font-mono pt-1 border-t border-border/50">
              SHA-256 Validated • Golden Dataset (120+ Drugs) • Synthetic De-identified Records
            </p>
          </div>
        </div>
      </div>

      <div className="border-t border-border/60 py-4 text-center text-xs text-muted-foreground">
        © 2026 MedCheck Clinical Decision Support. Built with zero-drift determinism.
      </div>
    </footer>
  );
};
