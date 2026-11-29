/**
 * MedCheck Blood Report Extraction Engine
 * Ingests PDF, image, or text laboratory reports, extracts clinical chemistry & hematology analytes,
 * evaluates stated vs default reference intervals, and maps them to plain-language explanations
 * directly from the authoritative Blood Tests Directory.
 */

import { extractFromPdf } from './pdfExtractor';
import {
  BLOOD_TESTS_DIRECTORY,
  BloodTestDirectoryEntry
} from '../data/bloodTestsDirectory';

export interface ExtractedLabMeasurement {
  id: string;
  name: string;
  abbreviation: string;
  value: string;
  unit: string;
  referenceRange: string;
  status: 'outside' | 'within';
  description: string;
  clinicalPurpose: string;
  caveat: string;
  ifHigh?: string;
  ifLow?: string;
  category?: string;
  isHigh?: boolean;
  isLow?: boolean;
}

export interface BloodReportExtractionResult {
  success: boolean;
  title: string;
  subtitle: string;
  measurements: ExtractedLabMeasurement[];
  totalCount: number;
  outsideCount: number;
  withinCount: number;
  fileName: string;
  previewUrl?: string;
  processingTimeMs: number;
  engineUsed: string;
  rawTextSnippet?: string;
  notice?: string;
}

export function evaluateRangeStatus(
  valueStr: string,
  rangeStr: string,
  defaultMin: number,
  defaultMax: number
): { status: 'outside' | 'within'; isHigh: boolean; isLow: boolean } {
  const val = parseFloat(valueStr.replace(/[^\d.-]/g, ''));
  if (isNaN(val)) return { status: 'within', isHigh: false, isLow: false };

  const cleanRange = rangeStr.replace(/,/g, '');

  const lessMatch = cleanRange.match(/<=\s*([\d.]+)|<\s*([\d.]+)/);
  if (lessMatch) {
    const limit = parseFloat(lessMatch[1] || lessMatch[2]);
    if (!isNaN(limit)) {
      const outside = val >= limit;
      return { status: outside ? 'outside' : 'within', isHigh: outside, isLow: false };
    }
  }

  const greaterMatch = cleanRange.match(/>=\s*([\d.]+)|>\s*([\d.]+)/);
  if (greaterMatch) {
    const limit = parseFloat(greaterMatch[1] || greaterMatch[2]);
    if (!isNaN(limit)) {
      const outside = val < limit;
      return { status: outside ? 'outside' : 'within', isHigh: false, isLow: outside };
    }
  }

  const rangeMatch = cleanRange.match(/([\d.]+)\s*(?:-|–|—|to)\s*([\d.]+)/i);
  if (rangeMatch) {
    const min = parseFloat(rangeMatch[1]);
    const max = parseFloat(rangeMatch[2]);
    if (!isNaN(min) && !isNaN(max)) {
      if (val < min) return { status: 'outside', isHigh: false, isLow: true };
      if (val > max) return { status: 'outside', isHigh: true, isLow: false };
      return { status: 'within', isHigh: false, isLow: false };
    }
  }

  if (val < defaultMin) return { status: 'outside', isHigh: false, isLow: true };
  if (val > defaultMax) return { status: 'outside', isHigh: true, isLow: false };
  return { status: 'within', isHigh: false, isLow: false };
}

const UNIT_CANDIDATES = [
  'g/dL', 'g/dl', '/cumm', 'cumm', '/cum', 'cum', 'cells/cumm', 'million/cumm',
  '/mcL', 'million/mcL', '10³/µL', '10^3/uL', '%', 'fL', 'fl', 'pg', 'mg/dL',
  'mg/dl', 'mL/min/1.73m²', 'mL/min', 'mEq/L', 'meq/l', 'U/L', 'u/l',
  'µIU/mL', 'uIU/mL', 'mIU/L', 'ng/mL', 'pg/mL', 'mmol/L', 'mcg/dL', 'ng/dL',
  'mg/L', 'mm/hr', 'ratio', 'seconds'
];

/**
 * Parses raw text extracted from a blood report and matches clinical analytes.
 * Supports both single-line ('Haemoglobin: 15 g/dL') and multi-line tabular layouts ('Haemoglobin' on line i, '15' on line i+1).
 */
