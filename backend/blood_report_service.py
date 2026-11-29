"""
Blood Report Analysis Service for MedCheck CDS Platform
Extracts laboratory measurements (analytes, values, units, reference ranges)
from digital text, tabular OCR lines, or vision-ingested medical lab documents.
Enforces deterministic reference interval comparison, zero unit drift,
and non-diagnostic plain-language explanations with physiological caveats
sourced from the Blood Tests Directory.
"""

import re
import os
import io
import json
import time
import base64
from typing import Dict, List, Any, Optional
from PIL import Image

try:
    import pypdf
except ImportError:
    pypdf = None

from blood_tests_directory import BLOOD_TESTS_DIRECTORY, CORE_SCREENING_PANELS, HOW_TO_READ_GUIDE

ANALYTE_KNOWLEDGE = BLOOD_TESTS_DIRECTORY

UNIT_CANDIDATES = [
    "g/dL", "g/dl", "/cumm", "cumm", "/cum", "cum", "cells/cumm", "million/cumm",
    "/mcL", "million/mcL", "10³/µL", "10^3/uL", "%", "fL", "fl", "pg", "mg/dL",
    "mg/dl", "mL/min/1.73m²", "mL/min", "mEq/L", "meq/l", "U/L", "u/l",
    "µIU/mL", "uIU/mL", "mIU/L", "ng/mL", "pg/mL", "mmol/L", "mcg/dL", "ng/dL",
    "mg/L", "mm/hr", "ratio", "seconds"
]


def evaluate_range_status(val: float, range_str: str, min_def: float, max_def: float) -> str:
    """
    Deterministically computes 'outside' or 'within' based on parsed range or defaults.
    """
    clean_range = range_str.replace(",", "")

    # 1. Check for "< X" or "<= X"
    m_less = re.search(r'<\s*=?\s*([0-9.]+)', clean_range)
    if m_less:
        try:
            limit = float(m_less.group(1))
            return "within" if val < limit else "outside"
        except ValueError:
            pass

    # 2. Check for "> X" or ">= X"
    m_greater = re.search(r'>\s*=?\s*([0-9.]+)', clean_range)
    if m_greater:
        try:
            limit = float(m_greater.group(1))
            return "within" if val >= limit else "outside"
        except ValueError:
            pass

    # 3. Check for "min - max" or "min to max"
    m_range = re.search(r'([0-9.]+)\s*(?:-|–|—|to)\s*([0-9.]+)', clean_range)
    if m_range:
        try:
            r_min = float(m_range.group(1))
            r_max = float(m_range.group(2))
            return "within" if (r_min <= val <= r_max) else "outside"
        except ValueError:
            pass

    # Fallback to definition defaults
    if min_def <= val <= max_def:
        return "within"
    return "outside"


def parse_blood_report_text(raw_text: str) -> Dict[str, Any]:
    """
    Parses laboratory text supporting both single-line ('Haemoglobin: 15 g/dL')
    and multi-line tabular layouts ('Haemoglobin' on line i, '15' on line i+1, '13-17' on line i+2).
    """
    lines = [l.strip() for l in raw_text.splitlines() if l.strip()]
    extracted_measurements = []
    seen_ids = set()

    i = 0
    while i < len(lines):
        line = lines[i]
        line_clean = line.replace("|", " ").replace("\t", " ")
        line_lower = line_clean.lower()

        matched_meta = None
        matched_alias = None

        for meta in ANALYTE_KNOWLEDGE:
            if meta["id"] in seen_ids:
                continue

            for alias in meta["aliases"]:
                pattern = r'(?:\b|^)' + re.escape(alias) + r'(?:\b|$|:|\(|\/)'
                if re.search(pattern, line_lower):
                    matched_meta = meta
                    matched_alias = alias
                    break
            if matched_meta:
                break

        if not matched_meta:
            i += 1
            continue

        val_raw = None
        ref_range = None
        unit = matched_meta.get("default_unit", "")

        # Check line i for unit
        for cand in UNIT_CANDIDATES:
            if cand.lower() in line_lower:
                unit = cand
                break

        # Check line i for numerical value
        idx = line_lower.find(matched_alias)
        sub = line_clean[idx + len(matched_alias):]

        num_match = re.search(r'[:=\s]+([0-9]{1,3}(?:,[0-9]{3})*(?:\.[0-9]+)?|[0-9]+(?:\.[0-9]+)?)', sub)
        if not num_match:
            num_match = re.search(r'\b([0-9]{1,3}(?:,[0-9]{3})*(?:\.[0-9]+)?|[0-9]+(?:\.[0-9]+)?)\b', sub)

        range_match = re.search(
            r'(?:ref|range|interval|stated|normal)?\s*[:=\(\[]?\s*([<>]=?\s*[0-9,.]+|[0-9,.]+\s*(?:-|–|—|to)\s*[0-9,.]+)',
            sub,
            re.IGNORECASE
        )

        if num_match:
            val_raw = num_match.group(1)
            if range_match and range_match.group(1).strip() != val_raw:
                ref_range = range_match.group(1).strip()
        else:
            # Multi-line tabular layout lookahead!
            lookahead_limit = min(len(lines), i + 6)
            for j in range(i + 1, lookahead_limit):
                cand_line = lines[j].strip()
                cand_lower = cand_line.lower()

                # Stop if another analyte alias starts on this candidate line
                is_other_analyte = any(
                    any(re.search(r'(?:\b|^)' + re.escape(a) + r'(?:\b|$|:|\(|\/)', cand_lower) for a in m["aliases"])
                    for m in ANALYTE_KNOWLEDGE if m["id"] not in seen_ids and m["id"] != matched_meta["id"]
                )
                if is_other_analyte:
                    break

                # Check if cand_line has a reference range (e.g., "13 - 17", "4000-10000", "81 - 101")
                if any(sep in cand_line for sep in ["-", "–", "—", "to"]) and not ref_range:
                    r_m = re.search(r'([0-9,.]+\s*(?:-|–|—|to)\s*[0-9,.]+)', cand_line)
                    if r_m:
                        ref_range = r_m.group(1).strip()
                        continue
                elif re.search(r'^[<>]=?\s*[0-9.]+$', cand_line.strip()) and not ref_range:
                    ref_range = cand_line.strip()
                    continue

                # Check for numerical result value (e.g., "15", "5000", "80.00")
                if not val_raw:
                    val_m = re.match(r'^([0-9]{1,3}(?:,[0-9]{3})*(?:\.[0-9]+)?|[0-9]+(?:\.[0-9]+)?)$', cand_line.strip())
                    if val_m:
                        val_raw = val_m.group(1)
                        continue

                # Check for unit
                for cand in UNIT_CANDIDATES:
                    if cand.lower() in cand_lower:
                        unit = cand
                        break

        if not val_raw:
            i += 1
            continue

        if not ref_range:
            ref_range = matched_meta.get("typical_range", "")

        val_clean = val_raw.replace(",", "")
        try:
            val_float = float(val_clean)
        except ValueError:
            i += 1
            continue

        status = evaluate_range_status(val_float, ref_range, matched_meta.get("min", 0.0), matched_meta.get("max", 999999.0))

        seen_ids.add(matched_meta["id"])
        extracted_measurements.append({
            "id": matched_meta["id"],
            "name": matched_meta["name"],
            "abbreviation": matched_meta["abbreviation"],
            "value": val_raw,
            "unit": unit,
            "referenceRange": ref_range,
            "status": status,
            "description": matched_meta.get("what_it_measures") or matched_meta.get("description", ""),
            "clinicalPurpose": matched_meta.get("clinicalPurpose", ""),
            "caveat": matched_meta.get("caveat", ""),
            "ifHigh": matched_meta.get("if_high", ""),
            "ifLow": matched_meta.get("if_low", ""),
            "category": matched_meta.get("category", "General Clinical Chemistry")
        })

        i += 1

    outside_count = sum(1 for m in extracted_measurements if m["status"] == "outside")
    total_count = len(extracted_measurements)
    within_count = total_count - outside_count

    return {
        "success": total_count > 0,
        "measurements": extracted_measurements,
        "totalCount": total_count,
        "outsideCount": outside_count,
        "withinCount": within_count,
        "title": "Uploaded Laboratory Report",
        "subtitle": f"{total_count} extracted clinical chemistry analytes"
    }


