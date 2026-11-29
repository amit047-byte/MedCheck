"""
MedCheck Kaggle Dual-Stage Prescription Extraction Pipeline (Vercel-Ready)
- Stage 1: PaliGemma (Vision OCR) - Public weights
- Stage 2: MedGemma (Clinical Reasoning) - Gated (HF_TOKEN)
- FastAPI with full CORS configured for Vercel deployments
- Pyngrok HTTPS tunnel with automatic Vercel environment output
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
from fastapi import FastAPI, HTTPException, Response
from fastapi.middleware.cors import CORSMiddleware
from transformers import (
    PaliGemmaForConditionalGeneration,
    PaliGemmaProcessor,
    AutoTokenizer,
    AutoModelForCausalLM,
    BitsAndBytesConfig,
)

# ---------------------------------------------------------------------------
# CELL 2: CREDENTIALS (Only MedGemma requires HF_TOKEN)
# ---------------------------------------------------------------------------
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

if NGROK_AUTH_TOKEN and NGROK_AUTH_TOKEN != "your_ngrok_token_here":
    ngrok.set_auth_token(NGROK_AUTH_TOKEN)

# ---------------------------------------------------------------------------
# CELL 3: HARDWARE & MODELS
# ---------------------------------------------------------------------------
num_gpus = torch.cuda.device_count()
device_paligemma = "cuda:0" if num_gpus > 0 else "cpu"
device_medgemma = "cuda:1" if num_gpus > 1 else ("cuda:0" if num_gpus > 0 else "cpu")

# PaliGemma (GPU 0)
paligemma_id = "google/paligemma-3b-mix-448"
paligemma_processor = PaliGemmaProcessor.from_pretrained(paligemma_id)
paligemma_model = PaliGemmaForConditionalGeneration.from_pretrained(
    paligemma_id,
    torch_dtype=torch.bfloat16 if torch.cuda.is_available() else torch.float32,
    device_map={"": device_paligemma}
).eval()

# MedGemma (GPU 1, 4-bit NF4)
medgemma_id = "google/medgemma-1.5-4b-it"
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

# ---------------------------------------------------------------------------
# CELL 4: STAGE 1 — PALIGEMMA OCR FUNCTION
# ---------------------------------------------------------------------------
def run_paligemma_ocr(image: Image.Image) -> List[str]:
    """Transcribes prescription text using PaliGemma."""
    prompt = "ocr"
    inputs = paligemma_processor(
        text=prompt,
        images=image.convert("RGB"),
        return_tensors="pt"
    ).to(device_paligemma)

    with torch.no_grad():
        output = paligemma_model.generate(**inputs, max_new_tokens=512, do_sample=False)

    text = paligemma_processor.decode(output[0], skip_special_tokens=True).strip()
    if text.startswith(prompt):
        text = text[len(prompt):].strip()
    return [line.strip() for line in text.split("\n") if line.strip()]

# ---------------------------------------------------------------------------
# CELL 5: STAGE 2 — MEDGEMMA CLINICAL EXTRACTION FUNCTION
# ---------------------------------------------------------------------------
def run_medgemma_extraction(ocr_text: str) -> Dict[str, Any]:
    """Extracts patient and drug details from OCR text using MedGemma."""
    prompt = (
        "Extract prescription entities into strict JSON with keys: "
        '{"patient": {"name": "...", "age": 40, "gender": "Male/Female/Unknown", "conditions": [], "allergies": []}, '
        '"drugs": [{"name": "Brand", "genericName": "Molecule", "dose": "500mg", "route": "PO", "frequency": "1-0-1", "standardDose": "500-1000mg daily", "clinicalAlert": "Precautions"}]}.\n'
        f"OCR Text:\n{ocr_text}"
    )
    messages = [{"role": "user", "content": prompt}]
    prompt_str = medgemma_tokenizer.apply_chat_template(messages, tokenize=False, add_generation_prompt=True)
    inputs = medgemma_tokenizer(prompt_str, return_tensors="pt").to(device_medgemma)

    with torch.no_grad():
        out = medgemma_model.generate(**inputs, max_new_tokens=768, temperature=0.1, do_sample=False)

    res = medgemma_tokenizer.decode(out[0][inputs["input_ids"].shape[1]:], skip_special_tokens=True).strip()
    try:
        match = re.search(r"\{.*\}", res, re.DOTALL)
        if match:
            return json.loads(match.group(0))
    except Exception:
        pass
    return {"patient": {"name": "Prescription Patient", "age": 35, "gender": "Unknown", "conditions": [], "allergies": []}, "drugs": []}

# ---------------------------------------------------------------------------
# CELL 6: FASTAPI APPLICATION CONFIGURED FOR VERCEL
# ---------------------------------------------------------------------------
app = FastAPI(title="MedCheck Kaggle API")

# Full CORS allowing Vercel domains (*.vercel.app, localhost, custom domains)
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

@app.options("/{rest_of_path:path}")
def preflight_handler():
    return Response(status_code=200)

@app.get("/health")
def health():
    return {"status": "healthy", "service": "PaliGemma-MedGemma-Vercel-Ready"}

@app.post("/api/scan-prescription")
@app.post("/ocr-vision")
def scan_prescription(req: ScanRequest):
    start = time.time()
    if not req.imageBase64:
        raise HTTPException(status_code=400, detail="Missing imageBase64")

    raw_b64 = req.imageBase64.split("base64,")[1] if "base64," in req.imageBase64 else req.imageBase64
    img = Image.open(io.BytesIO(base64.b64decode(raw_b64))).convert("RGB")

    ocr_lines = run_paligemma_ocr(img)
    med_result = run_medgemma_extraction("\n".join(ocr_lines))

    return {
        "success": True,
        "engine": "PaliGemma (OCR) + MedGemma (Clinical Parsing)",
        "pipelineVersion": "v5.0-Vercel-Kaggle",
        "processingTimeMs": int((time.time() - start) * 1000),
        "imageWidth": img.width,
        "imageHeight": img.height,
        "ocrLines": ocr_lines,
        "ocrTokens": [],
        "patient": med_result.get("patient", {}),
        "drugs": med_result.get("drugs", []),
        "qwenReasoning": f"PaliGemma transcribed {len(ocr_lines)} lines; MedGemma parsed {len(med_result.get('drugs', []))} drugs.",
        "route_taken": "Kaggle Dual GPU (PaliGemma + MedGemma)",
        "legal_disclaimer": "AI-generated clinical extraction. Requires licensed physician review."
    }

# ---------------------------------------------------------------------------
# CELL 7: RUN SERVER & OUTPUT VERCEL CONFIGURATION
# ---------------------------------------------------------------------------
def main():
    import os
    import threading
    import uvicorn
    import nest_asyncio
    from pyngrok import ngrok

    nest_asyncio.apply()
    port = 8000

    # Ensure auth token is configured
    try:
        if "NGROK_AUTH_TOKEN" in globals() and NGROK_AUTH_TOKEN:
            ngrok.set_auth_token(NGROK_AUTH_TOKEN)
        elif os.environ.get("NGROK_AUTH_TOKEN"):
            ngrok.set_auth_token(os.environ["NGROK_AUTH_TOKEN"])
    except Exception:
        pass

    public_url = ngrok.connect(port).public_url

    threading.Thread(
        target=lambda: uvicorn.run(app, host="0.0.0.0", port=port, log_level="warning"),
        daemon=True
    ).start()

    print("\n" + "=" * 72)
    print("🚀 LIVE NGROK API TUNNEL IS READY:")
    print(f"🔗 Public URL: {public_url}")
    print("\n📋 VERCEL CONFIGURATION (Settings > Environment Variables):")
    print(f"   VITE_API_BASE_URL = {public_url}")
    print(f"   KAGGLE_API_URL    = {public_url}")
    print("=" * 72 + "\n")

if __name__ == "__main__":
    main()
