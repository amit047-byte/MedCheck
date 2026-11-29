import React, { useState } from 'react';
import {
  FileText,
  Activity,
  ShieldCheck,
  CheckCircle2,
  AlertTriangle,
  Upload,
  MessageSquare,
  HelpCircle,
  Clock,
  FlaskConical,
  Lock,
  Loader2,
  Sparkles,
  RefreshCw,
  FileCheck2,
  Search,
  BookOpen,
  Filter,
  X,
  ChevronDown,
  Info,
  ArrowUpRight,
  TrendingUp,
  TrendingDown
} from 'lucide-react';
import {
  extractBloodReportUnified,
  BloodReportExtractionResult,
  ExtractedLabMeasurement
} from '../utils/bloodReportParser';
import {
  BLOOD_TESTS_DIRECTORY,
  CORE_SCREENING_PANELS,
  HOW_TO_READ_GUIDE,
  SPECIALIZED_TEST_CATEGORIES,
  BloodTestDirectoryEntry
} from '../data/bloodTestsDirectory';

const PRELOADED_PANELS: Record<string, { title: string; subtitle: string; measurements: ExtractedLabMeasurement[] }> = {
  sample_cbc_cmp: {
    title: 'Central Pathology Laboratory Report',
    subtitle: '10 clinical chemistry & hematology analytes extracted',
    measurements: [
      {
        id: 'wbc',
        name: 'White Blood Cell Count',
        abbreviation: 'WBC',
        value: '11,400',
        unit: '/mcL',
        referenceRange: '4,000–10,000/mcL',
        status: 'outside',
        isHigh: true,
        isLow: false,
        description: 'Infection-fighting white cells in circulation.',
        clinicalPurpose: 'Evaluates immune response, active systemic infection, and hematologic bone marrow health.',
        caveat: 'Stress, recent vigorous exercise, and systemic steroids frequently cause transient demargination leukocytosis.',
        ifHigh: 'Infection, inflammation, stress, some medicines (corticosteroids) or blood disorders.',
        ifLow: 'Higher infection risk; some medicines or bone marrow problems.',
        category: 'Complete blood count and anemia'
      },
      {
        id: 'hb',
        name: 'Hemoglobin',
        abbreviation: 'Hb',
        value: '11.0',
        unit: 'g/dL',
        referenceRange: '11.5–15.5 g/dL',
        status: 'outside',
        isHigh: false,
        isLow: true,
        description: 'Oxygen-carrying iron-protein complex in red blood cells.',
        clinicalPurpose: 'Core diagnostic and monitoring parameter for anemic states, hemorrhage, and oxygen delivery.',
        caveat: 'Baseline thresholds vary by biological sex, altitude, and pregnancy state.',
        ifHigh: 'Dehydration, heavy smoking, chronic high altitude, or myeloproliferative disorders.',
        ifLow: 'Anemia; manifests clinically as fatigue, breathlessness, pallor, and dizziness.',
        category: 'Complete blood count and anemia'
      },
      {
        id: 'plt',
        name: 'Platelet Count',
        abbreviation: 'PLT',
        value: '225,000',
        unit: '/mcL',
        referenceRange: '150,000–400,000/mcL',
        status: 'within',
        isHigh: false,
        isLow: false,
        description: 'Circulating cellular fragments that form primary hemostatic plugs and stop bleeding.',
        clinicalPurpose: 'Evaluates bleeding risks, clotting integrity, and medication effects like antiplatelet therapy.',
        caveat: 'In-vitro platelet clumping in EDTA tubes can trigger pseudothrombocytopenia.',
        ifHigh: 'Reactive thrombocytosis (inflammation, iron deficiency, infection) or bone marrow disorders.',
        ifLow: 'Thrombocytopenia; raises risk of petechiae, spontaneous mucosal bleeding, or easy bruising.',
        category: 'Complete blood count and anemia'
      },
      {
        id: 'hba1c',
        name: 'Hemoglobin A1c',
        abbreviation: 'HbA1c',
        value: '6.8',
        unit: '%',
        referenceRange: '< 5.7 %',
        status: 'outside',
        isHigh: true,
        isLow: false,
        description: 'Average blood sugar exposure over roughly 2 to 3 months reflected by glycated hemoglobin.',
        clinicalPurpose: 'Gold standard biomarker for diagnosing diabetes and tracking long-term glycemic therapy.',
        caveat: 'Conditions altering erythrocyte turnover distort HbA1c accuracy.',
        ifHigh: 'Higher values indicate poorer long-term glucose control and increased microvascular risk.',
        ifLow: 'Rarely pathological; can occur with hemolytic anemia.',
        category: 'Blood sugar and diabetes'
      },
      {
        id: 'glu_fasting',
        name: 'Fasting Blood Glucose',
        abbreviation: 'Fasting Glucose',
        value: '136',
        unit: 'mg/dL',
        referenceRange: '70–99 mg/dL',
        status: 'outside',
        isHigh: true,
        isLow: false,
        description: 'Blood sugar level after at least 8 hours without caloric intake.',
        clinicalPurpose: 'Primary diagnostic test for impaired fasting glucose and diabetes mellitus.',
        caveat: 'Can be temporarily elevated by acute illness, pain, corticosteroid medications, or inadequate fasting.',
        ifHigh: 'Persistent elevation indicates prediabetes or diabetes; risk of vessel, kidney, eye, and nerve damage.',
        ifLow: 'Hypoglycemia; may cause shakiness, sweating, palpitations, confusion.',
        category: 'Blood sugar and diabetes'
      },
      {
        id: 'creat',
        name: 'Serum Creatinine',
        abbreviation: 'Creatinine',
        value: '1.4',
        unit: 'mg/dL',
        referenceRange: '0.7–1.3 mg/dL',
        status: 'outside',
        isHigh: true,
        isLow: false,
        description: 'Steady metabolic byproduct generated by normal muscle breakdown and filtered by kidneys.',
        clinicalPurpose: 'Core diagnostic laboratory test used to gauge glomerular filtration and monitor renally cleared medications.',
        caveat: 'Creatinine generation is proportional to skeletal muscle mass; bodybuilders will have higher baselines.',
        ifHigh: 'Decreased kidney filtration function, acute kidney injury, chronic kidney disease, severe dehydration.',
        ifLow: 'Low muscle mass, severe malnutrition, advanced liver cirrhosis, or pregnancy.',
        category: 'Kidneys, salts, and acid-base balance'
      },
      {
        id: 'egfr',
        name: 'Estimated GFR',
        abbreviation: 'eGFR',
        value: '54',
        unit: 'mL/min/1.73m²',
        referenceRange: '≥ 60 mL/min/1.73m²',
        status: 'outside',
        isHigh: false,
        isLow: true,
        description: 'Calculated efficiency of the kidneys’ microscopic filters (glomeruli) per minute.',
        clinicalPurpose: 'Classifies chronic kidney disease stages and informs clinical drug safety.',
        caveat: 'Equation assumes stable creatinine; less accurate during rapidly evolving acute kidney injury.',
        ifHigh: 'Normal kidney filtration reserve (or hyperfiltration in early untreated diabetes).',
        ifLow: 'Persistent eGFR < 60 for > 3 months defines chronic kidney disease; guides dosage adjustments.',
        category: 'Kidneys, salts, and acid-base balance'
      },
      {
        id: 'na',
        name: 'Serum Sodium',
        abbreviation: 'Sodium',
        value: '141',
        unit: 'mEq/L',
        referenceRange: '135–145 mEq/L',
        status: 'within',
        isHigh: false,
        isLow: false,
        description: 'Primary extracellular electrolyte regulating osmotic balance, fluid volume, and nerve conduction.',
        clinicalPurpose: 'Evaluates fluid-electrolyte status and guides fluid resuscitation safely.',
        caveat: 'Hyperglycemia artificially lowers measured serum sodium.',
        ifHigh: 'Hypernatremia: Dehydration, inadequate water intake, diabetes insipidus.',
        ifLow: 'Hyponatremia: Diuretics, heart failure, cirrhosis, SIADH.',
        category: 'Kidneys, salts, and acid-base balance'
      },
      {
        id: 'k',
        name: 'Serum Potassium',
        abbreviation: 'Potassium',
        value: '4.7',
        unit: 'mEq/L',
        referenceRange: '3.5–5.0 mEq/L',
        status: 'within',
        isHigh: false,
        isLow: false,
        description: 'Major intracellular electrolyte controlling cardiac electrical rhythm and neuromuscular firing.',
        clinicalPurpose: 'Critical monitoring parameter in cardiovascular, renal, and hypertension management.',
        caveat: 'Hemolysis during blood drawing falsely releases cellular potassium.',
        ifHigh: 'Hyperkalemia: Kidney failure, ACE inhibitors/ARBs, potassium-sparing diuretics; arrhythmia risk.',
        ifLow: 'Hypokalemia: Vomiting, diarrhea, loop/thiazide diuretics; causes muscle weakness and cramps.',
        category: 'Kidneys, salts, and acid-base balance'
      },
      {
        id: 'alt',
        name: 'Alanine Aminotransferase',
        abbreviation: 'ALT',
        value: '32',
        unit: 'U/L',
        referenceRange: '7–56 U/L',
        status: 'within',
        isHigh: false,
        isLow: false,
        description: 'Intracellular hepatic enzyme located inside liver cells (hepatocytes).',
        clinicalPurpose: 'Most specific routine screening enzyme for hepatocellular irritation or necrosis.',
        caveat: 'Heavy exercise or muscle trauma can mildly elevate ALT alongside AST.',
        ifHigh: 'Hepatocellular injury: fatty liver disease, viral hepatitis, alcohol, or drug-induced hepatotoxicity.',
        ifLow: 'Normal physiological liver baseline.',
        category: 'Liver and biliary system'
      }
    ]
  },
  metabolic: {
    title: 'Metabolic & Renal Panel (Preset)',
    subtitle: '7 standard clinical chemistry biomarkers',
    measurements: [
      {
        id: 'hba1c',
        name: 'Hemoglobin A1c',
        abbreviation: 'HbA1c',
        value: '7.2',
        unit: '%',
        referenceRange: '4.0–5.6 %',
        status: 'outside',
        isHigh: true,
        isLow: false,
        description: 'Average blood sugar exposure over roughly 2 to 3 months reflected by glycated hemoglobin.',
        clinicalPurpose: 'Gold standard biomarker for diagnosing diabetes and tracking long-term glycemic therapy.',
        caveat: 'Describes biomarker physiology only; does not provide formal diagnosis.',
        ifHigh: 'Higher values indicate poorer long-term glucose control.',
        ifLow: 'Rarely pathological; can occur with hemolytic anemia.',
        category: 'Blood sugar and diabetes'
      },
      {
        id: 'glu_fasting',
        name: 'Fasting Blood Glucose',
        abbreviation: 'Fasting Glucose',
        value: '138',
        unit: 'mg/dL',
        referenceRange: '70–99 mg/dL',
        status: 'outside',
        isHigh: true,
        isLow: false,
        description: 'Blood sugar level after at least 8 hours without caloric intake.',
        clinicalPurpose: 'Primary diagnostic test for impaired fasting glucose and diabetes mellitus.',
        caveat: 'Can be temporarily elevated by acute illness, pain, corticosteroid medications.',
        ifHigh: 'Persistent elevation indicates prediabetes or diabetes.',
        ifLow: 'Hypoglycemia; may cause shakiness or sweating.',
        category: 'Blood sugar and diabetes'
      },
      {
        id: 'creat',
        name: 'Serum Creatinine',
        abbreviation: 'Creatinine',
        value: '1.4',
        unit: 'mg/dL',
        referenceRange: '0.7–1.3 mg/dL',
        status: 'outside',
        isHigh: true,
        isLow: false,
        description: 'Steady metabolic byproduct generated by normal muscle breakdown and filtered by kidneys.',
        clinicalPurpose: 'Gauges renal filtration efficiency and drug dosing clearance.',
        caveat: 'Muscle mass, dietary protein, and hydration influence baseline creatinine.',
        ifHigh: 'Decreased kidney filtration function or acute dehydration.',
        ifLow: 'Low muscle mass, severe malnutrition.',
        category: 'Kidneys, salts, and acid-base balance'
      },
      {
        id: 'egfr',
        name: 'Estimated GFR',
        abbreviation: 'eGFR',
        value: '54',
        unit: 'mL/min/1.73m²',
        referenceRange: '> 60 mL/min/1.73m²',
        status: 'outside',
        isHigh: false,
        isLow: true,
        description: 'Calculated efficiency of the kidneys’ microscopic filters per minute.',
        clinicalPurpose: 'Informs renal disease staging and dosage limits for medications.',
        caveat: 'Requires clinical confirmation across 3 months before establishing chronic status.',
        ifHigh: 'Normal kidney filtration reserve.',
        ifLow: 'Persistent eGFR < 60 suggests kidney problems; informs medication dosing.',
        category: 'Kidneys, salts, and acid-base balance'
      },
      {
        id: 'na',
        name: 'Serum Sodium',
        abbreviation: 'Sodium',
        value: '141',
        unit: 'mEq/L',
        referenceRange: '135–145 mEq/L',
        status: 'within',
        isHigh: false,
        isLow: false,
        description: 'Primary extracellular electrolyte governing osmotic balance and plasma volume.',
        clinicalPurpose: 'Assesses hydration equilibrium and electrolyte balance.',
        caveat: 'Within normal physiological reference limits.',
        ifHigh: 'Dehydration, inadequate water intake.',
        ifLow: 'Hyponatremia: Diuretics, fluid overload.',
        category: 'Kidneys, salts, and acid-base balance'
      },
      {
        id: 'k',
        name: 'Serum Potassium',
        abbreviation: 'Potassium',
        value: '4.6',
        unit: 'mEq/L',
        referenceRange: '3.5–5.0 mEq/L',
        status: 'within',
        isHigh: false,
        isLow: false,
        description: 'Vital intracellular mineral regulating cardiac rhythmicity and neuromuscular transmission.',
        clinicalPurpose: 'Monitored closely in cardiovascular care and diuretic therapy.',
        caveat: 'Within normal physiological reference limits.',
        ifHigh: 'Kidney failure, potassium-sparing diuretics; arrhythmia risk.',
        ifLow: 'Vomiting, diarrhea, loop diuretics; muscle weakness.',
        category: 'Kidneys, salts, and acid-base balance'
      },
      {
        id: 'bun',
        name: 'Blood Urea Nitrogen',
        abbreviation: 'BUN',
        value: '18',
        unit: 'mg/dL',
        referenceRange: '7–20 mg/dL',
        status: 'within',
        isHigh: false,
        isLow: false,
        description: 'Nitrogen waste generated from dietary and endogenous protein breakdown in the liver.',
        clinicalPurpose: 'Evaluated alongside creatinine to differentiate dehydration from renal disease.',
        caveat: 'Within normal physiological reference limits.',
        ifHigh: 'Dehydration, high protein intake, impaired renal clearance.',
        ifLow: 'Severe liver disease or malnutrition.',
        category: 'Kidneys, salts, and acid-base balance'
      }
    ]
  },
  hepatic_lipid: {
    title: 'Lipid & Hepatic Panel (Preset)',
    subtitle: '5 cardiometabolic & liver function biomarkers',
    measurements: [
      {
        id: 'chol',
        name: 'Total Cholesterol',
        abbreviation: 'Total Cholesterol',
        value: '228',
        unit: 'mg/dL',
        referenceRange: '< 200 mg/dL',
        status: 'outside',
        isHigh: true,
        isLow: false,
        description: 'Total circulating cholesterol carried in all lipoprotein particles.',
        clinicalPurpose: 'Standard component of cardiovascular disease risk score calculation.',
        caveat: 'Must be evaluated in context with HDL and LDL fractions.',
        ifHigh: 'Higher long-term risk of arterial plaque buildup and coronary disease.',
        ifLow: 'Malnutrition or intense lipid-lowering therapy.',
        category: 'Cholesterol, lipids, and heart disease risk'
      },
      {
        id: 'ldl',
        name: 'LDL Cholesterol',
        abbreviation: 'LDL-C',
        value: '145',
        unit: 'mg/dL',
        referenceRange: '< 100 mg/dL',
        status: 'outside',
        isHigh: true,
        isLow: false,
        description: 'Atherogenic low-density lipoprotein particles depositing cholesterol into arterial walls.',
        clinicalPurpose: 'Primary clinical target for statin therapy and cardiovascular prevention.',
        caveat: 'Individual targets depend on cardiovascular risk history.',
        ifHigh: 'Primary driver of atherosclerosis and coronary artery disease.',
        ifLow: 'Favorable cardiometabolic state.',
        category: 'Cholesterol, lipids, and heart disease risk'
      },
      {
        id: 'hdl',
        name: 'HDL Cholesterol',
        abbreviation: 'HDL-C',
        value: '48',
        unit: 'mg/dL',
        referenceRange: '≥ 40 mg/dL',
        status: 'within',
        isHigh: false,
        isLow: false,
        description: 'Protective lipoproteins that transport excess cholesterol back to the liver.',
        clinicalPurpose: 'Protective cardiovascular biomarker associated with arterial health.',
        caveat: 'Within normal physiological reference limits.',
        ifHigh: 'Generally associated with lower cardiovascular risk.',
        ifLow: 'Higher cardiovascular risk.',
        category: 'Cholesterol, lipids, and heart disease risk'
      },
      {
        id: 'alt',
        name: 'Alanine Aminotransferase',
        abbreviation: 'ALT',
        value: '28',
        unit: 'U/L',
        referenceRange: '7–56 U/L',
        status: 'within',
        isHigh: false,
        isLow: false,
        description: 'Intracellular hepatic enzyme located inside liver cells (hepatocytes).',
        clinicalPurpose: 'Sensitive screening enzyme for hepatocellular irritation or necrosis.',
        caveat: 'Within normal physiological reference limits.',
        ifHigh: 'Hepatocellular injury: fatty liver disease, viral hepatitis.',
        ifLow: 'Normal physiological liver baseline.',
        category: 'Liver and biliary system'
      },
      {
        id: 'ast',
        name: 'Aspartate Aminotransferase',
        abbreviation: 'AST',
        value: '24',
        unit: 'U/L',
        referenceRange: '10–40 U/L',
        status: 'within',
        isHigh: false,
        isLow: false,
        description: 'Enzyme present in liver parenchymal cells as well as cardiac and skeletal muscle.',
        clinicalPurpose: 'Compared with ALT to elucidate liver versus extra-hepatic muscular etiology.',
        caveat: 'Within normal physiological reference limits.',
        ifHigh: 'Liver inflammation, alcohol-related liver injury, muscle damage.',
        ifLow: 'Normal physiological baseline.',
        category: 'Liver and biliary system'
      }
    ]
  }
};

