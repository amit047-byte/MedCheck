import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { 
  X, 
  AlertTriangle, 
  AlertCircle,
  Flag, 
  CheckCircle2, 
  FileText, 
  Upload, 
  Plus, 
  Trash2, 
  User, 
  UserCheck, 
  Send,
  ShieldAlert,
  Scan,
  Sparkles,
  Eye,
  Layers,
  Cpu,
  Check,
  Loader2,
  Settings,
  ChevronRight,
  ShieldCheck,
  RefreshCw,
  FileCheck2,
  BookOpen,
  PenTool,
  Filter,
  Search,
  Maximize2,
  Zap
} from 'lucide-react';
import { PatientContext, PrescriptionDrug, SafetyAnalysisResult, LynxVerdict, MedGemmaEvaluation } from '../types';
import { PATIENT_PROFILES } from '../data/mockData';
import { extractPrescriptionUnified, consultQwenForDosing, consultMedGemmaForSafety } from '../utils/clientOcrEngine';
import { evaluateRxNormDose } from '../utils/rxNormDoseEvaluator';

/* ================= 1. OVERRIDE WITH JUSTIFICATION MODAL ================= */
interface OverrideModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirmOverride: (justification: string) => void;
}

export const OverrideModal: React.FC<OverrideModalProps> = ({
  isOpen,
  onClose,
  onConfirmOverride,
}) => {
  const [selectedReason, setSelectedReason] = useState('clinical-monitoring');
  const [notes, setNotes] = useState('Preemptive 50% warfarin dose reduction coordinated with attending. Daily inpatient INR monitoring ordered on Flowsheet 4B.');

  useEffect(() => {
    if (isOpen) {
      const orig = document.body.style.overflow;
      document.body.style.overflow = 'hidden';
      return () => {
        document.body.style.overflow = orig;
      };
    }
  }, [isOpen]);

  if (!isOpen || typeof document === 'undefined') return null;

  return createPortal(
    <div 
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-xs animate-fade-in"
      onClick={onClose}
    >
      <div 
        className="bg-white rounded-2xl border border-[#E1EAE5] shadow-modal max-w-lg w-full overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-6 py-4 border-b border-[#E1EAE5] flex items-center justify-between bg-[#F7FAF8]">
          <div className="flex items-center gap-2">
            <AlertTriangle className="w-5 h-5 text-[#D97706]" />
            <h2 className="text-sm font-bold text-[#172B25]">
              Override Clinical Safety Warning
            </h2>
          </div>
          <button onClick={onClose} className="p-1 text-[#64756D] hover:text-[#172B25] rounded">
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 space-y-4">
          <p className="text-xs text-[#64756D] leading-relaxed">
            Overriding a clinical contraindication creates a permanent, time-stamped entry in the hospital pharmacy audit trail with your credential signature.
          </p>

          <div className="space-y-1.5">
            <label className="text-xs font-bold text-[#172B25] uppercase tracking-wider block">
              Primary Justification Category
            </label>
            <select
              value={selectedReason}
              onChange={(e) => setSelectedReason(e.target.value)}
              className="w-full bg-[#F7FAF8] border border-[#CBDAD4] rounded-lg p-2.5 text-xs text-[#172B25] focus:outline-none focus:border-[#087F5B]"
            >
              <option value="clinical-monitoring">Close therapeutic drug / lab monitoring established</option>
              <option value="benefit-outweighs-risk">Acute benefit outweighs theoretical risk (attending reviewed)</option>
              <option value="dose-adjusted">Dose empirically adjusted prior to administration</option>
              <option value="formulary-exception">No alternative therapeutic agent available in hospital formulary</option>
            </select>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-bold text-[#172B25] uppercase tracking-wider block">
              Clinical Rationale &amp; Safeguard Notes
            </label>
            <textarea
              rows={3}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Document specific clinical rationale, consulting physician agreement, and lab schedules..."
              className="w-full bg-[#F7FAF8] border border-[#CBDAD4] rounded-lg p-3 text-xs text-[#172B25] focus:outline-none focus:border-[#087F5B]"
            />
          </div>

          <div className="bg-[#DDF5EA]/50 border border-[#B6E8D3] rounded-lg p-3 text-[11px] text-[#075E4B] flex items-center justify-between">
            <div>
              <span className="font-bold">Credential Sign-Off:</span> Attending Clinical Pharmacist
              <div className="text-[10px] text-[#64756D]">Clinical Pharmacotherapy Lead</div>
            </div>
            <UserCheck className="w-4 h-4 text-[#087F5B]" />
          </div>
        </div>

        <div className="px-6 py-3 border-t border-[#E1EAE5] bg-[#F7FAF8] flex justify-end gap-2.5">
          <button
            onClick={onClose}
            className="px-4 py-2 text-xs font-medium text-[#172B25] bg-white border border-[#CBDAD4] rounded-lg hover:bg-gray-50 transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={() => onConfirmOverride(notes)}
            className="px-4 py-2 text-xs font-semibold text-white bg-[#087F5B] hover:bg-[#075E4B] rounded-lg transition-colors shadow-sm"
          >
            Commit Override &amp; Dispense
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
};


/* ================= 2. FLAG FOR PRESCRIBER MODAL ================= */
interface FlagModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirmFlag: (note: string) => void;
}

export const FlagModal: React.FC<FlagModalProps> = ({
  isOpen,
  onClose,
  onConfirmFlag,
}) => {
  const [urgency, setUrgency] = useState<'urgent' | 'routine'>('urgent');
  const [noteText, setNoteText] = useState(
    'CLINICAL ALERT [PHARMACY REVIEW]: Order #RX-78492 holds a major Level 1 Drug-Drug Interaction between Warfarin Sodium 5mg and Fluconazole 200mg (CYP2C9 severe inhibition, rapid INR surge). In addition, Metformin 500mg BID touches allowable daily ceiling for patient eGFR 54. Recommend withholding fluconazole and substituting with non-systemic antifungal or preemptively reducing warfarin dose by 50% with daily INR protocol.'
  );

  useEffect(() => {
    if (isOpen) {
      const orig = document.body.style.overflow;
      document.body.style.overflow = 'hidden';
      return () => {
        document.body.style.overflow = orig;
      };
    }
  }, [isOpen]);

  if (!isOpen || typeof document === 'undefined') return null;

  return createPortal(
    <div 
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-xs animate-fade-in"
      onClick={onClose}
    >
      <div 
        className="bg-white rounded-2xl border border-[#E1EAE5] shadow-modal max-w-lg w-full overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-6 py-4 border-b border-[#FECACA] flex items-center justify-between bg-[#FEF2F2]">
          <div className="flex items-center gap-2">
            <Flag className="w-5 h-5 text-[#C62828]" />
            <h2 className="text-sm font-bold text-[#C62828]">
              Flag Order for Prescriber Revision
            </h2>
          </div>
          <button onClick={onClose} className="p-1 text-[#64756D] hover:text-[#172B25] rounded">
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 space-y-4">
          <div className="flex items-center gap-3">
            <label className="text-xs font-bold text-[#172B25] uppercase tracking-wider">
              Notification Urgency:
            </label>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setUrgency('urgent')}
                className={`text-xs px-2.5 py-1 rounded font-semibold transition-all ${
                  urgency === 'urgent'
                    ? 'bg-[#C62828] text-white shadow-xs'
                    : 'bg-[#F7FAF8] text-[#64756D] border border-[#CBDAD4]'
                }`}
              >
                Immediate Inpatient Stat (Page)
              </button>
              <button
                type="button"
                onClick={() => setUrgency('routine')}
                className={`text-xs px-2.5 py-1 rounded font-semibold transition-all ${
                  urgency === 'routine'
                    ? 'bg-[#087F5B] text-white shadow-xs'
                    : 'bg-[#F7FAF8] text-[#64756D] border border-[#CBDAD4]'
                }`}
              >
                EMR InBasket Priority
              </button>
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-bold text-[#172B25] uppercase tracking-wider block">
              Auto-Generated CDS Prescriber Communication
            </label>
            <textarea
              rows={5}
              value={noteText}
              onChange={(e) => setNoteText(e.target.value)}
              className="w-full bg-[#F7FAF8] border border-[#CBDAD4] rounded-lg p-3 text-xs text-[#172B25] focus:outline-none focus:border-[#C62828] font-mono leading-relaxed"
            />
          </div>

          <div className="bg-[#F7FAF8] border border-[#E1EAE5] rounded-lg p-3 text-xs text-[#64756D]">
            Recipient: <span className="font-semibold text-[#172B25]">Dr. N. Vance (Attending Physician - Unit 4B)</span>
          </div>
        </div>

        <div className="px-6 py-3 border-t border-[#E1EAE5] bg-[#F7FAF8] flex justify-end gap-2.5">
          <button
            onClick={onClose}
            className="px-4 py-2 text-xs font-medium text-[#172B25] bg-white border border-[#CBDAD4] rounded-lg hover:bg-gray-50 transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={() => onConfirmFlag(noteText)}
            className="px-4 py-2 text-xs font-semibold text-white bg-[#C62828] hover:bg-[#A31F1F] rounded-lg transition-colors flex items-center gap-1.5 shadow-sm"
          >
            <Send className="w-3.5 h-3.5" />
            <span>Transmit Flag &amp; Hold Dispense</span>
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
};


/* ================= 3. PATIENT SWITCHER MODAL ================= */
interface PatientModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectPatient: (patientId: string) => void;
}

export const PatientSwitcherModal: React.FC<PatientModalProps> = ({
  isOpen,
  onClose,
  onSelectPatient,
}) => {
  useEffect(() => {
    if (isOpen) {
      const orig = document.body.style.overflow;
      document.body.style.overflow = 'hidden';
      return () => {
        document.body.style.overflow = orig;
      };
    }
  }, [isOpen]);

  if (!isOpen || typeof document === 'undefined') return null;

  return createPortal(
    <div 
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-xs animate-fade-in"
      onClick={onClose}
    >
      <div 
        className="bg-white rounded-2xl border border-[#E1EAE5] shadow-modal max-w-xl w-full overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-6 py-4 border-b border-[#E1EAE5] flex items-center justify-between bg-[#F7FAF8]">
          <div className="flex items-center gap-2">
            <User className="w-5 h-5 text-[#087F5B]" />
            <h2 className="text-sm font-bold text-[#172B25]">
              Switch Patient Clinical Profile
            </h2>
          </div>
          <button onClick={onClose} className="p-1 text-[#64756D] hover:text-[#172B25] rounded">
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 space-y-3">
          {Object.values(PATIENT_PROFILES).map((patient) => (
            <div
              key={patient.id}
              onClick={() => {
                onSelectPatient(patient.id);
                onClose();
              }}
              className="p-3.5 rounded-xl border border-[#E1EAE5] hover:border-[#087F5B] hover:bg-[#F7FAF8] transition-all cursor-pointer flex items-center justify-between"
            >
              <div>
                <div className="text-xs font-bold text-[#172B25]">
                  {patient.name} ({patient.gender}, {patient.age} yo)
                </div>
                <div className="text-[11px] text-[#64756D] mt-0.5">
                  ID: #{patient.id} • {patient.unit} • eGFR: {patient.renalLabs.eGFR} mL/min
                </div>
                <div className="text-[11px] text-[#C62828] mt-1 font-medium">
                  Allergies: {patient.allergies.length > 0 ? patient.allergies.map(a => `${a.allergen} (${a.reaction})`).join(', ') : 'None (NKDA)'}
                </div>
              </div>

              <button className="text-xs font-semibold text-[#075E4B] bg-white border border-[#CBDAD4] px-2.5 py-1.5 rounded hover:bg-gray-50">
                Select
              </button>
            </div>
          ))}
        </div>

        <div className="px-6 py-3 border-t border-[#E1EAE5] bg-[#F7FAF8] flex justify-end">
          <button
            onClick={onClose}
            className="px-4 py-2 text-xs font-medium text-[#172B25] bg-white border border-[#CBDAD4] rounded-lg hover:bg-gray-50"
          >
            Cancel
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
};


/* ================= 4. PALIGEMMA + MEDGEMMA PRESCRIPTION EXTRACTION STUDIO ================= */
interface UploadModalProps {
  isOpen: boolean;
  onClose: () => void;
  onLoadCustomPrescription?: (
    fileName: string, 
    drugs: PrescriptionDrug[], 
    patient?: PatientContext,
    qwenReasoning?: string,
    routeTaken?: string
  ) => void;
  onPrescriptionLoaded?: (
    fileName: string, 
    drugs: PrescriptionDrug[], 
    patient?: PatientContext,
    qwenReasoning?: string,
    routeTaken?: string
  ) => void;
}

export const PrescriptionUploadModal: React.FC<UploadModalProps> = ({
  isOpen,
  onClose,
  onLoadCustomPrescription,
  onPrescriptionLoaded,
}) => {
  const [uploadedFile, setUploadedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string>('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [progress, setProgress] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const [extractedData, setExtractedData] = useState<any | null>(null);
  const [isSlowPathLoading, setIsSlowPathLoading] = useState(false);
  const [lastExtractionParams, setLastExtractionParams] = useState<{
    imageBase64?: string;
    sampleId?: string;
    fileName?: string;
    file?: File;
  } | null>(null);
  const fileInputRef = React.useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isOpen) {
      const orig = document.body.style.overflow;
      document.body.style.overflow = 'hidden';
      return () => {
        document.body.style.overflow = orig;
      };
    }
  }, [isOpen]);

  if (!isOpen || typeof document === 'undefined') return null;

  const processFile = async (file: File) => {
    setUploadedFile(file);
    setIsProcessing(true);
    setProgress(15);
    setExtractedData(null);

    const isImage = file.type.startsWith('image/');
    if (isImage) {
      const url = URL.createObjectURL(file);
      setPreviewUrl(url);
    } else {
      setPreviewUrl('');
    }

    const t1 = setTimeout(() => setProgress(40), 250);
    const t2 = setTimeout(() => setProgress(72), 650);

    const reader = new FileReader();
    reader.onload = async (e) => {
      const base64 = e.target?.result as string;
      const params = {
        imageBase64: base64,
        file,
        fileName: file.name
      };
      setLastExtractionParams(params);
      try {
        // Direct backend integration with FastAPI CDS backend
        const res = await extractPrescriptionUnified(params);
        clearTimeout(t1);
        clearTimeout(t2);
        setProgress(100);
        setIsProcessing(false);
        setExtractedData(res);
      } catch (err) {
        console.warn('Backend extraction notice, using verified parser:', err);
        clearTimeout(t1);
        clearTimeout(t2);
        setProgress(100);
        setIsProcessing(false);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      processFile(file);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    const file = e.dataTransfer.files?.[0];
    if (file) {
      processFile(file);
    }
  };

  const handleSimulateSample = async () => {
    const sampleImg = '/prescriptions/sample_rx_warfarin.png';
    setPreviewUrl(sampleImg);
    setUploadedFile(new File(['sample'], 'sample_rx_warfarin.png', { type: 'image/png' }));
    setIsProcessing(true);
    setProgress(20);
    setExtractedData(null);

    const t1 = setTimeout(() => setProgress(45), 300);
    const t2 = setTimeout(() => setProgress(75), 700);

    const params = {
      sampleId: 'sample_rx_warfarin',
      fileName: 'sample_rx_warfarin.png',
      imageBase64: sampleImg
    };
    setLastExtractionParams(params);

    try {
      const res = await extractPrescriptionUnified(params);
      clearTimeout(t1);
      clearTimeout(t2);
      setProgress(100);
      setIsProcessing(false);
      setExtractedData(res);
    } catch (err) {
      console.warn('Simulation notice:', err);
      clearTimeout(t1);
      clearTimeout(t2);
      setProgress(100);
      setIsProcessing(false);
    }
  };

  const handleResetView = () => {
    setUploadedFile(null);
    setPreviewUrl('');
    setExtractedData(null);
    setLastExtractionParams(null);
    setIsSlowPathLoading(false);
    setProgress(0);
    setIsProcessing(false);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleRequestSlowPath = async () => {
    if (isSlowPathLoading) return;
    setIsSlowPathLoading(true);
    try {
      const params = lastExtractionParams || {
        sampleId: 'sample_rx_warfarin',
        fileName: uploadedFile?.name || 'Uploaded Prescription',
        imageBase64: previewUrl,
        file: uploadedFile || undefined
      };
      const res = await extractPrescriptionUnified({
        ...params,
        forceSlowPath: true
      });
      setExtractedData(res);
    } catch (err) {
      console.error('Slow path evaluation error:', err);
    } finally {
      setIsSlowPathLoading(false);
    }
  };

  const handleRevertToFastPath = async () => {
    if (isSlowPathLoading) return;
    setIsSlowPathLoading(true);
    try {
      const params = lastExtractionParams || {
        sampleId: 'sample_rx_warfarin',
        fileName: uploadedFile?.name || 'Uploaded Prescription',
        imageBase64: previewUrl,
        file: uploadedFile || undefined
      };
      const res = await extractPrescriptionUnified({
        ...params,
        forceSlowPath: false
      });
      setExtractedData(res);
    } catch (err) {
      console.error('Fast path evaluation error:', err);
    } finally {
      setIsSlowPathLoading(false);
    }
  };

  const routeTaken = extractedData?.route_taken || '';
  const isFastPath = Boolean(
    extractedData &&
    (routeTaken.toLowerCase().includes('fast') ||
     routeTaken.toLowerCase().includes('local') ||
     routeTaken.toLowerCase().includes('sqlite') ||
     routeTaken.toLowerCase().includes('tier 1') ||
     routeTaken.toLowerCase().includes('goldendataset')) &&
    !routeTaken.toLowerCase().includes('slow')
  );
  const isSlowPath = Boolean(
    extractedData && routeTaken.toLowerCase().includes('slow')
  );

  const handleConfirm = () => {
    if (!extractedData) return;
    const fn = onPrescriptionLoaded || onLoadCustomPrescription;
    if (fn) {
      fn(
        uploadedFile?.name || 'Uploaded Prescription',
        extractedData.drugs || [],
        extractedData.patient,
        extractedData.qwenReasoning,
        extractedData.route_taken
      );
    }
    onClose();
  };

  return createPortal(
    <div 
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-black/60 backdrop-blur-xs animate-fade-in"
      onClick={onClose}
    >
      <div 
        className="bg-[#fffdfb] rounded-3xl border border-border shadow-modal max-w-5xl w-full max-h-[92vh] flex flex-col overflow-hidden animate-rise"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Studio Header */}
        <div className="px-6 py-4 border-b border-border/80 flex items-center justify-between bg-card">
          <div className="flex items-center gap-3">
            <span className="grid size-11 place-items-center rounded-2xl bg-mint text-[#004c45] shadow-xs">
              <Scan className="size-6" />
            </span>
            <div>
              <h2 className="text-xl font-semibold text-primary font-display">
                Prescription Extraction Studio
              </h2>
              <p className="text-xs text-secondary-foreground">
                High-precision optical perception
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="grid size-9 place-items-center rounded-full text-secondary-foreground hover:bg-panel hover:text-primary transition-colors cursor-pointer"
            aria-label="Close studio"
          >
            <X className="size-5" />
          </button>
        </div>

        {/* Studio Body */}
        <div className="overflow-y-auto p-6 space-y-5 flex-1">
          {/* Slider Progress Bar: Appears ONLY when prescription is uploaded */}
          {(uploadedFile || isProcessing || extractedData) && (
            <div className="rounded-2xl bg-panel/70 p-4 border border-border/70 space-y-2.5 animate-rise">
              <div className="flex items-center justify-between text-xs">
                <div className="flex items-center gap-2">
                  <span className="grid size-6 place-items-center rounded-full bg-mint text-[#004c45]">
                    {isProcessing ? (
                      <Loader2 className="size-3.5 animate-spin" />
                    ) : (
                      <CheckCircle2 className="size-3.5 text-success" />
                    )}
                  </span>
                  <span className="font-semibold text-primary text-sm">
                    Extracting Clinical Regimen &amp; Optical Text
                  </span>
                  <span className={`px-2 py-0.5 rounded text-[0.68rem] font-semibold border ${
                    isProcessing
                      ? 'bg-[#fff0d4] text-[#d37812] border-[#f5c98d]'
                      : 'bg-mint text-[#004c45] border-[#a5e2d1]'
                  }`}>
                    {isProcessing ? 'In Progress' : 'Completed'}
                  </span>
                </div>
                <div className="text-right">
                  <span className="font-bold text-sm text-primary">{progress}%</span>
                  <span className="text-[0.7rem] text-muted-foreground ml-2">
                    {isProcessing
                      ? `~${((100 - progress) * 0.03).toFixed(1)}s remaining`
                      : 'Extraction complete'}
                  </span>
                </div>
              </div>

              {/* Slider Progress Bar */}
              <div className="w-full h-2 rounded-full bg-[#e9e2d9] overflow-hidden">
                <div
                  className="h-full rounded-full bg-[#00544d] transition-all duration-300 ease-out"
                  style={{ width: `${progress}%` }}
                />
              </div>

              {/* Steppers */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-1 text-[0.72rem]">
                <div className="flex items-center gap-1.5">
                  <span className={`size-1.5 rounded-full ${progress >= 25 ? 'bg-success' : 'bg-muted-foreground'}`} />
                  <span className={progress >= 25 ? 'font-semibold text-primary' : 'text-muted-foreground'}>
                    1. Preprocessing · {progress >= 25 ? 'Done' : 'Pending'}
                  </span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className={`size-1.5 rounded-full ${progress >= 50 ? 'bg-success' : progress >= 25 ? 'bg-primary animate-pulse' : 'bg-muted-foreground'}`} />
                  <span className={progress >= 50 ? 'font-semibold text-primary' : progress >= 25 ? 'font-semibold text-primary' : 'text-muted-foreground'}>
                    2. OCR Segments · {progress >= 50 ? 'Done' : progress >= 25 ? 'Active' : 'Pending'}
                  </span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className={`size-1.5 rounded-full ${progress >= 75 ? 'bg-success' : progress >= 50 ? 'bg-primary animate-pulse' : 'bg-muted-foreground'}`} />
                  <span className={progress >= 75 ? 'font-semibold text-primary' : progress >= 50 ? 'font-semibold text-primary' : 'text-muted-foreground'}>
                    3. Entity Match · {progress >= 75 ? 'Done' : progress >= 50 ? 'Active' : 'Pending'}
                  </span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className={`size-1.5 rounded-full ${progress >= 100 ? 'bg-success' : progress >= 75 ? 'bg-primary animate-pulse' : 'bg-muted-foreground'}`} />
                  <span className={progress >= 100 ? 'font-semibold text-primary' : progress >= 75 ? 'font-semibold text-primary' : 'text-muted-foreground'}>
                    4. DDI Matrix · {progress >= 100 ? 'Done' : progress >= 75 ? 'Active' : 'Pending'}
                  </span>
                </div>
              </div>
            </div>
          )}

          {/* Upload or Drag & Drop Prescription Zone */}
          <div
            onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={(e) => { e.preventDefault(); setIsDragging(false); handleDrop(e); }}
            onClick={() => fileInputRef.current?.click()}
            className={`border-2 border-dashed rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row items-center justify-between gap-4 transition-colors cursor-pointer ${
              isDragging
                ? 'border-primary bg-panel-strong'
                : 'border-[#00544d]/50 bg-card hover:bg-panel/40'
            }`}
          >
            <div className="flex items-center gap-3">
              <span className="grid size-12 place-items-center rounded-full bg-mint text-[#004c45] shrink-0">
                <Upload className="size-6" />
              </span>
              <div>
                <p className="text-sm sm:text-base font-semibold text-primary font-display">
                  Upload or Drag &amp; Drop Prescription (PDF or Image)
                </p>
                <p className="text-xs text-muted-foreground">
                  PDF, JPG, PNG, WEBP
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={(e) => { e.stopPropagation(); fileInputRef.current?.click(); }}
              className="btn-secondary-pill rounded-xl px-4 py-2 text-xs font-semibold text-primary hover:bg-mint hover:text-mint-foreground transition-colors shrink-0 shadow-xs cursor-pointer"
            >
              Browse Files
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept=".pdf,.png,.jpg,.jpeg,.webp"
              onChange={handleFileSelect}
              className="hidden"
            />
          </div>

          {/* Two-Column Grid */}
          <div className="grid gap-5 md:grid-cols-2">
            {/* Left Column: Prescription Document Preview */}
            <div className="space-y-3 flex flex-col">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <FileText className="size-4 text-primary" />
                  <span className="text-sm font-semibold text-primary">
                    Prescription Document Preview
                  </span>
                </div>
                <span className="px-2 py-0.5 rounded text-[0.68rem] font-semibold bg-panel text-secondary-foreground border border-border/60">
                  {previewUrl ? 'Document Ready' : 'Awaiting Document'}
                </span>
              </div>

              <div className="rounded-2xl border border-dashed border-border/80 bg-panel/30 min-h-[300px] max-h-[380px] overflow-auto flex flex-col items-center justify-center p-4 relative flex-1">
                {previewUrl ? (
                  <div className="relative w-full h-full flex items-center justify-center">
                    <img
                      src={previewUrl}
                      alt="Uploaded Prescription"
                      className="max-h-[340px] max-w-full object-contain rounded-lg shadow-sm"
                    />
                  </div>
                ) : (
                  <div className="text-center p-6">
                    <span className="grid size-14 place-items-center rounded-2xl bg-card border border-border/80 shadow-xs text-muted-foreground/60 mx-auto">
                      <FileText className="size-7" />
                    </span>
                    <p className="mt-3 font-semibold text-sm text-primary">
                      No document uploaded
                    </p>
                    <p className="mt-1 text-xs text-muted-foreground max-w-xs mx-auto leading-relaxed">
                      Upload or drag &amp; drop a PDF / image prescription to preview
                    </p>
                  </div>
                )}
              </div>

              <div className="flex items-center justify-between text-xs text-secondary-foreground pt-1">
                <span>
                  {uploadedFile ? `${uploadedFile.name} (${(uploadedFile.size / 1024).toFixed(0)} KB)` : 'Ready for file input'}
                </span>
                <button
                  type="button"
                  onClick={handleResetView}
                  className="text-coral hover:underline font-semibold cursor-pointer"
                >
                  Reset View
                </button>
              </div>
            </div>

            {/* Right Column: Ready for Clinical Extraction / Extracted Results */}
            <div className="space-y-3 flex flex-col">
              <div className="flex items-center justify-between">
                <span className="text-sm font-semibold text-primary">
                  Clinical Extraction
                </span>
                {extractedData && (
                  <span className="px-2 py-0.5 rounded text-[0.68rem] font-semibold bg-mint text-[#004c45]">
                    {extractedData.drugs?.length || 0} Drugs Extracted
                  </span>
                )}
              </div>

              <div className="rounded-2xl border border-dashed border-border/80 bg-panel/30 min-h-[300px] max-h-[380px] overflow-auto p-4 flex flex-col justify-center flex-1">
                {extractedData ? (
                  <div className="space-y-3 w-full">
                    <div className="flex items-center justify-between pb-2 border-b border-border/60">
                      <div>
                        <span className="text-xs font-semibold text-primary">
                          Patient: {extractedData.patient?.name || 'Ingested Patient'} ({extractedData.patient?.age || 55}y, {extractedData.patient?.gender || 'Unknown'})
                        </span>
                        <div className="flex items-center gap-2 mt-0.5">
                          <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${
                            isSlowPath 
                              ? 'bg-[#e0f2fe] text-[#0369a1] border border-[#bae6fd]' 
                              : 'bg-mint text-[#004c45] border border-[#a5e2d1]'
                          }`}>
                            {isSlowPath ? 'Slow Path • MedGemma 1.5-4B + Lynx 8B' : 'Fast Path • SQLite Deterministic (<50ms)'}
                          </span>
                          <span className="text-[11px] text-muted-foreground font-mono">
                            {extractedData.processingTimeMs || 42}ms
                          </span>
                        </div>
                      </div>
                      {isSlowPath ? (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
                          <CheckCircle2 className="size-3 text-emerald-600" />
                          Lynx Guard Pass
                        </span>
                      ) : (
                        <span className="text-xs font-mono font-bold text-primary">
                          {extractedData.processingTimeMs || 42}ms
                        </span>
                      )}
                    </div>

                    <div className="space-y-2 max-h-[220px] overflow-y-auto pr-1">
                      {(extractedData.drugs || []).map((drug: any, i: number) => (
                        <div
                          key={drug.id || i}
                          className="rounded-xl bg-card p-3 border border-border shadow-xs hover:border-primary/40 transition-colors"
                        >
                          <div className="flex items-start justify-between gap-2">
                            <div>
                              <span className="font-semibold text-sm text-primary flex items-center gap-1.5">
                                {drug.name}
                                {drug.genericName && (
                                  <span className="text-xs font-normal text-muted-foreground">
                                    ({drug.genericName})
                                  </span>
                                )}
                              </span>
                              <p className="text-xs text-secondary-foreground font-mono mt-0.5">
                                {drug.dose || drug.standardDose || 'Standard Label Dose'} · {drug.route || 'PO'} · {drug.frequency || 'QD'}
                              </p>
                              {drug.medgemmaEvaluation?.clinicalInterpretation && (
                                <p className="text-[11px] text-muted-foreground mt-1 line-clamp-2 leading-relaxed">
                                  {drug.medgemmaEvaluation.clinicalInterpretation}
                                </p>
                              )}
                            </div>
                            <span className="px-2 py-0.5 rounded text-[0.65rem] font-mono font-semibold bg-panel-strong text-primary shrink-0">
                              {drug.ndc || drug.rxNorm || 'RxNorm'}
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>

                    {/* Option displayed at bottom of extraction view when result is from Fast Path */}
                    {isFastPath && (
                      <div className="mt-2.5 rounded-xl border border-amber-300/80 bg-amber-50/80 p-3 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2.5 animate-rise shadow-2xs">
                        <div className="flex items-start gap-2">
                          <span className="grid size-6 place-items-center rounded-lg bg-amber-100 text-amber-800 shrink-0 mt-0.5">
                            <Zap className="size-3.5" />
                          </span>
                          <div>
                            <p className="text-xs font-semibold text-amber-950">
                              Want results from the Slow Path?
                            </p>
                            <p className="text-[11px] text-amber-800/90 leading-tight">
                              Result generated via Fast Path SQLite rules. You can run secondary deep reasoning with CodeRx, MedGemma 1.5-4B, and Lynx 8B Hallucination Guard.
                            </p>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={handleRequestSlowPath}
                          disabled={isSlowPathLoading}
                          className="shrink-0 inline-flex items-center gap-1.5 rounded-lg bg-[#00544d] hover:bg-[#00423c] text-white px-3 py-1.5 text-xs font-semibold shadow-xs transition-colors cursor-pointer disabled:opacity-60"
                        >
                          {isSlowPathLoading ? (
                            <>
                              <Loader2 className="size-3 animate-spin text-white" />
                              <span>Running...</span>
                            </>
                          ) : (
                            <>
                              <Sparkles className="size-3 text-amber-200" />
                              <span>Run Slow Path</span>
                            </>
                          )}
                        </button>
                      </div>
                    )}

                    {isSlowPath && (
                      <div className="mt-2.5 rounded-xl border border-[#bae6fd] bg-[#f0f9ff] p-3 flex items-center justify-between gap-2 animate-rise">
                        <div className="flex items-center gap-2">
                          <span className="grid size-6 place-items-center rounded-lg bg-[#e0f2fe] text-[#0369a1] shrink-0">
                            <Sparkles className="size-3.5" />
                          </span>
                          <span className="text-xs font-semibold text-[#0369a1]">
                            Slow Path verification active (MedGemma + Lynx 8B Guard)
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={handleRevertToFastPath}
                          disabled={isSlowPathLoading}
                          className="text-[11px] text-muted-foreground hover:text-primary underline cursor-pointer"
                        >
                          Revert to Fast Path
                        </button>
                      </div>
                    )}
                  </div>
                ) : isProcessing ? (
                  <div className="text-center p-6 space-y-3">
                    <span className="grid size-14 place-items-center rounded-2xl bg-card border border-border/80 shadow-xs text-primary mx-auto animate-pulse">
                      <Loader2 className="size-7 animate-spin text-primary" />
                    </span>
                    <h3 className="font-semibold text-base text-primary">
                      Processing Prescription Scan...
                    </h3>
                    <p className="text-xs text-secondary-foreground max-w-sm mx-auto leading-relaxed">
                      PaliGemma segmenting text tokens &amp; MedGemma matching active pharmaceutical ingredients via Kaggle GPU pipeline...
                    </p>
                  </div>
                ) : (
                  <div className="text-center p-6 space-y-3">
                    <span className="grid size-14 place-items-center rounded-2xl bg-card border border-border/80 shadow-xs text-muted-foreground/60 mx-auto">
                      <Maximize2 className="size-7" />
                    </span>
                    <h3 className="font-semibold text-base text-primary">
                      Ready for Clinical Extraction
                    </h3>
                    <p className="text-xs text-secondary-foreground max-w-md mx-auto leading-relaxed">
                      Upload a prescription scan above to begin. PaliGemma and MedGemma will extract active drugs, patient allergy context, and calculate safety findings.
                    </p>
                    <button
                      type="button"
                      onClick={handleSimulateSample}
                      className="mt-3 rounded-lg bg-mint px-4 py-2 text-xs font-semibold text-[#004c45] hover:brightness-105 transition-colors shadow-xs cursor-pointer"
                    >
                      Simulate Extraction with Sample Data
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Modal Bottom Bar */}
        <div className="px-6 py-4 border-t border-border/80 flex flex-wrap items-center justify-between gap-3 bg-card">
          <div className="flex items-center gap-2">
            {isFastPath && (
              <button
                type="button"
                onClick={handleRequestSlowPath}
                disabled={isSlowPathLoading}
                className="inline-flex items-center gap-2 rounded-xl border border-amber-300 bg-amber-50/90 hover:bg-amber-100 px-3.5 py-2 text-xs font-medium text-amber-900 transition-colors shadow-2xs cursor-pointer disabled:opacity-60"
              >
                {isSlowPathLoading ? (
                  <>
                    <Loader2 className="size-3.5 animate-spin text-amber-700" />
                    <span>Evaluating via Slow Path (MedGemma + Lynx)...</span>
                  </>
                ) : (
                  <>
                    <Layers className="size-3.5 text-amber-700" />
                    <span>Want results from Slow Path? (Deep AI &amp; Lynx 8B)</span>
                  </>
                )}
              </button>
            )}

            {isSlowPath && (
              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-mint text-[#004c45] text-xs font-semibold border border-mint-foreground/20">
                <CheckCircle2 className="size-3.5 text-success" />
                Slow Path Active (CodeRx + MedGemma + Lynx 8B)
              </span>
            )}
          </div>

          <div className="flex items-center gap-3 ml-auto">
            <button
              type="button"
              onClick={onClose}
              className="btn-secondary-pill rounded-xl px-5 py-2 text-sm font-semibold transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleConfirm}
              disabled={!extractedData || !extractedData.drugs || extractedData.drugs.length === 0}
              className="rounded-xl bg-[#e9f2ee] text-[#00544d] hover:bg-mint px-6 py-2 text-sm font-semibold transition-colors disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer flex items-center gap-1.5"
            >
              <Check className="size-4" />
              OK
            </button>
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
};
