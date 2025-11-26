
import os
from dotenv import load_dotenv
try:
    import google.genai as genai
except ImportError:
    print("google-genai not installed")
    exit(1)

load_dotenv()
api_key = os.getenv("GEMINI_API_KEY")
if not api_key:
    print("GEMINI_API_KEY not set")
    exit(1)

try:
    client = genai.Client(api_key=api_key)
    # Try to list models if the client supports it, or just try a generation with a known model
    # The new SDK might not have a simple list_models method on the client directly exposed the same way as the old one.
    # But let's try to see if we can find documentation or just try a different model name.
    
    print("Client initialized.")
    
    # Try to list models
    try:
        print("Listing models...")
        # The method might be client.models.list() or similar. 
        # Based on recent SDK, it might be client.models.list() returning an iterator
        for m in client.models.list():
            print(f"Found model: {m.name}")
    except Exception as e:
        print(f"Could not list models: {e}")

    # Attempt to use gemini-2.0-flash-exp (experimental) or gemini-1.5-flash
    models_to_try = ["gemini-2.0-flash-exp", "gemini-1.5-flash-8b", "gemini-1.5-flash"]
    
    for m in models_to_try:
        print(f"Testing model: {m}")
        try:
            response = client.models.generate_content(
                model=m,
                contents="Hello",
            )
            print(f"Success with {m}: {response.text}")
            break
        except Exception as e:
            print(f"Failed with {m}: {e}")

except Exception as e:
    print(f"Error: {e}")
