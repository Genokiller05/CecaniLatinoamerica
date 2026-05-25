import { workflow, node, links } from '@n8n-as-code/transformer';

// <workflow-map>
// Workflow : CECANI - Consultar Cliente en Sheets
// Nodes   : 3  |  Connections: 2
//
// NODE INDEX
// ──────────────────────────────────────────────────────────────────
// Property name                    Node type (short)         Flags
// WebhookConsulta                    webhook
// BuscarEnGoogleSheets               googleSheets
// FiltrarPorTelefono                 code
//
// ROUTING MAP
// ──────────────────────────────────────────────────────────────────
// WebhookConsulta
//    → BuscarEnGoogleSheets
//      → FiltrarPorTelefono
// </workflow-map>

// =====================================================================
// METADATA DU WORKFLOW
// =====================================================================

@workflow({
    id: '6g8A80E52g5oHHPS',
    name: 'CECANI - Consultar Cliente en Sheets',
    active: false,
    isArchived: false,
    settings: { executionOrder: 'v1' },
})
export class CecaniConsultarClienteEnSheetsWorkflow {
    // =====================================================================
    // CONFIGURATION DES NOEUDS
    // =====================================================================

    @node({
        id: 'ea08cce0-bd2d-412e-ad39-3def629ed3bf',
        webhookId: '0fe81beb-9ab5-4afd-9111-498e35053ec5',
        name: 'Webhook Consulta',
        type: 'n8n-nodes-base.webhook',
        version: 2.1,
        position: [250, 300],
    })
    WebhookConsulta = {
        httpMethod: 'GET',
        path: 'cecani-consulta-cliente',
        authentication: 'none',
        responseMode: 'onReceived',
        responseCode: 200,
        options: {},
    };

    @node({
        id: '80911f32-2f86-49d0-bc6e-a30ab9ecb415',
        name: 'Buscar en Google Sheets',
        type: 'n8n-nodes-base.googleSheets',
        version: 4.7,
        position: [500, 300],
    })
    BuscarEnGoogleSheets = {
        resource: 'sheet',
        operation: 'read',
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
            value: null,
        },
        range: 'A:F',
        options: {},
    };

    @node({
        id: '53a0f51e-5e88-46c1-83df-123758defeca',
        name: 'Filtrar por Telefono',
        type: 'n8n-nodes-base.code',
        version: 2,
        position: [750, 300],
    })
    FiltrarPorTelefono = {
        language: 'javaScript',
        jsCode: `// Filtrar resultados por número de teléfono
const telefono = $input.first().json.query?.telefono || $input.first().json.query?.phone || '';

if (!telefono) {
  return [{ json: { encontrado: false, error: 'No se proporcionó número de teléfono' } }];
}

const rows = $input.all();
// Asumiendo que la primera fila son encabezados
const data = rows.slice(1);
const cliente = data.find(row => {
  const rowJson = row.json;
  const values = Object.values(rowJson);
  return values.some(val => String(val).includes(telefono));
});

if (cliente) {
  return [{ json: { encontrado: true, datos: cliente.json } }];
}

return [{ json: { encontrado: false, mensaje: 'Cliente no encontrado' } }];`,
    };

    // =====================================================================
    // ROUTAGE ET CONNEXIONS
    // =====================================================================

    @links()
    defineRouting() {
        this.WebhookConsulta.out(0).to(this.BuscarEnGoogleSheets.in(0));
        this.BuscarEnGoogleSheets.out(0).to(this.FiltrarPorTelefono.in(0));
    }
}
