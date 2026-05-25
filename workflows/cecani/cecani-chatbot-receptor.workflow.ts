import { workflow, node, links } from '@n8n-as-code/transformer';

// <workflow-map>
// Workflow : CECANI - Chatbot WhatsApp Receptor
// Nodes   : 8  |  Connections: 7
//
// NODE INDEX
// ──────────────────────────────────────────────────────────────────
// Property name                    Node type (short)         Flags
// WhatsappTrigger                    whatsAppTrigger
// NormalizarMensaje                  code
// RegistrarEnGoogleSheets            googleSheets
// ClasificarIntencion                switch
// RespuestaSaludo                    whatsApp
// RespuestaFormulario                whatsApp
// RespuestaDespedida                 whatsApp
// RespuestaDefault                   whatsApp
//
// ROUTING MAP
// ──────────────────────────────────────────────────────────────────
// WhatsappTrigger
//    → NormalizarMensaje
//      → RegistrarEnGoogleSheets
//        → ClasificarIntencion
//          → RespuestaSaludo
//         .out(1) → RespuestaFormulario
//         .out(2) → RespuestaDespedida
//         .out(3) → RespuestaDefault
// </workflow-map>

// =====================================================================
// METADATA DU WORKFLOW
// =====================================================================

@workflow({
    id: 'pi4v4MMdSJGau9Cz',
    name: 'CECANI - Chatbot WhatsApp Receptor',
    active: false,
    isArchived: false,
    settings: { executionOrder: 'v1' },
})
export class CecaniChatbotWhatsappReceptorWorkflow {
    // =====================================================================
    // CONFIGURATION DES NOEUDS
    // =====================================================================

    @node({
        id: '9fe2a0cb-e34d-43fd-a94e-c600b089b9e9',
        webhookId: '15b8694a-a57a-4b94-9cf4-def301e33fa1',
        name: 'WhatsApp Trigger',
        type: 'n8n-nodes-base.whatsAppTrigger',
        version: 1,
        position: [250, 300],
    })
    WhatsappTrigger = {
        updates: ['messages'],
        options: {},
    };

    @node({
        id: 'ac6607e3-b95f-4dd9-8182-5720ed441927',
        name: 'Normalizar Mensaje',
        type: 'n8n-nodes-base.code',
        version: 2,
        position: [500, 300],
    })
    NormalizarMensaje = {
        language: 'javaScript',
        jsCode: `// Extraer datos del mensaje de WhatsApp
const entry = $input.first().json.entry?.[0];
const change = entry?.changes?.[0];
const value = change?.value;

let from = '';
let messageText = '';
let messageType = '';
let timestamp = '';
let messageId = '';

if (value) {
  const metadata = value.metadata;
  const contact = value.contacts?.[0];
  const message = value.messages?.[0];
  
  from = contact?.wa_id || '';
  const profileName = contact?.profile?.name || '';
  messageType = message?.type || '';
  timestamp = message?.timestamp || '';
  messageId = message?.id || '';
  
  if (message?.type === 'text') {
    messageText = message.text?.body || '';
  } else if (message?.type === 'interactive') {
    const interactive = message.interactive;
    if (interactive.type === 'button_reply') {
      messageText = interactive.button_reply?.title || '';
    } else if (interactive.type === 'list_reply') {
      messageText = interactive.list_reply?.title || '';
    }
  } else if (message?.type === 'audio') {
    messageText = '[Mensaje de audio]';
  } else if (message?.type === 'image') {
    messageText = '[Imagen recibida]';
  }
}

return [{
  json: {
    from,
    profileName,
    messageText,
    messageType,
    timestamp,
    messageId,
    raw: value
  }
}];`,
    };

    @node({
        id: '504eed47-4e9b-4816-8e5e-61f146a3d1f9',
        name: 'Registrar en Google Sheets',
        type: 'n8n-nodes-base.googleSheets',
        version: 4.7,
        position: [750, 300],
    })
    RegistrarEnGoogleSheets = {
        resource: 'sheet',
        operation: 'append',
        documentId: {
            mode: 'list',
            value: '',
        },
        sheetName: {
            mode: 'list',
            value: '',
        },
        columns: {
            mappingMode: 'defineBelow',
            value: {
                schema: {
                    values: [
                        {
                            columnName: 'timestamp',
                            columnType: 'string',
                            id: 'timestamp',
                        },
                        {
                            columnName: 'from',
                            columnType: 'string',
                            id: 'from',
                        },
                        {
                            columnName: 'profileName',
                            columnType: 'string',
                            id: 'profileName',
                        },
                        {
                            columnName: 'messageText',
                            columnType: 'string',
                            id: 'messageText',
                        },
                        {
                            columnName: 'messageType',
                            columnType: 'string',
                            id: 'messageType',
                        },
                        {
                            columnName: 'messageId',
                            columnType: 'string',
                            id: 'messageId',
                        },
                    ],
                },
            },
            inputs: {
                timestamp: {
                    value: '={{ $json.timestamp }}',
                },
                from: {
                    value: '={{ $json.from }}',
                },
                profileName: {
                    value: '={{ $json.profileName }}',
                },
                messageText: {
                    value: '={{ $json.messageText }}',
                },
                messageType: {
                    value: '={{ $json.messageType }}',
                },
                messageId: {
                    value: '={{ $json.messageId }}',
                },
            },
        },
        options: {
            cellFormat: 'USER_ENTERED',
            handlingExtraData: 'insertInNewColumn',
        },
    };

