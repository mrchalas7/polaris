from pypdf import PdfReader
import sys

try:
    # Use the exact path provided
    path = "/Users/jaimeadolfochalasminaya/Downloads/IIAS-INFORME TÉCNICO .pdf"
    reader = PdfReader(path)
    text = ""
    for page in reader.pages:
        text += page.extract_text() + "\n"
    print(text)
except Exception as e:
    print(f"Error: {e}")
