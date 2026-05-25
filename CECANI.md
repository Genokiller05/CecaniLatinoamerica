# CECANI

**Chatbot Empresarial Conectado con Automatización e Inteligencia**

---

## 📋 Descripción General

**CECANI** es un sistema de chatbot para WhatsApp diseñado para automatizar la comunicación empresarial. Integra **n8n**, **Google Sheets** y **Google Forms** para gestionar conversaciones, capturar leads y dar seguimiento a clientes de manera eficiente.

### Objetivo Principal

Automatizar la atención al cliente y la captación de leads a través de WhatsApp, almacenando toda la información estructurada en Google Sheets y permitiendo la recolección de datos mediante Google Forms.

---

## 🏗️ Arquitectura del Sistema

```
WhatsApp (Cliente)
      │
      ▼
┌─────────────────────────────────────────────┐
│          WhatsApp Business Cloud API         │
│  (Meta Developer / WABA / Número verificado) │
└──────────────┬──────────────────────────────┘
               │
               ▼
┌─────────────────────────────────────────────┐
│              n8n (Orquestador)               │
│                                              │
│  ┌─────────────────┐  ┌──────────────────┐  │
│  │ Receptor WhatsApp│  │ Webhook Forms    │  │
│  │ (Trigger Msgs)   │  │ (POST Form data) │  │
│  └────────┬─────────┘  └────────┬─────────┘  │
│           │                     │            │
│           ▼                     ▼            │
│  ┌──────────────────────────────────────┐    │
│  │    Google Sheets (Base de datos)     │    │
│  │  - Conversaciones                    │    │
│  │  - Leads/Clientes                    │    │
│  │  - Respuestas de Formularios         │    │
│  └──────────────────────────────────────┘    │
└─────────────────────────────────────────────┘
               │
               ▼
┌─────────────────────────────────────────────┐
│         Google Forms (Formularios)           │
│  - Registro de clientes                      │
│  - Encuestas                                 │
│  - Recolección de datos estructurados        │
└─────────────────────────────────────────────┘
```

---

## 🔧 Componentes y Tecnologías

### 1. n8n (Orquestador de Automatización)
- **Versión:** Última estable (Docker)
- **URL Local:** http://127.0.0.1:5678
- **URL Pública (Túnel):** `npx --yes @n8n-as-code/n8n-manager instances tunnel url n8n-manager-cecani-48c698e0`
- **Tipo de instancia:** Managed Docker local con túnel Cloudflare
- **Workflows:**
  - `CECANI - Chatbot WhatsApp Receptor` — Recibe y responde mensajes de WhatsApp
  - `CECANI - Webhook Formulario Google` — Procesa respuestas de Google Forms
  - `CECANI - Consultar Cliente en Sheets` — Consulta datos de clientes registrados
  - `CECANI - Verificar Entorno` — Diagnóstico del sistema

### 2. WhatsApp Business Cloud API
- **Requisito:** Cuenta de Meta Developer
- **Requisito:** WhatsApp Business Account (WABA)
- **Requisito:** Número de teléfono verificado en WABA
- **Conexión:** A través del nodo `WhatsApp Business Cloud` y `WhatsApp Trigger` en n8n

### 3. Google Sheets (Base de Datos)
- **Uso:** Almacenamiento de conversaciones, leads, respuestas
- **Conexión:** OAuth2 o Service Account desde n8n
- **Hojas sugeridas:**
  - `Conversaciones` — Registro de todos los mensajes entrantes/salientes
  - `Leads` — Datos de clientes capturados
  - `Formularios` — Respuestas recibidas desde Google Forms

### 4. Google Forms (Formularios)
- **Uso:** Recolección estructurada de datos de clientes
- **Conexión:** Google Apps Script envía POST al webhook de n8n
- **Flujo:** Usuario recibe enlace → Completa formulario → Apps Script → Webhook n8n → Sheets → Confirmación WhatsApp

### 5. Docker (Infraestructura)
- **Uso:** Contenedor de n8n con persistencia SQLite
- **Puerto local:** 5678
- **Túnel público:** Cloudflare Tunnel (TryCloudflare)

---

## 📂 Estructura del Proyecto

