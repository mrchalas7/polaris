import os
from dotenv import load_dotenv
import google.genai as genai

load_dotenv()
API_KEY = os.getenv("GEMINI_API_KEY")

if not API_KEY:
    print("API Key not found")
    exit(1)

client = genai.Client(api_key=API_KEY)

try:
    for m in client.models.list():
        print(f"Model: {m.name}")
except Exception as e:
    print(f"Error: {e}")