export const BloodReportPage: React.FC = () => {
  const [selectedPanelKey, setSelectedPanelKey] = useState<string>('sample_cbc_cmp');
  const [customFileLoaded, setCustomFileLoaded] = useState<string | null>(null);
  const [isExtracting, setIsExtracting] = useState<boolean>(false);
  const [extractionResult, setExtractionResult] = useState<BloodReportExtractionResult | null>(null);
  const [extractionNotice, setExtractionNotice] = useState<string | null>(null);
  const [extractedPanels, setExtractedPanels] = useState<
    Record<string, { title: string; subtitle: string; measurements: ExtractedLabMeasurement[] }>
  >({});

  // Directory Browser Modal/Drawer state
  const [showDirectoryModal, setShowDirectoryModal] = useState<boolean>(false);
  const [directorySearchQuery, setDirectorySearchQuery] = useState<string>('');
  const [selectedDirectoryCategory, setSelectedDirectoryCategory] = useState<string>('all');

  const allPanels: Record<string, { title: string; subtitle: string; measurements: ExtractedLabMeasurement[] }> = {
    ...PRELOADED_PANELS,
    ...extractedPanels
  };

  const activePanel = allPanels[selectedPanelKey] || PRELOADED_PANELS.sample_cbc_cmp;
  const outsideCount = activePanel.measurements.filter((m) => m.status === 'outside').length;
  const totalCount = activePanel.measurements.length;
  const withinCount = totalCount - outsideCount;
  const abnormalMarkers = activePanel.measurements.filter((m) => m.status === 'outside');
  const abnormalNames = abnormalMarkers.map((m) => m.abbreviation || m.name);

  // Filter Directory Entries
  const filteredDirectoryEntries = BLOOD_TESTS_DIRECTORY.filter((entry) => {
    const matchesCategory =
      selectedDirectoryCategory === 'all' ||
      entry.category.toLowerCase().includes(selectedDirectoryCategory.toLowerCase());
    const query = directorySearchQuery.toLowerCase().trim();
    const matchesSearch =
      !query ||
      entry.name.toLowerCase().includes(query) ||
      entry.abbreviation.toLowerCase().includes(query) ||
      entry.whatItMeasures.toLowerCase().includes(query) ||
      entry.category.toLowerCase().includes(query) ||
      entry.aliases.some((a) => a.toLowerCase().includes(query));
    return matchesCategory && matchesSearch;
  });

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Reset input value so user can upload the same file or a new file without friction
    e.target.value = '';

    setCustomFileLoaded(file.name);
    setIsExtracting(true);
    setExtractionNotice(null);

    try {
      const res = await extractBloodReportUnified(file);
      setExtractionResult(res);

      if (res.measurements && res.measurements.length > 0) {
        const panelKey = `report_${Date.now()}`;
        setExtractedPanels((prev) => ({
          ...prev,
          [panelKey]: {
            title: res.title || `Report: ${file.name}`,
            subtitle: res.subtitle || `${res.measurements.length} extracted clinical chemistry analytes`,
            measurements: res.measurements
          }
        }));
        setSelectedPanelKey(panelKey);
      } else {
        setExtractionNotice(
          `Document ingested, but no matching numerical laboratory analytes were recognized in "${file.name}". Please ensure the file contains readable test names, values, and units.`
        );
      }
    } catch (err: any) {
      console.error('Blood report extraction error:', err);
      setExtractionNotice(`Extraction failed: ${err.message || 'Unknown network or parsing error'}`);
    } finally {
      setIsExtracting(false);
    }
  };

  const handleResetToPresets = () => {
    setSelectedPanelKey('sample_cbc_cmp');
    setCustomFileLoaded(null);
    setExtractionResult(null);
    setExtractionNotice(null);
  };

  return (
    <div className="mx-auto max-w-[1180px] space-y-6 px-4 py-6 sm:px-6 animate-rise">
      {/* Top Header Card */}
      <section className="surface flex flex-col gap-6 p-6 sm:p-7 md:flex-row md:items-end md:justify-between border border-border/80">
        <div className="max-w-2xl">
          <div className="flex items-center gap-2 mb-2">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-mint text-mint-foreground">
              <FlaskConical className="size-3.5" />
              Plain-English Blood Tests Directory
            </span>
          </div>
          <h1 className="text-3xl font-medium text-primary sm:text-4xl">
            Medical Report Simplification
          </h1>
          <p className="mt-3 leading-relaxed text-secondary-foreground text-sm sm:text-base">
            Upload your laboratory blood report (PDF, Image, or Text) to extract chemistry and hematology measurements, view stated reference intervals, and explore non-diagnostic physiological explanations sourced directly from the Blood Tests Directory.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => setShowDirectoryModal(true)}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-panel-strong border border-border px-4 py-2.5 text-xs font-semibold text-primary hover:bg-panel transition-colors shadow-xs cursor-pointer"
          >
            <BookOpen className="size-4 text-coral" />
            <span>Browse 45+ Test Directory</span>
          </button>

          <div className="rounded-xl bg-panel px-3.5 py-2 border border-border/50 text-right">
            <span className="eyebrow text-[0.62rem] text-muted-foreground block">Integrity Guarantee</span>
            <span className="text-xs font-semibold text-primary">Original Units Preserved</span>
          </div>
        </div>
      </section>

      {/* 01 · Choose or upload a report */}
      <section className="surface p-5 sm:p-6 flex flex-col gap-4 border border-border/80">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="eyebrow flex items-center gap-2 text-coral">
              <span className="size-1.5 rounded-full bg-success"></span>
              01 · Choose or upload a laboratory report
            </p>
            <h2 className="mt-1 text-xl font-medium text-primary">
              {extractionResult ? extractionResult.title : 'Laboratory Report Extraction & Analysis'}
            </h2>
            <p className="mt-1 text-xs text-secondary-foreground">
              {extractionResult
                ? `Extracted from ${extractionResult.fileName} via ${extractionResult.engineUsed}`
                : 'Upload your own blood report (PDF, Image, Text) to extract values, or switch between preloaded clinical panels.'}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <select
              value={selectedPanelKey}
              onChange={(e) => setSelectedPanelKey(e.target.value)}
              className="rounded-xl bg-card border border-border px-3.5 py-2.5 text-xs font-medium text-secondary-foreground shadow-xs focus:outline-none focus:ring-1 focus:ring-primary"
            >
              <option value="sample_cbc_cmp">Central Pathology Lab Report (10 Analytes)</option>
              <option value="metabolic">Metabolic &amp; Renal Panel (7 Analytes)</option>
              <option value="hepatic_lipid">Lipid &amp; Hepatic Panel (5 Analytes)</option>
              {Object.entries(extractedPanels).map(([key, panel]) => (
                <option key={key} value={key}>
                  📄 {panel.title} ({panel.measurements.length} Analytes)
                </option>
              ))}
            </select>

            <label className="inline-flex items-center justify-center gap-2 whitespace-nowrap cursor-pointer transition-colors rounded-full border border-border bg-card text-secondary-foreground font-semibold hover:bg-panel h-11 px-5 text-xs shadow-xs">
              <Upload className="size-4 text-coral" />
              <span>{isExtracting ? 'Extracting...' : customFileLoaded ? `File: ${customFileLoaded}` : 'Upload Lab Report'}</span>
              <input
                type="file"
                accept=".pdf,.png,.jpg,.jpeg,.webp,.txt,.csv"
                className="hidden"
                disabled={isExtracting}
                onChange={handleFileUpload}
              />
            </label>

            <button
              type="button"
              onClick={() => setSelectedPanelKey('sample_cbc_cmp')}
              className="inline-flex items-center justify-center gap-1.5 whitespace-nowrap cursor-pointer transition-colors rounded-full bg-mint text-[#004c45] hover:brightness-105 font-semibold h-11 px-4 text-xs shadow-xs"
            >
              <Sparkles className="size-3.5" />
              <span>Sample Report</span>
            </button>
          </div>
        </div>

        {/* Extraction Progress Banner */}
        {isExtracting && (
          <div className="rounded-2xl bg-panel/70 p-4 border border-border/70 flex items-center justify-between animate-rise">
            <div className="flex items-center gap-3">
              <span className="grid size-9 place-items-center rounded-xl bg-mint text-[#004c45]">
                <Loader2 className="size-5 animate-spin" />
              </span>
              <div>
                <h4 className="text-sm font-semibold text-primary">
                  Extracting Clinical Chemistry &amp; Hematology Analytes...
                </h4>
                <p className="text-xs text-secondary-foreground">
                  Ingesting {customFileLoaded} with Mozilla PDF.js &amp; Blood Tests Directory reference matcher
                </p>
              </div>
            </div>
            <span className="px-2.5 py-1 rounded-md text-xs font-semibold bg-mint text-[#004c45]">
              Processing...
            </span>
          </div>
        )}

        {/* Notice if extraction had no matches */}
        {extractionNotice && (
          <div className="rounded-2xl bg-danger-soft p-4 border border-danger/30 text-danger flex items-start gap-3 animate-rise">
            <AlertTriangle className="size-5 shrink-0 mt-0.5" />
            <div className="text-xs space-y-1">
              <p className="font-semibold text-sm">Extraction Notice</p>
              <p>{extractionNotice}</p>
            </div>
          </div>
        )}

        {/* Verified Extraction Badge */}
        {extractionResult && extractionResult.measurements && extractionResult.measurements.length > 0 && (
          <div className="rounded-2xl bg-card p-4 border border-mint/70 shadow-xs flex flex-wrap items-center justify-between gap-3 animate-rise">
            <div className="flex items-center gap-3">
              <span className="grid size-10 place-items-center rounded-xl bg-mint text-[#004c45]">
                <FileCheck2 className="size-5" />
              </span>
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="text-sm font-semibold text-primary">
                    {extractionResult.fileName}
                  </h3>
                  <span className="px-2 py-0.5 rounded text-[0.65rem] font-semibold bg-mint text-[#004c45]">
                    {activePanel.measurements.length} Analytes Extracted
                  </span>
                </div>
                <p className="text-xs text-secondary-foreground">
                  Engine: {extractionResult.engineUsed} · Latency: {extractionResult.processingTimeMs}ms · Original laboratory units &amp; stated reference intervals preserved verbatim
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={handleResetToPresets}
              className="inline-flex items-center gap-1.5 rounded-xl border border-border bg-panel px-3 py-1.5 text-xs font-semibold text-secondary-foreground hover:bg-panel-strong transition-colors cursor-pointer"
            >
              <RefreshCw className="size-3.5" />
              <span>Reset to Standard Presets</span>
            </button>
          </div>
        )}
      </section>

      {/* Side-by-side 2-Column Grid */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Left Column: 02 · Original clinical measurements */}
        <div className="space-y-4">
          <section className="surface p-5 sm:p-6 border border-border/80 space-y-4">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="eyebrow text-coral">02 · Original clinical measurements</p>
                <h2 className="mt-1 text-xl font-medium text-primary">
                  Values from the extracted report
                </h2>
              </div>
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-semibold bg-panel-strong text-secondary-foreground rounded-md">
                {totalCount} measured values
              </span>
            </div>

            <div className="space-y-3 pt-2">
              {activePanel.measurements.map((m) => (
                <div
                  key={m.id}
                  className="rounded-2xl bg-panel p-4 border border-border/50 hover:border-primary/30 transition-colors"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h3 className="text-sm font-semibold text-primary flex items-center gap-2">
                        {m.name}
                        <span className="rounded bg-panel-strong px-1.5 py-0.5 text-[0.65rem] font-mono font-medium text-secondary-foreground">
                          {m.abbreviation}
                        </span>
                      </h3>
                      {m.category && (
                        <span className="text-[10px] text-muted-foreground block mt-0.5">
                          Panel: {m.category}
                        </span>
                      )}
                    </div>

                    <span
                      className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-[0.7rem] font-semibold leading-none rounded-md ${
                        m.status === 'outside'
                          ? 'bg-danger-soft text-danger border border-danger/25'
                          : 'bg-mint text-mint-foreground'
                      }`}
                    >
                      {m.status === 'outside' ? (
                        <>
                          <AlertTriangle className="size-3" />
                          Outside sample range
                        </>
                      ) : (
                        <>
                          <CheckCircle2 className="size-3" />
                          Within sample range
                        </>
                      )}
                    </span>
                  </div>

                  <div className="mt-3 grid grid-cols-2 gap-3 text-xs">
                    <div className="rounded-xl bg-card p-2.5 border border-border/40">
                      <span className="text-[0.62rem] uppercase tracking-wide text-muted-foreground block">
                        Extracted Value
                      </span>
                      <p className="text-base font-semibold text-primary mt-0.5 flex items-center gap-1">
                        {m.value}{' '}
                        <span className="text-xs font-normal text-secondary-foreground">
                          {m.unit}
                        </span>
                        {m.isHigh && (
                          <span className="text-[10px] font-bold text-danger flex items-center">
                            <TrendingUp className="size-3" /> High
                          </span>
                        )}
                        {m.isLow && (
                          <span className="text-[10px] font-bold text-coral flex items-center">
                            <TrendingDown className="size-3" /> Low
                          </span>
                        )}
                      </p>
                    </div>

                    <div className="rounded-xl bg-card p-2.5 border border-border/40">
                      <span className="text-[0.62rem] uppercase tracking-wide text-muted-foreground block">
                        Stated reference range
                      </span>
                      <p className="text-xs font-mono font-medium text-secondary-foreground mt-1">
                        {m.referenceRange}
                      </p>
                    </div>
                  </div>

                  <p className="mt-2 text-[10px] text-muted-foreground">
                    ✓ Unaltered numerical measurement preserved verbatim from laboratory report
                  </p>
                </div>
              ))}
            </div>
          </section>
        </div>

        {/* Right Column: 03 · Plain-language explanations */}
        <div className="space-y-4">
          <section className="surface p-5 sm:p-6 border border-border/80 space-y-4">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="eyebrow text-coral">03 · Plain-language explanations</p>
                <h2 className="mt-1 text-xl font-medium text-primary">
                  What these terms describe
                </h2>
              </div>
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-semibold bg-mint text-mint-foreground rounded-md">
                Non-diagnostic clarity
              </span>
            </div>

            <div className="space-y-3 pt-2">
              {activePanel.measurements.map((m) => (
                <div
                  key={m.id}
                  className="rounded-2xl bg-card p-4 border border-border/70 hover:border-primary/40 transition-colors space-y-2.5 shadow-xs"
                >
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-semibold text-primary">
                      {m.name} ({m.abbreviation})
                    </h3>
                    <span className="text-[11px] font-mono text-muted-foreground">
                      Ref: {m.referenceRange}
                    </span>
                  </div>

                  <div>
                    <span className="eyebrow text-[0.62rem] text-muted-foreground block">What it measures</span>
                    <p className="text-xs text-secondary-foreground leading-relaxed mt-0.5">
                      {m.description}
                    </p>
                  </div>

                  {/* High / Low Alert Context from Directory */}
                  {m.status === 'outside' && (
                    <div className="rounded-xl bg-panel p-2.5 border border-border/50 text-xs space-y-1">
                      {m.isHigh && m.ifHigh && (
                        <div className="flex items-start gap-1.5 text-danger">
                          <TrendingUp className="size-3.5 shrink-0 mt-0.5" />
                          <div>
                            <span className="font-semibold text-[11px]">When Result is High:</span>{' '}
                            <span className="text-secondary-foreground text-[11px]">{m.ifHigh}</span>
                          </div>
                        </div>
                      )}
                      {m.isLow && m.ifLow && (
                        <div className="flex items-start gap-1.5 text-coral">
                          <TrendingDown className="size-3.5 shrink-0 mt-0.5" />
                          <div>
                            <span className="font-semibold text-[11px]">When Result is Low:</span>{' '}
                            <span className="text-secondary-foreground text-[11px]">{m.ifLow}</span>
                          </div>
                        </div>
                      )}
                    </div>
                  )}

                  <div className="rounded-xl bg-panel/70 p-2.5 border border-border/40">
                    <span className="eyebrow text-[0.62rem] text-primary block">
                      Why clinicians check this
                    </span>
                    <p className="text-xs text-secondary-foreground mt-0.5">
                      {m.clinicalPurpose}
                    </p>
                  </div>

                  <p className="text-[11px] text-muted-foreground italic flex items-center gap-1">
                    <Lock className="size-3 shrink-0" />
                    {m.caveat}
                  </p>
                </div>
              ))}
            </div>
          </section>
        </div>
      </div>

      {/* 04 · Patient summary & discussion prompts */}
      <section className="surface p-6 sm:p-7 border border-border/80 space-y-6">
        <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="eyebrow text-coral">04 · Patient summary &amp; discussion prompts</p>
            <h2 className="mt-1 text-xl font-medium text-primary sm:text-2xl">
              Prepare for a clinician conversation
            </h2>
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold bg-mint text-mint-foreground w-fit">
            <ShieldCheck className="size-3.5" />
            Non-diagnostic walkthrough
          </span>
        </div>

        {/* Dynamic Summary */}
        <div className="rounded-2xl bg-panel p-5 border border-border/50">
          <h3 className="eyebrow text-primary">Plain-language summary</h3>
          <p className="mt-2 text-sm text-secondary-foreground leading-relaxed">
            In this report ({activePanel.title}),{' '}
            <strong className="text-coral font-semibold">{outsideCount}</strong> of{' '}
            <strong>{totalCount}</strong> values are outside the ranges printed on the report. The other{' '}
            <strong className="text-success font-semibold">{withinCount}</strong> fall within the stated reference intervals. Reference intervals reflect statistical populations and must always be interpreted in the context of your specific clinical history by a doctor.
          </p>
        </div>

        {/* Discussion Questions */}
        <div className="space-y-3">
          <h3 className="eyebrow text-primary flex items-center gap-1.5">
            <MessageSquare className="size-3.5 text-coral" />
            Suggested questions to ask your healthcare provider
          </h3>

          <div className="grid gap-3 sm:grid-cols-2">
            <div className="rounded-xl bg-card p-4 border border-border/70 hover:border-primary/40 transition-colors space-y-1">
              <span className="text-[0.65rem] font-semibold text-coral uppercase tracking-wide">Question 1 · Daily Variables</span>
              <p className="text-xs font-medium text-primary">
                "What daily variables, dietary factors, or hydration levels might have influenced the readings outside the reference range{abnormalNames.length > 0 ? ` (specifically ${abnormalNames.slice(0, 3).join(', ')})` : ''}?"
              </p>
            </div>

            <div className="rounded-xl bg-card p-4 border border-border/70 hover:border-primary/40 transition-colors space-y-1">
              <span className="text-[0.65rem] font-semibold text-coral uppercase tracking-wide">Question 2 · Longitudinal Baseline</span>
              <p className="text-xs font-medium text-primary">
                "How do these {totalCount} laboratory results compare with my previous baseline blood tests on file?"
              </p>
            </div>

            <div className="rounded-xl bg-card p-4 border border-border/70 hover:border-primary/40 transition-colors space-y-1">
              <span className="text-[0.65rem] font-semibold text-coral uppercase tracking-wide">Question 3 · Medication Interactions</span>
              <p className="text-xs font-medium text-primary">
                "Are any of my current prescription medications, over-the-counter supplements, or hydration levels affecting these specific markers?"
              </p>
            </div>

            <div className="rounded-xl bg-card p-4 border border-border/70 hover:border-primary/40 transition-colors space-y-1">
              <span className="text-[0.65rem] font-semibold text-coral uppercase tracking-wide">Question 4 · Follow-Up Retesting</span>
              <p className="text-xs font-medium text-primary">
                "Do you recommend repeating any of these specific tests in 4 to 12 weeks to monitor trends before making clinical decisions?"
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Safety Notice Footer Card */}
      <section className="flex flex-col gap-3 rounded-[1.75rem] bg-ink p-6 text-ink-foreground sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-1 max-w-2xl">
          <p className="eyebrow text-ink-foreground/75">Clinical review boundaries</p>
          <p className="text-sm font-semibold">
            Use synthetic and extracted reports for patient education only.
          </p>
          <p className="text-xs text-ink-foreground/80 leading-relaxed">
            MedCheck does not diagnose conditions, interpret real laboratory results, or replace professional advice. Always consult a qualified clinician.
          </p>
        </div>
        <span className="inline-flex items-center gap-1.5 rounded-full bg-ink-foreground/15 px-3 py-1.5 text-xs font-semibold text-ink-foreground whitespace-nowrap self-start sm:self-center">
          Not for clinical diagnosis
        </span>
      </section>

      {/* Interactive Blood Tests Directory Modal */}
      {showDirectoryModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-rise">
          <div className="relative w-full max-w-4xl max-h-[90vh] bg-card rounded-2xl border border-border shadow-2xl flex flex-col overflow-hidden">
            {/* Modal Header */}
            <div className="p-5 border-b border-border flex items-center justify-between bg-panel">
              <div className="flex items-center gap-3">
                <span className="grid size-9 place-items-center rounded-xl bg-mint text-[#004c45]">
                  <BookOpen className="size-5" />
                </span>
                <div>
                  <h3 className="text-base font-semibold text-primary">
                    Authoritative Blood Tests Directory
                  </h3>
                  <p className="text-xs text-secondary-foreground">
                    A plain-English guide to 45+ common blood tests, typical reference ranges, and clinical meanings
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setShowDirectoryModal(false)}
                className="size-8 rounded-full bg-card border border-border grid place-items-center text-secondary-foreground hover:text-primary transition-colors cursor-pointer"
              >
                <X className="size-4" />
              </button>
            </div>

            {/* Modal Controls: Search & Category Filter */}
            <div className="p-4 border-b border-border bg-card space-y-3">
              <div className="flex flex-col sm:flex-row gap-3">
                <div className="relative flex-1">
                  <Search className="size-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
                  <input
                    type="text"
                    value={directorySearchQuery}
                    onChange={(e) => setDirectorySearchQuery(e.target.value)}
                    placeholder="Search test name, abbreviation (e.g. TSH, WBC, HbA1c, Ferritin)..."
                    className="w-full pl-9 pr-4 py-2 rounded-xl bg-panel border border-border text-xs text-primary placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-primary"
                  />
                  {directorySearchQuery && (
                    <button
                      type="button"
                      onClick={() => setDirectorySearchQuery('')}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-primary"
                    >
                      <X className="size-3.5" />
                    </button>
                  )}
                </div>

                <div className="flex items-center gap-2">
                  <Filter className="size-3.5 text-muted-foreground" />
                  <select
                    value={selectedDirectoryCategory}
                    onChange={(e) => setSelectedDirectoryCategory(e.target.value)}
                    className="rounded-xl bg-panel border border-border px-3 py-2 text-xs font-medium text-secondary-foreground focus:outline-none focus:ring-1 focus:ring-primary"
                  >
                    <option value="all">All Panels ({BLOOD_TESTS_DIRECTORY.length} tests)</option>
                    <option value="complete blood count">Complete blood count &amp; anemia</option>
                    <option value="blood sugar">Blood sugar &amp; diabetes</option>
                    <option value="kidneys">Kidneys, salts, &amp; acid-base</option>
                    <option value="liver">Liver &amp; biliary system</option>
                    <option value="cholesterol">Cholesterol, lipids &amp; heart</option>
                    <option value="thyroid">Thyroid &amp; other hormones</option>
                    <option value="inflammation">Inflammation, immunity &amp; infection</option>
                    <option value="clotting">Clotting &amp; thrombosis</option>
                  </select>
                </div>
              </div>

              {/* Core Panels Quick Chips */}
              <div className="flex flex-wrap gap-1.5 pt-1">
                {CORE_SCREENING_PANELS.map((cp) => (
                  <span
                    key={cp.panel}
                    className="px-2.5 py-1 rounded-md text-[11px] font-semibold bg-panel border border-border/70 text-secondary-foreground"
                  >
                    <strong>{cp.panel}</strong>: {cp.purpose}
                  </span>
                ))}
              </div>
            </div>

            {/* Modal Body: Test Cards Grid */}
            <div className="flex-1 overflow-y-auto p-5 space-y-4">
              <div className="grid gap-3 sm:grid-cols-2">
                {filteredDirectoryEntries.map((item) => (
                  <div
                    key={item.id}
                    className="rounded-xl bg-panel p-4 border border-border/60 hover:border-primary/40 transition-colors space-y-2 shadow-2xs"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h4 className="text-sm font-semibold text-primary">
                          {item.name}
                        </h4>
                        <span className="text-[10px] font-mono text-muted-foreground block">
                          Abbr: {item.abbreviation} · {item.category}
                        </span>
                      </div>
                      <span className="px-2 py-0.5 rounded text-[10px] font-mono font-medium bg-mint text-[#004c45]">
                        {item.typicalRange}
                      </span>
                    </div>

                    <p className="text-xs text-secondary-foreground leading-relaxed">
                      <strong>What it measures:</strong> {item.whatItMeasures}
                    </p>

                    <div className="rounded-lg bg-card p-2 text-[11px] space-y-1 border border-border/40">
                      <p className="text-danger">
                        <strong>If high:</strong> {item.ifHigh}
                      </p>
                      <p className="text-coral">
                        <strong>If low:</strong> {item.ifLow}
                      </p>
                    </div>

                    <p className="text-[10px] text-muted-foreground italic">
                      * {item.caveat}
                    </p>
                  </div>
                ))}
              </div>

              {filteredDirectoryEntries.length === 0 && (
                <div className="text-center py-12 text-muted-foreground text-xs">
                  No blood tests matched "{directorySearchQuery}". Try another keyword or reset category filter.
                </div>
              )}

              {/* Specialized Tests Guide */}
              <div className="mt-6 pt-4 border-t border-border">
                <h4 className="text-xs font-semibold text-primary uppercase tracking-wider mb-3">
                  Specialized Blood Test Categories (From Directory)
                </h4>
                <div className="grid gap-2.5 sm:grid-cols-2 text-xs">
                  {SPECIALIZED_TEST_CATEGORIES.map((sp) => (
                    <div key={sp.category} className="rounded-lg bg-card p-3 border border-border/50 space-y-1">
                      <p className="font-semibold text-primary">{sp.category}</p>
                      <p className="text-[11px] text-muted-foreground font-mono">Examples: {sp.examples}</p>
                      <p className="text-[11px] text-secondary-foreground">{sp.purpose}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Modal Footer */}
            <div className="p-4 border-t border-border bg-panel flex items-center justify-between text-xs text-secondary-foreground">
              <span>Showing {filteredDirectoryEntries.length} of {BLOOD_TESTS_DIRECTORY.length} tests</span>
              <button
                type="button"
                onClick={() => setShowDirectoryModal(false)}
                className="px-4 py-1.5 rounded-xl bg-card border border-border text-primary font-semibold hover:bg-panel-strong transition-colors cursor-pointer"
              >
                Close Directory
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
