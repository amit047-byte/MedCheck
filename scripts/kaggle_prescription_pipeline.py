"""
MedCheck Kaggle Dual-Stage Prescription Extraction Pipeline
Stage 1: PaliGemma (google/paligemma-3b-mix-448) - Open Weights Vision OCR
Stage 2: MedGemma (google/medgemma-1.5-4b-it) - Gated Clinical Entity Parsing
FastAPI + Pyngrok Public HTTPS Tunnel
"""

import os
import re
import io
import time
import base64
import threading
from typing import Optional, List, Dict, Any

import torch
from PIL import Image
from pydantic import BaseModel
from huggingface_hub import login
from pyngrok import ngrok
import nest_asyncio
import uvicorn
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from transformers import (
    PaliGemmaForConditionalGeneration,
    PaliGemmaProcessor,
    AutoTokenizer,
    AutoModelForCausalLM,
    BitsAndBytesConfig,
)

# ---------------------------------------------------------------------------
# 1. Credentials & Token Setup
# ---------------------------------------------------------------------------
# Note: PaliGemma is publicly accessible on HF / Kaggle.
# ONLY MedGemma requires Hugging Face authentication token access.
try:
    from kaggle_secrets import UserSecretsClient
    user_secrets = UserSecretsClient()
    HF_TOKEN = user_secrets.get_secret("HF_TOKEN")
    NGROK_AUTH_TOKEN = user_secrets.get_secret("NGROK_AUTH_TOKEN")
except Exception:
    HF_TOKEN = os.environ.get("HF_TOKEN", "your_huggingface_token_here")
    NGROK_AUTH_TOKEN = os.environ.get("NGROK_AUTH_TOKEN", "your_ngrok_token_here")

if HF_TOKEN and HF_TOKEN != "your_huggingface_token_here":
    login(token=HF_TOKEN)
    print("✓ Hugging Face authenticated for MedGemma access.")

if NGROK_AUTH_TOKEN and NGROK_AUTH_TOKEN != "your_ngrok_token_here":
    ngrok.set_auth_token(NGROK_AUTH_TOKEN)
    print("✓ ngrok authentication token configured.")

# ---------------------------------------------------------------------------
# 2. Hardware Allocation (Dual GPU Support)
# ---------------------------------------------------------------------------
num_gpus = torch.cuda.device_count()
device_paligemma = "cuda:0" if num_gpus > 0 else "cpu"
device_medgemma = "cuda:1" if num_gpus > 1 else ("cuda:0" if num_gpus > 0 else "cpu")
print(f"Allocated Devices -> PaliGemma: {device_paligemma} | MedGemma: {device_medgemma}")

# ---------------------------------------------------------------------------
# 3. Model Loading
# ---------------------------------------------------------------------------
# Stage 1: PaliGemma (Vision OCR)
paligemma_id = "google/paligemma-3b-mix-448"
print(f"Loading PaliGemma Vision OCR ({paligemma_id})...")
paligemma_processor = PaliGemmaProcessor.from_pretrained(paligemma_id)
paligemma_model = PaliGemmaForConditionalGeneration.from_pretrained(
    paligemma_id,
    torch_dtype=torch.bfloat16 if torch.cuda.is_available() else torch.float32,
    device_map={"": device_paligemma}
).eval()
print("✓ PaliGemma loaded.")

# Stage 2: MedGemma (Clinical Reasoning & Parsing)
medgemma_id = "google/medgemma-1.5-4b-it"
print(f"Loading MedGemma Clinical LLM ({medgemma_id})...")
bnb_config = BitsAndBytesConfig(
    load_in_4bit=True,
    bnb_4bit_quant_type="nf4",
    bnb_4bit_compute_dtype=torch.bfloat16,
    bnb_4bit_use_double_quant=True
)

medgemma_tokenizer = AutoTokenizer.from_pretrained(medgemma_id, token=HF_TOKEN)
medgemma_model = AutoModelForCausalLM.from_pretrained(
    medgemma_id,
    token=HF_TOKEN,
    quantization_config=bnb_config if torch.cuda.is_available() else None,
    device_map={"": device_medgemma}
).eval()
print("✓ MedGemma loaded.")

# ---------------------------------------------------------------------------
# 4. Inference Logic
# ---------------------------------------------------------------------------
def run_paligemma_ocr(image: Image.Image) -> List[str]:
    """Transcribes prescription text using PaliGemma vision processor."""
    prompt = "ocr"
    inputs = paligemma_processor(
        text=prompt,
        images=image.convert("RGB"),
        return_tensors="pt"
    ).to(device_paligemma)

    with torch.no_grad():
        output = paligemma_model.generate(
            **inputs,
            max_new_tokens=512,
            do_sample=False
        )

    decoded = paligemma_processor.decode(output[0], skip_special_tokens=True).strip()
    if decoded.startswith(prompt):
        decoded = decoded[len(prompt):].strip()

    lines = [line.strip() for line in decoded.split("\n") if line.strip()]
    return lines if lines else ([decoded] if decoded else [])