export function parseBloodReportClientText(rawText: string, fileName: string): BloodReportExtractionResult {
  const lines = rawText.split('\n').map((l) => l.trim()).filter(Boolean);
  const measurements: ExtractedLabMeasurement[] = [];
  const seenIds = new Set<string>();

  let i = 0;
  while (i < lines.length) {
    const cleanLine = lines[i].replace(/\|/g, ' ').replace(/\t/g, ' ');
    const lowerLine = cleanLine.toLowerCase();

    let matchedDef: BloodTestDirectoryEntry | null = null;
    let matchedAlias: string | null = null;

    for (const def of BLOOD_TESTS_DIRECTORY) {
      if (seenIds.has(def.id)) continue;

      for (const alias of def.aliases) {
        const regex = new RegExp(`(?:\\b|^)${alias.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(?:\\b|$|:|\\(|\\/)`, 'i');
        if (regex.test(lowerLine)) {
          matchedDef = def;
          matchedAlias = alias;
          break;
        }
      }
      if (matchedDef) break;
    }

    if (!matchedDef || !matchedAlias) {
      i++;
      continue;
    }

    let valRaw: string | null = null;
    let refRange: string | null = null;
    let unit = matchedDef.defaultUnit;

    // Detect unit on current line
    for (const cand of UNIT_CANDIDATES) {
      if (lowerLine.includes(cand.toLowerCase())) {
        unit = cand;
        break;
      }
    }

    // 1. Check if line i itself has the numerical value
    const aliasIdx = lowerLine.indexOf(matchedAlias);
    const sub = cleanLine.slice(aliasIdx + matchedAlias.length);

    const numMatch =
      sub.match(/[:=\s]+([0-9]{1,3}(?:,[0-9]{3})*(?:\.[0-9]+)?|[0-9]+(?:\.[0-9]+)?)/) ||
      sub.match(/\b([0-9]{1,3}(?:,[0-9]{3})*(?:\.[0-9]+)?|[0-9]+(?:\.[0-9]+)?)\b/);

    const rangeMatch = sub.match(
      /(?:ref|range|interval|stated|normal)?\s*[:=\(\[]?\s*([<>]=?\s*[0-9,.]+|[0-9,.]+\s*(?:-|–|—|to)\s*[0-9,.]+)/i
    );

    if (numMatch) {
      valRaw = numMatch[1];
      if (rangeMatch && rangeMatch[1].trim() !== valRaw) {
        refRange = rangeMatch[1].trim();
      }
    } else {
      // 2. Multi-line tabular lookahead
      const lookaheadLimit = Math.min(lines.length, i + 6);
      for (let j = i + 1; j < lookaheadLimit; j++) {
        const candLine = lines[j].trim();
        const candLower = candLine.toLowerCase();

        // Stop if another analyte alias starts on this candidate line
        const isOtherAnalyte = BLOOD_TESTS_DIRECTORY.some(
          (m) =>
            !seenIds.has(m.id) &&
            m.id !== matchedDef!.id &&
            m.aliases.some((a) => {
              const r = new RegExp(`(?:\\b|^)${a.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(?:\\b|$|:|\\(|\\/)`, 'i');
              return r.test(candLower);
            })
        );
        if (isOtherAnalyte) break;

        // Check for reference range
        if (['-', '–', '—', 'to'].some((sep) => candLine.includes(sep)) && !refRange) {
          const rM = candLine.match(/([0-9,.]+\s*(?:-|–|—|to)\s*[0-9,.]+)/);
          if (rM) {
            refRange = rM[1].trim();
            continue;
          }
        } else if (/^[<>]=?\s*[0-9.]+$/.test(candLine) && !refRange) {
          refRange = candLine.trim();
          continue;
        }

        // Check for numerical value
        if (!valRaw) {
          const valM = candLine.match(/^([0-9]{1,3}(?:,[0-9]{3})*(?:\.[0-9]+)?|[0-9]+(?:\.[0-9]+)?)$/);
          if (valM) {
            valRaw = valM[1];
            continue;
          }
        }

        // Check for unit
        for (const cand of UNIT_CANDIDATES) {
          if (candLower.includes(cand.toLowerCase())) {
            unit = cand;
            break;
          }
        }
      }
    }

    if (!valRaw) {
      i++;
      continue;
    }

    if (!refRange) {
      refRange = matchedDef.typicalRange;
    }

    if (unit && !refRange.includes(unit) && !refRange.startsWith('<') && !refRange.startsWith('>')) {
      refRange = `${refRange} ${unit}`;
    }

    const evalRes = evaluateRangeStatus(valRaw, refRange, matchedDef.min, matchedDef.max);

    seenIds.add(matchedDef.id);
    measurements.push({
      id: matchedDef.id,
      name: matchedDef.name,
      abbreviation: matchedDef.abbreviation,
      value: valRaw,
      unit,
      referenceRange: refRange,
      status: evalRes.status,
      isHigh: evalRes.isHigh,
      isLow: evalRes.isLow,
      description: matchedDef.whatItMeasures,
      clinicalPurpose: matchedDef.clinicalPurpose,
      caveat: matchedDef.caveat,
      ifHigh: matchedDef.ifHigh,
      ifLow: matchedDef.ifLow,
      category: matchedDef.category
    });

    i++;
  }

  const outsideCount = measurements.filter((m) => m.status === 'outside').length;
  const totalCount = measurements.length;
  const withinCount = totalCount - outsideCount;

  return {
    success: totalCount > 0,
    title: `Report: ${fileName}`,
    subtitle: `${totalCount} laboratory analytes extracted & mapped to Blood Tests Directory`,
    measurements,
    totalCount,
    outsideCount,
    withinCount,
    fileName,
    processingTimeMs: 35,
    engineUsed: 'MedCheck Blood Tests Directory Parser',
    rawTextSnippet: rawText.slice(0, 300)
  };
}

/**
 * Downscales image files in browser using HTML5 Canvas to prevent multi-megabyte uploads
 * and keep vision OCR response under 1.5 seconds.
 */
function downscaleImageFile(file: File, maxDim = 1400): Promise<string> {
  return new Promise((resolve) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const img = new Image();
      img.onload = () => {
        let w = img.width;
        let h = img.height;
        if (Math.max(w, h) > maxDim) {
          const ratio = maxDim / Math.max(w, h);
          w = Math.round(w * ratio);
          h = Math.round(h * ratio);
        }
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.drawImage(img, 0, 0, w, h);
          resolve(canvas.toDataURL('image/jpeg', 0.85));
        } else {
          resolve(e.target?.result as string);
        }
      };
      img.onerror = () => resolve(e.target?.result as string);
      img.src = e.target?.result as string;
    };
    reader.onerror = () => resolve('');
    reader.readAsDataURL(file);
  });
}