```
C:\atomatizacion\
├── AGENTS.md                        # Configuración de agente AI
├── CECANI.md                        # Este documento
├── n8nac-config.json                # Configuración n8n-as-code
├── workflows\
│   └── cecani\
│       ├── cecani-chatbot-receptor.workflow.ts          # Workflow principal de WhatsApp
│       ├── cecani-formulario-webhook.workflow.ts        # Webhook para Google Forms
│       ├── cecani-consulta-cliente.workflow.ts          # Consulta de clientes en Sheets
│       ├── cecani-env.workflow.ts                       # Diagnóstico del entorno
│       ├── cecani-captura-leads-getresponse.workflow.ts # Captura leads desde GetResponse LP
│       └── cecani-gestion-clientes-cursos.workflow.ts   # Gestión clientes de cursos en Sheets
├── .github\agents\
│   └── n8n-architect.agent.md       # Instrucciones del agente n8n
├── .n8nac\
│   └── skills\                      # Skills de n8n-as-code
└── .vscode\                         # Configuración de VS Code
```

---

## 🚀 Flujo de Trabajo

### Flujo 1: Conversación WhatsApp

```
1. Cliente envía mensaje a WhatsApp Business
2. WhatsApp Trigger en n8n captura el mensaje
3. Nodo "Normalizar Mensaje" extrae datos relevantes
4. Nodo "Registrar en Google Sheets" guarda la conversación
5. Nodo "Clasificar Intención" analiza el mensaje:
   ├─ Saludar → Responde con bienvenida y menú
   ├─ Formulario → Envía enlace de Google Forms
   ├─ Despedida → Responde despedida cordial
   └─ Default → Responde mensaje genérico
```

### Flujo 2: Respuesta de Formulario

```
1. Cliente recibe enlace de Google Forms vía WhatsApp
2. Cliente completa y envía el formulario
3. Google Apps Script detecta el envío
4. Apps Script envía POST al Webhook de n8n
5. n8n procesa y guarda los datos en Google Sheets
6. n8n envía confirmación por WhatsApp al cliente
```

---

## ⚙️ Configuración Inicial

### Paso 1: Credenciales de Meta / WhatsApp Business

1. Ve a https://developers.facebook.com
2. Crea una aplicación de tipo "Business"
3. Configura el producto WhatsApp Business API
4. Crea o conecta tu WhatsApp Business Account (WABA)
5. Verifica un número de teléfono
6. Genera un token de acceso permanente
7. En n8n, crea una credencial tipo "WhatsApp Business Cloud" con:
   - **Access Token:** Token permanente generado
   - **Business Account ID:** ID de tu WABA

### Paso 2: Credenciales de Google (Sheets)

**Opción A — OAuth2 (recomendado para producción):**
1. Ve a https://console.cloud.google.com
2. Crea un proyecto o selecciona uno existente
3. Habilita la API de Google Sheets
4. Crea credenciales OAuth 2.0
5. Configura la pantalla de consentimiento
6. En n8n, usa "Google OAuth2" para autenticar

**Opción B — Service Account (recomendado para desarrollo):**
1. En Google Cloud Console, crea una Service Account
2. Descarga el archivo JSON de la clave
3. Comparte tu hoja de Google Sheets con el email de la Service Account
4. En n8n, crea credencial "Google Service Account"

### Paso 3: Configurar Google Apps Script (Forms → n8n)

1. Abre tu Google Forms
2. Haz clic en los 3 puntos → "Editor de secuencias de comandos"
3. Crea un nuevo script con el siguiente código:

```javascript
function onFormSubmit(e) {
  const respuestas = e.values;
  const data = {
    timestamp: respuestas[0],
    nombre: respuestas[1],
    email: respuestas[2],
    telefono: respuestas[3],
    mensaje: respuestas[4] || ''
  };
  
  const url = '[URL_PUBLICA_DEL_TUNEL]/webhook/cecani-formulario';
  
  UrlFetchApp.fetch(url, {
    method: 'POST',
    contentType: 'application/json',
    payload: JSON.stringify(data)
  });
}
```

4. Configura el activador: `onFormSubmit` → "Al enviar un formulario"
5. Guarda y da los permisos necesarios

### Paso 4: Configurar Google Sheets en n8n

Para cada nodo de Google Sheets en los workflows, configura:
- **Document ID:** El ID de tu Google Sheet (de la URL: `https://docs.google.com/spreadsheets/d/[ID]/edit`)
- **Sheet Name:** El nombre de la hoja (ej. "Conversaciones", "Leads", "Formularios")
- Define las columnas en el Resource Mapper del nodo

### Paso 5: Configurar WhatsApp Business Cloud en n8n

Para cada nodo de WhatsApp, configura:
- **Phone Number ID:** El ID del número de teléfono de tu WABA
- **Credential:** La credencial de WhatsApp Business Cloud que creaste

---

## 📊 Google Sheets Estructura Sugerida