def run_medgemma_extraction(ocr_text: str) -> Dict[str, Any]:
    """Extracts structured clinical entities using MedGemma."""
    system_prompt = (
        "You are an expert clinical pharmacist and medical entity extraction system.\n"
        "Given the raw OCR transcription of a medical prescription, extract the clinical entities into strict JSON.\n"
        "Follow this exact schema:\n"
        "{\n"
        '  "patient": {\n'
        '    "name": "Patient Name",\n'
        '    "age": 45,\n'
        '    "gender": "Male / Female / Unknown",\n'
        '    "conditions": ["Condition 1", "Condition 2"],\n'
        '    "allergies": []\n'
        "  },\n"
        '  "drugs": [\n'
        "    {\n"
        '      "name": "Brand Name",\n'
        '      "genericName": "Active Ingredient",\n'
        '      "dose": "Dosage (e.g. 500mg)",\n'
        '      "route": "Oral / Topical / IV",\n'
        '      "frequency": "Once daily / Twice daily / TID",\n'
        '      "duration": "7 days",\n'
        '      "standardDose": "Standard clinical dose range (e.g. 500mg - 1000mg daily)",\n'
        '      "clinicalAlert": "Clinical alerts, safety contraindications, or dosing warnings"\n'
        "    }\n"
        "  ]\n"
        "}\n"
        "Return ONLY the valid JSON object. No explanation or extra text."
    )

    messages = [
        {"role": "user", "content": f"{system_prompt}\n\nPrescription OCR Text:\n{ocr_text}"}
    ]

    prompt_str = medgemma_tokenizer.apply_chat_template(
        messages,
        tokenize=False,
        add_generation_prompt=True
    )

    inputs = medgemma_tokenizer(prompt_str, return_tensors="pt").to(device_medgemma)

    with torch.no_grad():
        outputs = medgemma_model.generate(
            **inputs,
            max_new_tokens=768,
            temperature=0.1,
            do_sample=False
        )

    generated_text = medgemma_tokenizer.decode(
        outputs[0][inputs["input_ids"].shape[1]:],
        skip_special_tokens=True
    ).strip()

    try:
        json_match = re.search(r"\{.*\}", generated_text, re.DOTALL)
        if json_match:
            return json.loads(json_match.group(0))
    except Exception as e:
        print("Fallback JSON parse error:", e)

    return {
        "patient": {"name": "Prescription Patient", "age": 35, "gender": "Unknown", "conditions": [], "allergies": []},
        "drugs": []
    }

# ---------------------------------------------------------------------------
# 5. FastAPI Application
# ---------------------------------------------------------------------------
app = FastAPI(title="MedCheck Kaggle Dual-Stage API", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

class ScanRequest(BaseModel):
    imageBase64: Optional[str] = None
    fileName: Optional[str] = None
    forceSlowPath: Optional[bool] = False

@app.get("/health")
def health():
    return {
        "status": "healthy",
        "paligemma_device": device_paligemma,
        "medgemma_device": device_medgemma,
        "engine": "PaliGemma (OCR) + MedGemma (Clinical Parsing)"
    }

@app.post("/api/scan-prescription")
def scan_prescription(req: ScanRequest):
    start_time = time.time()
    if not req.imageBase64:
        raise HTTPException(status_code=400, detail="Missing imageBase64 in request.")

    try:
        raw_b64 = req.imageBase64
        if "base64," in raw_b64:
            raw_b64 = raw_b64.split("base64,")[1]
        img_bytes = base64.b64decode(raw_b64)
        image = Image.open(io.BytesIO(img_bytes)).convert("RGB")
        img_width, img_height = image.size
    except Exception as err:
        raise HTTPException(status_code=400, detail=f"Invalid image format: {str(err)}")

    # Stage 1: PaliGemma Vision OCR
    ocr_lines = run_paligemma_ocr(image)
    ocr_stream = "\n".join(ocr_lines) if ocr_lines else "No readable text detected."

    # Stage 2: MedGemma Clinical Entity Extraction
    med_result = run_medgemma_extraction(ocr_stream)

    processing_time = int((time.time() - start_time) * 1000)

    return {
        "success": True,
        "engine": "Dual-Stage: PaliGemma (Vision OCR) + MedGemma (Clinical Extraction)",
        "pipelineVersion": "v5.0-Kaggle-DualGPU",
        "processingTimeMs": processing_time,
        "imageWidth": img_width,
        "imageHeight": img_height,
        "ocrLines": ocr_lines,
        "ocrTokens": [],
        "patient": med_result.get("patient", {
            "name": "Prescription Patient",
            "age": 35,
            "gender": "Unknown",
            "conditions": [],
            "allergies": []
        }),
        "drugs": med_result.get("drugs", []),
        "qwenReasoning": f"PaliGemma detected {len(ocr_lines)} text lines. MedGemma extracted {len(med_result.get('drugs', []))} medications.",
        "route_taken": "Kaggle Dual-GPU: PaliGemma + MedGemma",
        "legal_disclaimer": "AI-generated clinical extraction. Requires licensed physician review before dispensing."
    }

# ---------------------------------------------------------------------------
# 6. Server Launch & Ngrok Tunnel
# ---------------------------------------------------------------------------
def main():
    nest_asyncio.apply()
    port = 8000
    public_url = ngrok.connect(port).public_url
    print("\n" + "=" * 70)
    print("🚀 LIVE NGROK API TUNNEL IS READY:")
    print(f"🔗 Base URL:             {public_url}")
    print(f"📡 Prescription Endpoint: {public_url}/api/scan-prescription")
    print(f"🏥 Health Check:         {public_url}/health")
    print("=" * 70 + "\n")

    def start_uvicorn():
        uvicorn.run(app, host="0.0.0.0", port=port, log_level="warning")

    thread = threading.Thread(target=start_uvicorn, daemon=True)
    thread.start()
    print("Server running in background.")

if __name__ == "__main__":
    main()