/**
 * Universal Blood Report Ingestion function
 * Supports PDF (via Mozilla PDF.js), Images (PNG, JPG, WEBP), and Text files (.txt, .csv)
 */
export async function extractBloodReportUnified(file: File): Promise<BloodReportExtractionResult> {
  const startTime = Date.now();
  const fileName = file.name;
  const isPdf = file.type === 'application/pdf' || fileName.toLowerCase().endsWith('.pdf');
  const isImage = file.type.startsWith('image/') || /\.(png|jpe?g|webp|bmp)$/i.test(fileName);
  const isText = file.type.startsWith('text/') || /\.(txt|csv|tsv|json)$/i.test(fileName);

  let previewUrl = '';
  let rawText = '';
  let imageBase64Payload = '';

  // 1. PDF File Extraction via Mozilla PDF.js
  if (isPdf) {
    try {
      const buffer = await file.arrayBuffer();
      const pdfRes = await extractFromPdf(buffer);
      if (pdfRes.imagePreview) {
        previewUrl = pdfRes.imagePreview;
        // If digital text was scarce, send canvas snapshot as imageBase64 for vision OCR
        if (!pdfRes.lines || pdfRes.lines.join('').length < 30) {
          imageBase64Payload = pdfRes.imagePreview;
        }
      }
      if (pdfRes.lines && pdfRes.lines.length > 0) {
        rawText = pdfRes.lines.join('\n');
      }

      // Also read entire PDF as base64 for backend pypdf fallback
      if (!imageBase64Payload) {
        const reader = new FileReader();
        imageBase64Payload = await new Promise((res) => {
          reader.onload = () => res((reader.result as string) || '');
          reader.readAsDataURL(file);
        });
      }
    } catch (e) {
      console.warn('PDF.js blood report parse notice:', e);
    }
  }

  // 2. Image File Preview & Canvas Downscaling
  if (isImage) {
    try {
      previewUrl = URL.createObjectURL(file);
      imageBase64Payload = await downscaleImageFile(file, 1400);
    } catch (e) {
      console.warn('Image downscale notice:', e);
    }
  }

  // 3. Text File Reading
  if (isText) {
    try {
      rawText = await file.text();
    } catch (e) {
      console.warn('Text file read notice:', e);
    }
  }

  // 4. Try FastAPI Backend endpoint
  try {
    const apiBase = (import.meta as any).env?.VITE_API_BASE_URL || '';
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 45000);

    const resp = await fetch(`${apiBase}/api/extract-blood-report`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        fileName,
        text: rawText,
        imageBase64: imageBase64Payload || undefined
      }),
      signal: controller.signal
    });
    clearTimeout(timeout);

    if (resp.ok) {
      const data = await resp.json();
      if (data && data.success && data.measurements && data.measurements.length > 0) {
        return {
          ...data,
          title: `Report: ${fileName}`,
          subtitle: `${data.totalCount} analytes extracted & mapped to Blood Tests Directory`,
          fileName,
          previewUrl: previewUrl || data.previewUrl,
          processingTimeMs: Date.now() - startTime,
          engineUsed: data.engineUsed || 'FastAPI Backend + Blood Tests Directory'
        };
      }
    }
  } catch (backendErr) {
    console.warn('Backend blood report endpoint notice, running client-side parser:', backendErr);
  }

  // 5. In-Browser Blood Tests Directory Parser Execution
  const clientResult = parseBloodReportClientText(rawText || fileName, fileName);
  return {
    ...clientResult,
    previewUrl,
    processingTimeMs: Date.now() - startTime,
    engineUsed: isPdf ? 'Mozilla PDF.js Vector Engine' : 'Client Blood Tests Directory Parser'
  };
}
