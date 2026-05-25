import { workflow, node, links } from '@n8n-as-code/transformer';

// <workflow-map>
// Workflow : CECANI - Webhook Formulario Google
// Nodes   : 5  |  Connections: 4
//
// NODE INDEX
// ──────────────────────────────────────────────────────────────────
// Property name                    Node type (short)         Flags
// WebhookFormulario                  webhook
// ProcesarDatosFormulario            code
// GuardarEnGoogleSheets              googleSheets
// EnviarConfirmacionWhatsapp         whatsApp
// RespuestaWebhook                   code
//
// ROUTING MAP
// ──────────────────────────────────────────────────────────────────
// WebhookFormulario
//    → ProcesarDatosFormulario
//      → GuardarEnGoogleSheets
//        → EnviarConfirmacionWhatsapp
//          → RespuestaWebhook
// </workflow-map>

// =====================================================================
// METADATA DU WORKFLOW
// =====================================================================

@workflow({
    id: 'tHomQgxCJvl5D8G2',
    name: 'CECANI - Webhook Formulario Google',
    active: false,
    isArchived: false,
    settings: { executionOrder: 'v1' },
})
export class CecaniWebhookFormularioGoogleWorkflow {
    // =====================================================================
    // CONFIGURATION DES NOEUDS
    // =====================================================================

    @node({
        id: '905f9d79-21ac-46f6-b6e7-6386f238a245',
        webhookId: '14848c3b-3a3f-4860-892f-e7ad2db278c8',
        name: 'Webhook Formulario',
        type: 'n8n-nodes-base.webhook',
        version: 2.1,
        position: [250, 300],
    })
    WebhookFormulario = {
        httpMethod: 'POST',
        path: 'cecani-formulario',
        authentication: 'none',
        responseMode: 'onReceived',
        responseCode: 200,
        options: {},
    };

    @node({
        id: 'f60ceba5-610d-49cd-bdea-f244497bb1ec',
        name: 'Procesar Datos Formulario',
        type: 'n8n-nodes-base.code',
        version: 2,
        position: [500, 300],
    })
    ProcesarDatosFormulario = {
        language: 'javaScript',
        jsCode: `// Procesar datos del formulario Google Forms
// Los datos pueden llegar en query params, body o de Google Apps Script

const body = $input.first().json;
const query = $input.first().json.query || {};

// Intentar detectar el formato de los datos
const datos = {
  timestamp: body.timestamp || body.Timestamp || new Date().toISOString(),
  nombre: body.nombre || body.Nombre || body.name || body.Name || '',
  email: body.email || body.Email || body.correo || body.Correo || '',
  telefono: body.telefono || body.Telefono || body.phone || body.Phone || query.from || '',
  mensaje: body.mensaje || body.Mensaje || body.message || body.Message || '',
  formularioId: body.formId || body.formulario || body.Formulario || 'CECANI',
  respuestaId: body.responseId || body.respuestaId || ''
};

return [{ json: datos }];`,
    };

    @node({
        id: '0b7a0887-1d15-4654-be67-075efd95a3c4',
        name: 'Guardar en Google Sheets',
        type: 'n8n-nodes-base.googleSheets',
        version: 4.7,
        position: [750, 300],
    })
    GuardarEnGoogleSheets = {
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
                            columnName: 'nombre',
                            columnType: 'string',
                            id: 'nombre',
                        },
                        {
                            columnName: 'email',
                            columnType: 'string',
                            id: 'email',
                        },
                        {
                            columnName: 'telefono',
                            columnType: 'string',
                            id: 'telefono',
                        },
                        {
                            columnName: 'mensaje',
                            columnType: 'string',
                            id: 'mensaje',
                        },
                        {
                            columnName: 'formularioId',
                            columnType: 'string',
                            id: 'formularioId',
                        },
                        {
                            columnName: 'respuestaId',
                            columnType: 'string',
                            id: 'respuestaId',
                        },
                    ],
                },
            },
            inputs: {
                timestamp: {
                    value: '={{ $json.timestamp }}',
                },
                nombre: {
                    value: '={{ $json.nombre }}',
                },
                email: {
                    value: '={{ $json.email }}',
                },
                telefono: {
                    value: '={{ $json.telefono }}',
                },
                mensaje: {
                    value: '={{ $json.mensaje }}',
                },
                formularioId: {
                    value: '={{ $json.formularioId }}',
                },
                respuestaId: {
                    value: '={{ $json.respuestaId }}',
                },
            },
        },
        options: {
            cellFormat: 'USER_ENTERED',
            handlingExtraData: 'insertInNewColumn',
        },
    };

    @node({
        id: 'af65532c-2bb3-45cf-bb9a-775f8e071a5d',
        webhookId: '9e62831e-3c49-463f-856b-b49f768381ad',
        name: 'Enviar Confirmacion WhatsApp',
        type: 'n8n-nodes-base.whatsApp',
        version: 1.1,
        position: [1000, 300],
    })
    EnviarConfirmacionWhatsapp = {
        resource: 'message',
        operation: 'send',
        phoneNumberId: '',
        recipientPhoneNumber: '={{ $json.telefono }}',
        messageType: 'text',
        textBody:
            '={{ "¡Hola " + $json.nombre + "! 🙌\\n\\nHemos recibido tu formulario correctamente.\\n\\nTe confirmamos tus datos:\\n📧 Email: " + $json.email + "\\n📝 Mensaje: " + $json.mensaje + "\\n\\nGracias por tu interés en CECANI. Te contactaremos pronto.\\n\\nSaludos 🚀" }}',
    };

    @node({
        id: '243940c4-ffb8-42e1-972e-3d400a5c72b4',
        name: 'Respuesta Webhook',
        type: 'n8n-nodes-base.code',
        version: 2,
        position: [1000, 500],
    })
    RespuestaWebhook = {
        language: 'javaScript',
        jsCode: `return [{
  json: {
    success: true,
    message: 'Formulario recibido correctamente',
    timestamp: new Date().toISOString()
  }
}];`,
    };

    // =====================================================================
    // ROUTAGE ET CONNEXIONS
    // =====================================================================

    @links()
    defineRouting() {
        this.WebhookFormulario.out(0).to(this.ProcesarDatosFormulario.in(0));
        this.ProcesarDatosFormulario.out(0).to(this.GuardarEnGoogleSheets.in(0));
        this.GuardarEnGoogleSheets.out(0).to(this.EnviarConfirmacionWhatsapp.in(0));
        this.EnviarConfirmacionWhatsapp.out(0).to(this.RespuestaWebhook.in(0));
    }
}
