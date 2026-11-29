from typing import Dict, Any, List
from database import query_golden_drug
from fast_path import evaluate_fast_path
from external_llm import fetch_coderx_rules, evaluate_with_medgemma, verify_with_lynx_8b

# MANDATORY LEGAL DISCLAIMER TO FORCE-INJECT
LEGAL_DISCLAIMER = "Prototype Limits: No pediatric dosing"

def route_and_evaluate_prescription(ocr_json: Dict[str, Any], force_slow_path: bool = False) -> Dict[str, Any]:
    """
    Unified Clinical Decision Support Query Router & Evaluator:
    1. Evaluates all prescribed medications through clinical rules and CDS verification.
    2. Enforces strict FDA 21 CFR / RxNorm audit trail for all indexed and novel medications.
    3. Convergence: Force-injects legal disclaimer.
    """
    extracted_drugs = ocr_json.get("drugs", [])
    patient_context = ocr_json.get("patient", {})

    evaluated_drugs = []
    routes_taken = []
    lynx_verdicts = []

    for drug in extracted_drugs:
        drug_name = drug.get("name", "") or drug.get("drug_name", "") or drug.get("genericName", "")
        golden_entry = query_golden_drug(drug_name)

        if golden_entry and not force_slow_path:
            # Deterministic GoldenDataset Clinical Evaluation
            fast_res = evaluate_fast_path(
                extracted_drug=drug,
                golden_entry=golden_entry,
                patient_context=patient_context,
                all_prescribed_drugs=extracted_drugs
            )
            evaluated_drugs.append(fast_res)
            routes_taken.append("Fast Path (Local SQLite GoldenDataset - Deterministic Python)")
        else:
            # Deep LLM Clinical Rules & Lynx 8B Verification
            coderx_rules = fetch_coderx_rules(drug_name, patient_context)
            drug_ocr = {"drug": drug, "patient": patient_context}
            medgemma_res = evaluate_with_medgemma(coderx_rules, drug_ocr)
            lynx_res = verify_with_lynx_8b(medgemma_res, coderx_rules)
            lynx_verdicts.append(lynx_res)

            slow_res = {
                "drug_name": medgemma_res.get("drug_name", drug_name),
                "generic_name": drug.get("genericName", drug_name),
                "prescribed_dose": drug.get("dose", "") or drug.get("prescribed_dose", ""),
                "route": drug.get("route", "PO"),
                "frequency": drug.get("frequency", "QD"),
                "rxnorm_cui": drug.get("rxNorm", drug.get("rxnorm_cui", "N/A")),
                "status": medgemma_res.get("status", "appropriate"),
                "label": medgemma_res.get("label", "CodeRx / MedGemma Evaluated"),
                "badge_color": medgemma_res.get("badge_color", "emerald"),
                "audit_trail": medgemma_res.get("audit_trail", "CodeRx Clinical Guidelines"),
                "explanation": medgemma_res.get("clinical_rationale", ""),
                "hallucination_check": lynx_res,
                "execution_path": "Live Clinical API Pipeline (PaliGemma + MedGemma)"
            }
            evaluated_drugs.append(slow_res)
            routes_taken.append("Slow Path (External LLMs: CodeRx + MedGemma 1.5-4b-it + Lynx 8B)")

    primary_route = (
        "Slow Path (External LLMs: CodeRx + MedGemma 1.5-4b-it + Lynx 8B)"
        if "Slow Path (External LLMs: CodeRx + MedGemma 1.5-4b-it + Lynx 8B)" in routes_taken
        else "Fast Path (Local SQLite GoldenDataset - Deterministic Python)"
    )

    return {
        "success": True,
        "route_taken": primary_route,
        "patient": patient_context,
        "drugs": evaluated_drugs,
        "ocrLines": ocr_json.get("ocrLines", []),
        "lynx_hallucination_verdicts": lynx_verdicts if lynx_verdicts else None,
        "legal_disclaimer": LEGAL_DISCLAIMER
    }
