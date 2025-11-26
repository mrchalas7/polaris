# Instrucciones para usar la clave Gemini con el chatbot local

Este directorio contiene el chatbot Flask que actúa como la interfaz "tal cual" del chatbot Polaris.

IMPORTANTE: Nunca subas tu clave API al repositorio ni la pegues en mensajes públicos.

Pasos para configurar tu clave localmente (macOS / zsh):

1. Copia el ejemplo y crea un archivo `.env` local:

```bash
cp .env.example .env
```

2. Abre `server/chatbot/.env` y reemplaza `AIzaSyBhLLeaFhq5ZhYIe5tCPZKOd5EDSUeuvZ8` por tu clave real.

3. (Opcional) Ajusta `GEMINI_API_URL` si usas un endpoint personalizado.

4. Arranca el entorno virtual e instala dependencias (solo la primera vez):

```bash
cd server/chatbot
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
```

5. Arranca el chatbot Flask:

```bash
python3 app.py
```

6. En otra terminal arranca el proxy Node (desde la raíz del repo):

```bash
USE_LOCAL_CHATBOT=1 node server/index.js
```

7. Abre la app React y ve a la comisión CEAP completa:

```
http://localhost:3000/commission/ceap/full
```

Pruebas rápidas (desde cualquier terminal):

```bash
curl -sS -X POST http://localhost:5003/api/chat -H "Content-Type: application/json" -d '{"pregunta":"Prueba","dominio":"Ciberseguridad"}' | jq .
```

Si prefieres no proporcionar tu clave, el servidor Flask también tiene un modo "OFFLINE" (dev) que devuelve respuestas simuladas para desarrollo.

Si quieres, puedo crear un pequeño script `start-local.sh` que automatice estos pasos.
