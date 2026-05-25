import { workflow, node, links } from '@n8n-as-code/transformer';

// <workflow-map>
// Workflow : CECANI - Captura Leads Landing Pages (GetResponse)
// Nodes   : 6  |  Connections: 5
//
// NODE INDEX
// ──────────────────────────────────────────────────────────────────
// Property name                    Node type (short)         Flags
// WebhookGetresponse                 webhook
// NormalizarLead                     code
// GuardarLeadEnGoogleSheets          googleSheets
// CrearContactoEnGetresponse         getResponse
// NotificarLeadWhatsapp              whatsApp
// RespuestaWebhook                   code
//
// ROUTING MAP
// ──────────────────────────────────────────────────────────────────
// WebhookGetresponse
//    → NormalizarLead
//      → GuardarLeadEnGoogleSheets
//        → CrearContactoEnGetresponse
//          → NotificarLeadWhatsapp
//            → RespuestaWebhook
// </workflow-map>

// =====================================================================
// METADATA DU WORKFLOW
// =====================================================================

@workflow({
    id: 'qAhO5vMpnwPvYxt6',
    name: 'CECANI - Captura Leads Landing Pages (GetResponse)',
    active: false,
    isArchived: false,
    settings: { executionOrder: 'v1' },
})
export class CecaniCapturaLeadsLandingPagesGetresponseWorkflow {
    // =====================================================================
    // CONFIGURATION DES NOEUDS
    // =====================================================================

    @node({
        id: 'f4e561ab-5ca7-4e37-8c38-30bcf783ea83',
        webhookId: '352be907-ea4b-47b5-8b83-7e0a96ededd3',
        name: 'Webhook GetResponse',
        type: 'n8n-nodes-base.webhook',
        version: 2.1,
        position: [250, 300],
    })
    WebhookGetresponse = {
        httpMethod: 'POST',
        path: 'cecani-getresponse-lead',
        authentication: 'none',
        responseMode: 'onReceived',
        responseCode: 200,
        options: {},
    };

    @node({
        id: 'd6c445a9-697f-4db9-a221-191a1ae6b980',
        name: 'Normalizar Lead',
        type: 'n8n-nodes-base.code',
        version: 2,
        position: [500, 300],
    })
    NormalizarLead = {
        language: 'javaScript',
        jsCode: `// Normalizar datos del lead recibido desde GetResponse Landing Page
const body = $input.first().json;

// GetResponse puede enviar diferentes formatos según configuracion
const lead = {
  timestamp: body.timestamp || body.submitted_at || new Date().toISOString(),
  nombre: body.name || body.nombre || body.firstName || body.first_name || body.Nombre || '',
  apellido: body.lastName || body.last_name || body.apellido || body.surname || '',
  email: body.email || body.Email || body.correo || body.Correo || '',
  telefono: body.phone || body.telefono || body.phoneNumber || body.Telefono || '',
  campaignId: body.campaignId || body.campaign_id || body.campana || '',
  campaignName: body.campaignName || body.campaign_name || '',
  origen: body.origin || body.source || 'landing_page',
  landingPage: body.landingPage || body.landing_page || body.pageUrl || '',
  mensaje: body.message || body.mensaje || body.comment || body.comments || '',
  tags: body.tags || body.tag || [],
  customFields: body.customFields || body.custom_fields || body.customField || {},
  raw: JSON.stringify(body)
};

return [{ json: lead }];`,
    };

    @node({
        id: '856945ad-5b6a-4fe5-b034-adbf608f6196',
        name: 'Guardar Lead en Google Sheets',
        type: 'n8n-nodes-base.googleSheets',
        version: 4.7,
        position: [750, 300],
    })
    GuardarLeadEnGoogleSheets = {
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
                            columnName: 'apellido',
                            columnType: 'string',
                            id: 'apellido',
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
                            columnName: 'campaignName',
                            columnType: 'string',
                            id: 'campaignName',
                        },
                        {
                            columnName: 'origen',
                            columnType: 'string',
                            id: 'origen',
                        },
                        {
                            columnName: 'landingPage',
                            columnType: 'string',
                            id: 'landingPage',
                        },
                        {
                            columnName: 'mensaje',
                            columnType: 'string',
                            id: 'mensaje',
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
                apellido: {
                    value: '={{ $json.apellido }}',
                },
                email: {
                    value: '={{ $json.email }}',
                },
                telefono: {
                    value: '={{ $json.telefono }}',
                },
                campaignName: {
                    value: '={{ $json.campaignName }}',
                },
                origen: {
                    value: '={{ $json.origen }}',
                },
                landingPage: {
                    value: '={{ $json.landingPage }}',
                },
                mensaje: {
                    value: '={{ $json.mensaje }}',
                },
            },
        },
        options: {
            cellFormat: 'USER_ENTERED',
            handlingExtraData: 'insertInNewColumn',
        },
    };

    @node({
        id: '274fbcca-9b76-489c-b220-28b423b8d2e4',
        name: 'Crear Contacto en GetResponse',
        type: 'n8n-nodes-base.getResponse',
        version: 1,
        position: [1000, 300],
    })
    CrearContactoEnGetresponse = {
        authentication: 'apiKey',
        resource: 'contact',
        operation: 'create',
        email: '={{ $json.email }}',
        campaignId: '={{ $json.campaignId }}',
        additionalFields: {
            name: '={{ $json.nombre + " " + $json.apellido }}',
            dayOfCycle: '0',
            tags: [],
        },
    };

    @node({
        id: '54ada04a-f494-4453-a944-662da01f196b',
        webhookId: 'd3be265f-15e2-4bbc-b1d1-1903237f3a65',
        name: 'Notificar Lead WhatsApp',
        type: 'n8n-nodes-base.whatsApp',
        version: 1.1,
        position: [1250, 300],
    })
    NotificarLeadWhatsapp = {
        resource: 'message',
        operation: 'send',
        phoneNumberId: '',
        recipientPhoneNumber: '={{ $json.telefono }}',
        messageType: 'text',
        textBody:
            '={{ "¡Hola " + $json.nombre + "! 🙌\\n\\nHemos recibido tu solicitud correctamente.\\n\\nUno de nuestros asesores se pondrá en contacto contigo pronto.\\n\\nGracias por tu interés. 🚀" }}',
    };

    @node({
        id: 'aa2286cc-48a2-49bc-b156-fa9ed3295827',
        name: 'Respuesta Webhook',
        type: 'n8n-nodes-base.code',
        version: 2,
        position: [1500, 300],
    })
    RespuestaWebhook = {
        language: 'javaScript',
        jsCode: `return [{
  json: {
    success: true,
    message: 'Lead recibido correctamente',
    timestamp: new Date().toISOString()
  }
}];`,
    };

    // =====================================================================
    // ROUTAGE ET CONNEXIONS
    // =====================================================================

    @links()
    defineRouting() {
        this.WebhookGetresponse.out(0).to(this.NormalizarLead.in(0));
        this.NormalizarLead.out(0).to(this.GuardarLeadEnGoogleSheets.in(0));
        this.GuardarLeadEnGoogleSheets.out(0).to(this.CrearContactoEnGetresponse.in(0));
        this.CrearContactoEnGetresponse.out(0).to(this.NotificarLeadWhatsapp.in(0));
        this.NotificarLeadWhatsapp.out(0).to(this.RespuestaWebhook.in(0));
    }
}
