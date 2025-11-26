# app.py - Polaris Chat: Versión Híbrida (Contexto TXT + Lógica Estratégica)
import os, re, secrets
from flask import Flask, request, jsonify, render_template, session
from flask_cors import CORS
from dotenv import load_dotenv

# Configuración y Inicialización de Gemini (Mantenida)
try:
    import google.genai as genai
except ImportError:
    print("ERROR: El paquete 'google-genai' no se pudo importar.")
    genai = None

load_dotenv()
API_KEY = os.getenv("GEMINI_API_KEY")

try:
    if not genai:
        raise ImportError("google-genai no instalado")
    if not API_KEY:
        raise ValueError("Variable GEMINI_API_KEY no configurada")
    client = genai.Client(api_key=API_KEY)
    API_STATUS_OK = True
    print("INFO: Gemini inicializado.")
except Exception as e:
    print(f"ERROR CRÍTICO: {e}")
    client = None
    API_STATUS_OK = False

app = Flask(__name__)
CORS(app) # Habilitar CORS para todas las rutas

# Usar una variable de entorno para la clave secreta o generar una si no existe
app.secret_key = os.getenv("SECRET_KEY", secrets.token_hex(16)) 

# Configuración de Sesión para Historia de Chat
MAX_HISTORY = 10
app.config["SESSION_COOKIE_NAME"] = "polaris_session"
app.config["SESSION_COOKIE_HTTPONLY"] = True
app.config["SESSION_COOKIE_SAMESITE"] = "Lax"

@app.after_request
def add_no_cache_headers(response):
    response.headers["Cache-Control"] = "no-store, no-cache, must-revalidate, max-age=0"
    response.headers["Pragma"] = "no-cache"
    response.headers["Expires"] = "0"
    return response

# Funciones Auxiliares (Mantenidas, asumiendo que están completas en el entorno del usuario)
def cargar_contexto(context_key=None):
    base_dir = os.path.dirname(os.path.abspath(__file__))
    
    # Mapa de archivos de contexto
    files = {
        'oasis': 'contexto_oasis.txt',
        'csnu': 'contexto_csnu.txt',
        'ag2': 'contexto_ag2.txt',
        'carp': 'contexto_carp.txt',
        'cij': 'contexto_cij.txt',
        'pspl': 'contexto_pspl.txt',
        'foromayores': 'contexto_foromayores.txt',
        'csw': 'contexto_csw.txt',
        'peacebuilding': 'contexto_peacebuilding.txt',
        'ceap': 'contexto_polaris.txt', # Default original
        'default': 'contexto_polaris.txt'
    }
    
    filename = files.get(context_key, files['default'])
    
    try:
        context_path = os.path.join(base_dir, filename)
        with open(context_path, 'r', encoding='utf-8') as f:
            return f.read()
    except Exception as e:
        print(f"Advertencia: No se pudo cargar {filename}: {e}")
        # Fallback to default if specific fails
        if filename != files['default']:
             try:
                context_path = os.path.join(base_dir, files['default'])
                with open(context_path, 'r', encoding='utf-8') as f:
                    return f.read()
             except:
                 return ""
        return ""

def inferir_contexto(dominio):
    if not dominio: return 'default'
    d = dominio.lower()
    if 'oasis' in d or 'clima' in d or 'isla' in d: return 'oasis'
    if 'csnu' in d or 'seguridad' in d or 'gaza' in d: return 'csnu'
    if 'ag2' in d or 'comercio' in d or 'sancion' in d: return 'ag2'
    if 'carp' in d or 'policía' in d or 'seguridad ciudadana' in d: return 'carp'
    if 'cij' in d or 'justicia' in d or 'derechos humanos' in d: return 'cij'
    if 'pspl' in d or 'pública' in d or 'gobierno' in d: return 'pspl'
    if 'foromayores' in d or 'alcalde' in d or 'ciudad' in d or 'urbano' in d: return 'foromayores'
    if 'csw' in d or 'mujer' in d or 'género' in d or 'humanitario' in d: return 'csw'
    if 'peacebuilding' in d or 'paz' in d or 'conflicto' in d or 'medio oriente' in d: return 'peacebuilding'
    if 'ceap' in d or 'biotecnología' in d: return 'ceap'
    return 'default'

def construir_prompt(dominio, pregunta, historial, modo=None, context_key=None):
    if not context_key:
        context_key = inferir_contexto(dominio)
        
    contexto = cargar_contexto(context_key)
    
    # Personalización por modo: si se especifica un modo (ej. comisión o entorno), indicarlo al modelo
    modo_line = f"Modo operativo: {modo}." if modo else ""
    # Lógica de construcción de prompt: usar el contexto base y añadir indicaciones por dominio y modo
    prompt = (
        f"{contexto}\n{modo_line}\nDominio de Consulta: {dominio}\nHistorial:\n{historial}\nPregunta: {pregunta}"
    )
    return prompt