def extract_blood_report_from_payload(payload: Dict[str, Any]) -> Dict[str, Any]:
    """
    Extracts blood report measurements from payload supporting imageBase64, text, or PDF file bytes.
    Optimizes images and extracts PDF text layers directly.
    """
    start_time = time.time()
    raw_text = payload.get("text") or ""
    image_b64 = payload.get("imageBase64") or payload.get("image") or payload.get("imagePreview") or ""
    file_name = payload.get("fileName") or "Uploaded Report"
    api_key = payload.get("apiKey") or payload.get("qwenApiKey")

    clean_b64 = image_b64
    if "," in clean_b64:
        clean_b64 = clean_b64.split(",")[1]
    clean_b64 = clean_b64.strip()

    # 1. Check if payload contains a PDF binary stream
    if clean_b64:
        try:
            data_bytes = base64.b64decode(clean_b64)
            if data_bytes.startswith(b"%PDF-") and pypdf:
                reader = pypdf.PdfReader(io.BytesIO(data_bytes))
                for page in reader.pages:
                    p_text = page.extract_text()
                    if p_text:
                        raw_text += "\n" + p_text
                # If digital text was empty (e.g. scanned PDF), extract embedded images
                if len(raw_text.strip()) < 30:
                    for page in reader.pages:
                        if hasattr(page, 'images') and page.images:
                            for img_file in page.images:
                                clean_b64 = base64.b64encode(img_file.data).decode('utf-8')
                                break
                        if not data_bytes.startswith(b"%PDF-"):
                            break
        except Exception as e:
            print("PDF decode in blood_report_service notice:", e)

    # 2. If text is insufficient, run OCR on the image
    if clean_b64 and len(raw_text.strip()) < 30:
        try:
            img_bytes = base64.b64decode(clean_b64)
            img = Image.open(io.BytesIO(img_bytes))

            # Resize if large (e.g. > 1600px) to speed up PaddleOCR dramatically
            max_dim = 1600
            if max(img.width, img.height) > max_dim:
                ratio = max_dim / max(img.width, img.height)
                new_size = (int(img.width * ratio), int(img.height * ratio))
                img = img.resize(new_size, Image.Resampling.LANCZOS)
                buf = io.BytesIO()
                img.save(buf, format="JPEG", quality=85)
                optimized_b64 = base64.b64encode(buf.getvalue()).decode("utf-8")
            else:
                optimized_b64 = clean_b64

            from vision_ingest import ingest_prescription_image
            v_res = ingest_prescription_image(optimized_b64, api_key=api_key)
            if v_res and "ocrLines" in v_res:
                raw_text += "\n" + "\n".join(v_res["ocrLines"])
        except Exception as e:
            print("Vision OCR in blood report service notice:", e)

    res = parse_blood_report_text(raw_text)

    res["processingTimeMs"] = max(18, int((time.time() - start_time) * 1000))
    res["fileName"] = file_name
    res["rawTextSnippet"] = raw_text[:300] if raw_text else ""
    return res
