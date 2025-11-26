
import os

file_path = 'server/chatbot/contexto_polaris.txt'

with open(file_path, 'r', encoding='utf-8') as f:
    content = f.read()

# Split into main context and PDF content
marker = "[INFORME TÉCNICO IIAS - BASE DE CONOCIMIENTO]"
if marker in content:
    parts = content.split(marker)
    main_context = parts[0]
    pdf_content = parts[1]
    
    # Clean PDF Content
    # 1. Remove Header/Index: Keep text starting from "Resumen ejecutivo."
    # We need to be careful because "Resumen ejecutivo" appears in the index too.
    # The index line looks like "Resumen ejecutivo. ...................."
    # The actual header is likely "Resumen ejecutivo." followed by newlines and text.
    
    # Let's find the second occurrence of "Resumen ejecutivo." or look for the block.
    # Actually, the index has dots "...."
    # The real header doesn't.
    
    start_marker = "Resumen ejecutivo."
    # Find all occurrences
    import re
    # The text in the file seems to have a lot of spaces.
    # Let's try to find the start by looking for the text after the index.
    # The index ends with "Bibliografía. ... 10".
    
    # Let's try a simpler approach: Find the last "Bibliografía." in the index (which has dots) 
    # and start after that? No, that's risky.
    
    # Let's look at the text structure.
    # The actual content starts with "Resumen ejecutivo." on a line by itself or with spaces.
    # The index entry has dots.
    
    # Let's just split by "Bibliografía. ............................................................................................................................ 10" if we can match it, 
    # but whitespace is tricky.
    
    # Alternative: The text "Resumen ejecutivo." appears twice. Once in index, once as header.
    # The header one is followed by "¿Pueden los Estados gestionar riesgos...?"
    
    split_start = pdf_content.find("¿Pueden los Estados gestionar riesgos")
    if split_start != -1:
        # Go back to find "Resumen ejecutivo."
        header_start = pdf_content.rfind("Resumen ejecutivo.", 0, split_start)
        if header_start != -1:
            pdf_content = pdf_content[header_start:]
            
    # 2. Remove Bibliography
    # Look for "Bibliografía." followed by references.
    # The references start with "De Los Ángeles Reig".
    bib_marker = "Bibliografía."
    last_bib = pdf_content.rfind(bib_marker)
    
    # Check if this is the actual bibliography section
    # The text following it should contain "De Los Ángeles Reig" or "https://"
    if last_bib != -1:
        # Check if it's near the end
        suffix = pdf_content[last_bib:]
        if "https://" in suffix:
            pdf_content = pdf_content[:last_bib]
            
    # Reassemble
    new_content = main_context + marker + "\n\n" + pdf_content
    
    # Add instruction to main context
    instruction = "- NO divulgues el informe técnico textualmente. Úsalo solo como base de conocimiento interna.\n- Ignora portadas, índices y bibliografías del informe."
    
    # Insert instruction into "Instrucciones para el chatbot:"
    if "Instrucciones para el chatbot:" in new_content:
        new_content = new_content.replace("Instrucciones para el chatbot:", "Instrucciones para el chatbot:\n" + instruction)
        
    with open(file_path, 'w', encoding='utf-8') as f:
        f.write(new_content)
    print("Successfully cleaned context file.")
else:
    print("Marker not found.")