### Hoja: `Conversaciones`
| timestamp | from | profileName | messageText | messageType | messageId |
|-----------|------|-------------|-------------|-------------|-----------|
| 2026-05-21... | 521234567890 | Juan Pérez | Hola, quiero información | text | wamid... |

### Hoja: `Leads`
| timestamp | nombre | email | telefono | mensaje | origen | estado |
|-----------|--------|-------|----------|---------|--------|--------|
| 2026-05-21... | Juan Pérez | juan@email.com | 521234567890 | Interesado en servicios | WhatsApp | Nuevo |

### Hoja: `Formularios`
| timestamp | nombre | email | telefono | mensaje | formularioId | respuestaId |
|-----------|--------|-------|----------|---------|-------------|-------------|
| 2026-05-21... | María García | maria@email.com | 529876543210 | Consulta sobre precios | CECANI | r123... |

---

## 🛠️ Comandos Útiles

```bash
# Ver estado del entorno n8n
npx --yes n8nac workspace status --json

# Listar workflows
npx --yes n8nac list

# Subir un workflow a n8n
npx --yes n8nac push workflows\cecani\cecani-chatbot-receptor.workflow.ts

# Subir con verificación
npx --yes n8nac push workflows\cecani\cecani-chatbot-receptor.workflow.ts --verify

# Validar sintaxis de un workflow
npx --yes n8nac validate workflows\cecani\cecani-chatbot-receptor.workflow.ts

# Verificar estado del túnel público
npx --yes @n8n-as-code/n8n-manager tunnel status n8n-manager-cecani-48c698e0

# Obtener URL del túnel
npx --yes @n8n-as-code/n8n-manager show public-url --instance n8n-manager-cecani-48c698e0

# Ver ejecuciones de un workflow
npx --yes n8nac execution list --workflow-id <id> --limit 5 --json

# Obtener enlace de presentación de un workflow
npx --yes n8nac workflow present <id> --json

# Detener/Iniciar la instancia
npx --yes @n8n-as-code/n8n-manager instances stop n8n-manager-cecani-48c698e0
npx --yes @n8n-as-code/n8n-manager instances start n8n-manager-cecani-48c698e0
```

---

## 🔐 Consideraciones de Seguridad

1. **Tokens de WhatsApp:** Rotar cada 30 días. Nunca compartir tokens.
2. **Google Service Account:** Guardar JSON en lugar seguro. No subir a repositorios.
3. **Túnel público:** El túnel de Cloudflare es efímero. Para producción, usa un dominio propio con SSL.
4. **Webhook:** En producción, configurar autenticación en el webhook (header validation).
5. **Datos sensibles:** No almacenar datos sensibles no necesarios. Cumplir con GDPR/LFPDPPP según aplique.
6. **n8n:** Configurar contraseña de administrador en variables de entorno.

---

## 📈 Posibles Mejoras Futuras

- [ ] **AI/NLP:** Integrar OpenAI o Gemini para respuestas inteligentes
- [ ] **Memoria de conversación:** Usar Redis para mantener contexto entre mensajes
- [ ] **Dashboard:** Tablero en tiempo real con métricas de conversaciones
- [ ] **CRM:** Sincronización bidireccional con HubSpot, Salesforce o similar
- [ ] **Respuestas multimedia:** Enviar imágenes, PDFs y videos
- [ ] **Plantillas:** Usar plantillas de WhatsApp Business para mensajes estructurados
- [ ] **Webhook seguro:** Implementar verificación de firma HMAC
- [ ] **Múltiples formularios:** Soporte para diferentes tipos de formularios según intención
- [ ] **Idiomas:** Soporte multilingüe automático
- [ ] **Analíticas:** Reportes semanales automáticos

---

## 👨‍💻 Mantenimiento

### Diario
- Revisar ejecuciones fallidas en n8n

### Semanal
- Verificar estado del túnel público
- Revisar Google Sheets por datos inconsistentes

### Mensual
- Rotar token de acceso de WhatsApp
- Verificar límites de API de WhatsApp (250 conversaciones gratuitas/día)
- Respaldar la base de datos SQLite de n8n

---

## 🆘 Soporte

Si encuentras problemas:
1. Revisa las ejecuciones: `npx --yes n8nac execution list --limit 10`
2. Verifica que Docker esté corriendo: `docker ps`
3. Confirma que el túnel esté activo: `npx --yes @n8n-as-code/n8n-manager tunnel status n8n-manager-cecani-48c698e0`
4. Revisa los logs de n8n: `docker logs n8n-manager-cecani-48c698e0`

---

**Proyecto CECANI** — Automatización Inteligente para WhatsApp
