import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Mail,
  Send,
  CheckCircle2,
  ShieldCheck,
  FileCode,
  BookOpen,
  ArrowRight,
  AlertCircle,
} from 'lucide-react';

export const ContactPage: React.FC = () => {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [role, setRole] = useState('');
  const [message, setMessage] = useState('');
  const [attestation, setAttestation] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!attestation) {
      alert('Please confirm the synthetic-data attestation before submitting.');
      return;
    }
    setSubmitted(true);
  };

  return (
    <div className="mx-auto max-w-[1180px] space-y-6 px-4 py-6 sm:px-6 animate-rise">
      {/* Top Header Card */}
      <section className="surface flex flex-col gap-6 p-6 sm:p-7 md:flex-row md:items-end md:justify-between border border-border/80">
        <div className="max-w-3xl">
          <h1 className="text-3xl font-medium text-primary sm:text-4xl">
            Contact clinical review &amp; engineering
          </h1>
          <p className="mt-3 leading-relaxed text-secondary-foreground text-sm sm:text-base">
            Prepare a research inquiry, validation proposal, or prototype feedback for a synthetic-data review.
          </p>
        </div>
      </section>

      {/* 2-Column Grid */}
      <div className="grid items-start gap-6 lg:grid-cols-[1.6fr_1fr]">
        {/* Left Column: Form */}
        <section className="surface p-6 sm:p-7 border border-border/80 space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="eyebrow text-coral">Direct communication channel</p>
              <h2 className="mt-1 text-xl font-medium text-primary">
                Peer review &amp; triage form
              </h2>
            </div>
          </div>

          {submitted ? (
            <div className="rounded-2xl bg-mint/50 p-6 border border-mint text-center space-y-3 animate-rise">
              <div className="mx-auto grid size-12 place-items-center rounded-full bg-mint text-mint-foreground">
                <CheckCircle2 className="size-6 text-success" />
              </div>
              <h3 className="text-base font-semibold text-primary">
                Inquiry Logged Successfully
              </h3>
              <p className="text-xs text-secondary-foreground max-w-md mx-auto leading-relaxed">
                Thank you, <strong>{fullName}</strong>. Your feedback proposal has been recorded in the local CDS audit queue. For real-time updates, contact the engineering team directly.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSubmitted(false);
                  setFullName('');
                  setEmail('');
                  setMessage('');
                  setAttestation(false);
                }}
                className="btn-coral mt-2 inline-flex items-center justify-center gap-2 whitespace-nowrap cursor-pointer transition-colors rounded-full font-semibold shadow-coral hover:brightness-105 active:scale-[0.98] h-11 px-5 text-sm"
              >
                Submit another inquiry
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="text-xs font-semibold text-primary block">
                    Full name *
                  </label>
                  <input
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Dr. Eleanor Vance"
                    className="mt-1.5 w-full rounded-xl bg-card border border-border px-3.5 py-2.5 text-xs text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-primary shadow-xs"
                  />
                </div>

                <div>
                  <label className="text-xs font-semibold text-primary block">
                    Institutional email *
                  </label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="e.vance@medicalcenter.org"
                    className="mt-1.5 w-full rounded-xl bg-card border border-border px-3.5 py-2.5 text-xs text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-primary shadow-xs"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-semibold text-primary block">
                  Professional role *
                </label>
                <select
                  required
                  value={role}
                  onChange={(e) => setRole(e.target.value)}
                  className="mt-1.5 w-full rounded-xl bg-card border border-border px-3.5 py-2.5 text-xs text-foreground focus:outline-none focus:ring-1 focus:ring-primary shadow-xs cursor-pointer h-11"
                >
                  <option value="">Select your current role</option>
                  <option value="physician">Attending Physician / Hospitalist</option>
                  <option value="pharmacist">Clinical Pharmacist / PharmD</option>
                  <option value="researcher">Academic / Biomedical Researcher</option>
                  <option value="engineer">Health IT / Clinical Informatics Engineer</option>
                  <option value="student">Medical / Pharmacy Student</option>
                </select>
              </div>

              <div>
                <label className="text-xs font-semibold text-primary block">
                  Inquiry or validation proposal *
                </label>
                <textarea
                  required
                  rows={4}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Outline your question, benchmark dataset suggestion, or validation feedback here..."
                  className="mt-1.5 w-full rounded-xl bg-card border border-border px-3.5 py-2.5 text-xs text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-primary shadow-xs resize-none"
                />
              </div>

              <div className="rounded-xl bg-panel p-3.5 border border-border/50">
                <label className="flex items-start gap-2.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={attestation}
                    onChange={(e) => setAttestation(e.target.checked)}
                    className="mt-0.5 rounded border-border text-primary focus:ring-primary"
                  />
                  <span className="text-[11px] text-secondary-foreground leading-relaxed">
                    <strong>Privacy &amp; synthetic-data attestation:</strong> I confirm this message contains no Protected Health Information (PHI), personal medical records, or real patient identifiers.
                  </span>
                </label>
              </div>

              <button
                type="submit"
                className="btn-coral inline-flex items-center justify-center gap-2 whitespace-nowrap cursor-pointer transition-colors rounded-full font-semibold shadow-coral hover:brightness-105 active:scale-[0.98] h-12 px-6 text-base"
              >
                <Send className="size-4" />
                Submit review proposal
              </button>
            </form>
          )}
        </section>

        {/* Right Column: Documentation & Contact Info */}
        <div className="space-y-5">
          <section className="surface p-5 sm:p-6 border border-border/80 space-y-4">
            <h2 className="text-base font-semibold text-primary flex items-center gap-2">
              <BookOpen className="size-4 text-coral" />
              Prototype documentation
            </h2>
            <ul className="space-y-3 text-xs text-secondary-foreground">
              <li>
                <Link
                  to="/system-specs"
                  className="flex items-center justify-between p-2.5 rounded-xl bg-panel hover:bg-panel-strong hover:text-coral transition-colors group"
                >
                  <span className="font-medium text-primary group-hover:text-coral transition-colors">System Architecture &amp; Bounds</span>
                  <ArrowRight className="size-3.5 text-muted-foreground group-hover:text-coral transition-colors" />
                </Link>
              </li>
              <li>
                <Link
                  to="/prescription-checker"
                  className="flex items-center justify-between p-2.5 rounded-xl bg-panel hover:bg-panel-strong hover:text-coral transition-colors group"
                >
                  <span className="font-medium text-primary group-hover:text-coral transition-colors">Prescription Safety Workspace</span>
                  <ArrowRight className="size-3.5 text-muted-foreground group-hover:text-coral transition-colors" />
                </Link>
              </li>
              <li>
                <Link
                  to="/blood-report-analysis"
                  className="flex items-center justify-between p-2.5 rounded-xl bg-panel hover:bg-panel-strong hover:text-coral transition-colors group"
                >
                  <span className="font-medium text-primary group-hover:text-coral transition-colors">Lab Report Simplification</span>
                  <ArrowRight className="size-3.5 text-muted-foreground group-hover:text-coral transition-colors" />
                </Link>
              </li>
            </ul>
          </section>

          <section className="surface p-5 sm:p-6 border border-border/80 space-y-3">
            <h2 className="text-base font-semibold text-primary flex items-center gap-2">
              <Mail className="size-4 text-primary" />
              Direct Clinical Channels
            </h2>
            <p className="text-xs text-secondary-foreground leading-relaxed">
              For direct technical questions or to discuss clinical trial datasets:
            </p>
            <div className="rounded-xl bg-panel p-3 border border-border/50 text-xs font-mono text-primary">
              clinical-review@medcheck-cds.internal
            </div>
            <p className="text-[10px] text-muted-foreground">
              Monitored by the Clinical Safety &amp; Pharmacovigilance Working Group.
            </p>
          </section>
        </div>
      </div>

      {/* Regulatory Banner */}
      <div className="surface flex items-center gap-4 p-4 text-xs text-secondary-foreground border border-border/80">
        <span className="size-2 rounded-full bg-primary shrink-0"></span>
        <p className="flex-1">
          <strong>Regulatory notice:</strong> MedCheck is an illustrative research and engineering prototype, not a clinical diagnostic medical device or emergency service.
        </p>
        <span className="rounded-md bg-panel-strong px-2 py-0.5 font-mono text-[10px] text-muted-foreground whitespace-nowrap">
          Build preview v5.0
        </span>
      </div>
    </div>
  );
};