def limpiar_html(texto):
    if not texto: return ""
    # Eliminar scripts y estilos maliciosos básicos
    texto = re.sub(r'<script.*?>.*?</script>', '', texto, flags=re.DOTALL | re.IGNORECASE)
    texto = re.sub(r'<style.*?>.*?</style>', '', texto, flags=re.DOTALL | re.IGNORECASE)
    return texto

def es_consulta_simple(pregunta):
    # Determinar si la consulta es simple basada en longitud o palabras clave
    if len(pregunta.split()) < 5:
        return True
    return False

def obtener_respuesta_web(pregunta, dominio, historial, modo=None, context_key=None):
    # No usar modo offline: exigir que la API de Gemini esté disponible
    if not API_STATUS_OK or not client:
        raise RuntimeError("GEMINI_API_KEY no configurada o cliente Gemini no disponible. Añade la clave en server/chatbot/.env y reinicia el servicio.")

    try:
        prompt = construir_prompt(dominio, pregunta, historial, modo, context_key)
        # Temperatura ajustada a 0.35 para respuestas inteligentes pero precisas
        temperatura = 0.35 
        # Usar un modelo existente y estable
        model_name = "gemini-2.0-flash"
        response = client.models.generate_content(
            model=model_name,
            contents=prompt,
            config=genai.types.GenerateContentConfig(temperature=temperatura)
        )
        return limpiar_html(response.text or "Sin respuesta operativa.")
    except Exception as e:
        return f"Error en procesamiento de datos: {e}"

# ==============================================================================
# RUTAS DE LA APLICACIÓN
# ==============================================================================

@app.route('/')
def serve_index():
    # Obtener una versión de compilación simple para anti-caché
    BUILD_VERSION = os.environ.get("BUILD_VERSION", "1.0.0")
    return render_template('index.html', BUILD_VERSION=BUILD_VERSION)

# Fallback: Si el proxy corta la ruta /api/chat y llega como POST /, manejarlo como chat
@app.route('/', methods=['POST'])
def chat_root():
    return chat()

# ****************************************************************************
# RUTA CORREGIDA: AÑADIDA PARA LA PÁGINA INSTITUCIONAL
# ****************************************************************************
@app.route('/sobre')
def sobre_polaris():
    BUILD_VERSION = os.environ.get("BUILD_VERSION", "1.0.0")
    return render_template('sobre.html', BUILD_VERSION=BUILD_VERSION)
# ******************************************************************************

@app.route('/api/chat', methods=['GET', 'POST'])
def chat():
    if request.method == 'GET':
        return jsonify({"ok": True, "message": "Polaris Chat API is running. Use POST to send messages."})

    data = request.get_json(silent=True) or {}
    pregunta = data.get('pregunta', "").strip()
    dominio = data.get('dominio', 'Biotecnología')
    modo = data.get('modo', None)
    # Permitir especificar la comisión explícitamente
    context_key = data.get('commission', None) or data.get('context_key', None)
    
    if not pregunta:
        return jsonify({"ok": False, "error": "Entrada vacía."}), 400

    # Requerir que la API de Gemini esté configurada — no usar respuestas simuladas
    if not API_STATUS_OK or not client:
        return jsonify({"ok": False, "error": "GEMINI_API_KEY no configurada. Añade la clave en server/chatbot/.env y reinicia el servicio."}), 503

    # Permitir historial externo (stateless) o usar sesión
    historial_externo = data.get('historial', None)
    if historial_externo is not None and isinstance(historial_externo, list):
        historial = historial_externo
    else:
        historial = session.get('historial_chat', [])

    respuesta_html = obtener_respuesta_web(pregunta, dominio, historial, modo, context_key)

    # Actualizar historial de sesión
    historial.append({"role": "user", "content": pregunta})
    historial.append({"role": "assistant", "content": respuesta_html})

    if len(historial) > MAX_HISTORY:
        historial = historial[-MAX_HISTORY:]

    # Guardar en sesión solo si no se usó historial externo (o actualizar ambos, pero sesión es fallback)
    session['historial_chat'] = historial
    session.permanent = True

    return jsonify({"ok": True, "respuesta": respuesta_html, "historial": historial})

if __name__ == '__main__':
    # Usar un valor por defecto para el ID de construcción
    os.environ['BUILD_VERSION'] = os.environ.get("BUILD_VERSION", secrets.token_hex(4))
    # Flask necesita SECRET_KEY para sesiones
    if 'SECRET_KEY' not in os.environ:
         os.environ['SECRET_KEY'] = secrets.token_hex(16)
    
    port = int(os.environ.get('PORT', '5003'))
    host = os.environ.get('FLASK_HOST', '0.0.0.0')
    # Bind to 0.0.0.0 by default in development so other local services/containers can reach it
    app.run(debug=True, host=host, port=port)
