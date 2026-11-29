"""
Unit Tests for MedCheck Blood Report Extraction & Directory Integration
"""

import sys
import os
import pytest

sys.path.insert(0, os.path.join(os.path.dirname(__file__), '..', 'backend'))

from blood_report_service import parse_blood_report_text, evaluate_range_status, extract_blood_report_from_payload
from blood_tests_directory import BLOOD_TESTS_DIRECTORY, CORE_SCREENING_PANELS

def test_directory_knowledge_base_populated():
    """Confirms Blood Tests Directory has entries for all 8 panels."""
    assert len(BLOOD_TESTS_DIRECTORY) >= 30
    assert len(CORE_SCREENING_PANELS) == 6

    # Verify key analytes exist
    analyte_ids = {item["id"] for item in BLOOD_TESTS_DIRECTORY}
    expected = {"wbc", "rbc", "hb", "hct", "plt", "glu_fasting", "hba1c", "creat", "egfr", "na", "k", "alt", "ast", "chol", "tsh"}
    assert expected.issubset(analyte_ids)

def test_range_status_evaluation():
    """Tests deterministic evaluation of outside/within across range formats."""
    # Standard interval "70–99"
    assert evaluate_range_status(85.0, "70–99 mg/dL", 70.0, 99.0) == "within"
    assert evaluate_range_status(138.0, "70–99 mg/dL", 70.0, 99.0) == "outside"
    assert evaluate_range_status(55.0, "70–99 mg/dL", 70.0, 99.0) == "outside"

    # Less-than boundary "< 200"
    assert evaluate_range_status(180.0, "< 200 mg/dL", 0.0, 200.0) == "within"
    assert evaluate_range_status(228.0, "< 200 mg/dL", 0.0, 200.0) == "outside"

    # Greater-than boundary "> 60"
    assert evaluate_range_status(85.0, "> 60 mL/min/1.73m²", 60.0, 999.0) == "within"
    assert evaluate_range_status(54.0, "> 60 mL/min/1.73m²", 60.0, 999.0) == "outside"

def test_parse_blood_report_text_extracts_analytes():
    """Verifies parsing of simulated multi-panel laboratory report."""
    raw_report = """
    CENTRAL PATHOLOGY CLINIC
    PATIENT REPORT: METABOLIC & HEMATOLOGY PANEL

    White Blood Cell Count: 11,400 /mcL (Ref: 4,000–10,000)
    Hemoglobin: 11.0 g/dL (Ref: 11.5–15.5)
    Platelet Count: 225,000 /mcL (Ref: 150,000–400,000)
    Hemoglobin A1c: 6.8 % (Ref: < 5.7 %)
    Fasting Blood Glucose: 136 mg/dL (Ref: 70–99)
    Serum Creatinine: 1.4 mg/dL (Ref: 0.7–1.3)
    eGFR: 54 mL/min/1.73m2 (Ref: > 60)
    Serum Sodium: 141 mEq/L (Ref: 135–145)
    Serum Potassium: 4.7 mEq/L (Ref: 3.5–5.0)
    Alanine Aminotransferase: 32 U/L (Ref: 7–56)
    """

    res = parse_blood_report_text(raw_report)
    assert res["success"] is True
    assert res["totalCount"] == 10
    assert res["outsideCount"] == 6
    assert res["withinCount"] == 4

    # Check that high/low context is attached
    wbc_item = next(m for m in res["measurements"] if m["id"] == "wbc")
    assert wbc_item["value"] == "11,400"
    assert wbc_item["unit"] == "/mcL"
    assert wbc_item["status"] == "outside"
    assert "Infection" in wbc_item["ifHigh"]

    creat_item = next(m for m in res["measurements"] if m["id"] == "creat")
    assert creat_item["value"] == "1.4"
    assert creat_item["status"] == "outside"

def test_extract_from_payload():
    """Verifies payload extraction wrapper."""
    payload = {
        "fileName": "patient_test.txt",
        "text": "TSH: 6.2 mIU/L\nTotal Cholesterol: 245 mg/dL\nFasting Glucose: 128 mg/dL"
    }
    res = extract_blood_report_from_payload(payload)
    assert res["success"] is True
    assert res["totalCount"] == 3
    assert res["outsideCount"] == 3

def test_parse_tabular_lookahead_flabs_format():
    """Verifies multi-line lookahead parsing of Flabs / British spelling tabular CBC reports."""
    tabular_report = """
    COMPLETE BLOOD COUNT (CBC)
    Haemoglobin
    15
    13-17
    g/dL
    Total Leucocyte Count
    5000
    4000-10000
    /cum
    Neutrophils
    50
    40-80
    %
    Eosinophils
    1
    1-6
    %
    Monocytes
    9
    2-10
    %
    Basophils
    0
    0-1
    %
    Absolute Lymphocyte Count
    2000
    1000-3000
    /cumm
    RBC Count
    5.0
    4.5-5.5
    million/cumm
    MCV
    80.00
    81-101
    fL
    MCH
    30.00
    27-32
    pg
    MCHC
    37.50
    31.5-34.5
    g/dL
    Hematocrit (Hct)
    40
    40-50
    %
    RDW
    12
    11.6-14.0
    %
    Platelet Count
    300000
    150000-410000
    /cumm
    MPV
    8.0
    7.5-11.5
    fL
    """
    res = parse_blood_report_text(tabular_report)
    assert res["success"] is True
    assert res["totalCount"] >= 14
    # MCV (80.00, ref 81-101) and MCHC (37.50, ref 31.5-34.5) must be outside
    mcv = next(m for m in res["measurements"] if m["id"] == "mcv")
    assert mcv["status"] == "outside"
    assert mcv["value"] == "80.00"

    mchc = next(m for m in res["measurements"] if m["id"] == "mchc")
    assert mchc["status"] == "outside"
    assert mchc["value"] == "37.50"

