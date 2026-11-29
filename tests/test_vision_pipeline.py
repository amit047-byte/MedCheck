import pytest
import os
import tempfile
import base64
from vision_ingest import ingest_prescription_image

def test_vision_ingest_pipeline():
    # Small valid base64 1x1 PNG
    sample_b64 = "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg=="
    result = ingest_prescription_image(sample_b64)

    assert "patient" in result
    assert "ocrLines" in result
    assert "ocrTokens" in result
    assert "drugs" in result
    assert "qwenReasoning" in result