    @node({
        id: '68e81c5d-aa7f-4493-ae44-f9e1e6515900',
        name: 'Clasificar Intencion',
        type: 'n8n-nodes-base.switch',
        version: 3.4,
        position: [1000, 300],
    })
    ClasificarIntencion = {
        mode: 'expression',
        numberOutputs: 4,
        output: '={{ (function() { const msg = $json.messageText.toLowerCase(); if (["hola","buenas","buen dia","buenas tardes","ayuda","info","informacion"].includes(msg)) return 0; if (["formulario","registro","registrarme","darme de alta","registrarse"].includes(msg)) return 1; if (["gracias","adios","chao","hasta luego","nos vemos","bye"].includes(msg)) return 2; return 3; })() }}',
    };

    @node({
        id: '13ee3aca-dd47-4fc4-a276-df7ffdb9c999',
        webhookId: '7348579d-8899-4033-8360-f8fe9dc8b28f',
        name: 'Respuesta Saludo',
        type: 'n8n-nodes-base.whatsApp',
        version: 1.1,
        position: [1250, 200],
    })
    RespuestaSaludo = {
        resource: 'message',
        operation: 'send',
        phoneNumberId: '',
        recipientPhoneNumber: '={{ $json.from }}',
        messageType: 'text',
        textBody:
            '={{ "¡Hola " + $json.profileName + "! Bienvenido a CECANI 🚀\\n\\n¿En qué puedo ayudarte?\\n\\nResponde *formulario* para enviar tus datos\\nResponde *ayuda* para conocer más sobre nosotros" }}',
    };

    @node({
        id: '227267c1-7925-42de-8e1d-d4a0823f87c2',
        webhookId: 'cc23cc1d-4aa8-4973-b79c-74a48e351d52',
        name: 'Respuesta Formulario',
        type: 'n8n-nodes-base.whatsApp',
        version: 1.1,
        position: [1250, 400],
    })
    RespuestaFormulario = {
        resource: 'message',
        operation: 'send',
        phoneNumberId: '',
        recipientPhoneNumber: '={{ $json.from }}',
        messageType: 'text',
        textBody:
            '={{ "Hola " + $json.profileName + ", aquí tienes el enlace para registrarte:\\n\\n[URL_DEL_FORMULARIO]\\n\\nCompleta tus datos y te contactaremos pronto." }}',
    };

    @node({
        id: 'b2de8a0f-5cd0-484e-bc66-4f3ffcf1b588',
        webhookId: 'e550d438-2f6c-4225-95a0-52954043443c',
        name: 'Respuesta Despedida',
        type: 'n8n-nodes-base.whatsApp',
        version: 1.1,
        position: [1250, 600],
    })
    RespuestaDespedida = {
        resource: 'message',
        operation: 'send',
        phoneNumberId: '',
        recipientPhoneNumber: '={{ $json.from }}',
        messageType: 'text',
        textBody:
            '={{ "¡Gracias por contactarnos, " + $json.profileName + "!\\n\\nSi necesitas algo más, aquí estamos. ¡Que tengas un excelente día! 😊" }}',
    };

    @node({
        id: 'f306dfe8-0cc0-4ce6-bb79-13a48c6ef712',
        webhookId: '23e230f4-2d06-464c-a86d-a6a51c726569',
        name: 'Respuesta Default',
        type: 'n8n-nodes-base.whatsApp',
        version: 1.1,
        position: [1250, 800],
    })
    RespuestaDefault = {
        resource: 'message',
        operation: 'send',
        phoneNumberId: '',
        recipientPhoneNumber: '={{ $json.from }}',
        messageType: 'text',
        textBody:
            '={{ "Hola " + $json.profileName + ", gracias por tu mensaje.\\n\\nPor favor responde:\\n- *hola* para saludar\\n- *formulario* para registrarte\\n- *gracias* para finalizar\\n\\nTe responderemos pronto." }}',
    };

    // =====================================================================
    // ROUTAGE ET CONNEXIONS
    // =====================================================================

    @links()
    defineRouting() {
        this.WhatsappTrigger.out(0).to(this.NormalizarMensaje.in(0));
        this.NormalizarMensaje.out(0).to(this.RegistrarEnGoogleSheets.in(0));
        this.RegistrarEnGoogleSheets.out(0).to(this.ClasificarIntencion.in(0));
        this.ClasificarIntencion.out(0).to(this.RespuestaSaludo.in(0));
        this.ClasificarIntencion.out(1).to(this.RespuestaFormulario.in(0));
        this.ClasificarIntencion.out(2).to(this.RespuestaDespedida.in(0));
        this.ClasificarIntencion.out(3).to(this.RespuestaDefault.in(0));
    }
}
