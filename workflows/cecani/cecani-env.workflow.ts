import { workflow, node, links } from '@n8n-as-code/transformer';

// <workflow-map>
// Workflow : CECANI - Verificar Entorno
// Nodes   : 2  |  Connections: 1
//
// NODE INDEX
// ──────────────────────────────────────────────────────────────────
// Property name                    Node type (short)         Flags
// ManualTrigger                      manualTrigger
// DiagnosticoEntorno                 code
//
// ROUTING MAP
// ──────────────────────────────────────────────────────────────────
// ManualTrigger
//    → DiagnosticoEntorno
// </workflow-map>

// =====================================================================
// METADATA DU WORKFLOW
// =====================================================================

@workflow({
    id: 'v7wVksu9J9G65q8j',
    name: 'CECANI - Verificar Entorno',
    active: false,
    isArchived: false,
    settings: { executionOrder: 'v1' },
})
export class CecaniVerificarEntornoWorkflow {
    // =====================================================================
    // CONFIGURATION DES NOEUDS
    // =====================================================================

    @node({
        id: 'b1351bf1-7679-4728-887d-0a584fb1d2d1',
        name: 'Manual Trigger',
        type: 'n8n-nodes-base.manualTrigger',
        version: 1,
        position: [250, 300],
    })
    ManualTrigger = {};

    @node({
        id: 'c0f7d349-66a8-48f1-9898-c63f96f04194',
        name: 'Diagnostico Entorno',
        type: 'n8n-nodes-base.code',
        version: 2,
        position: [500, 300],
    })
    DiagnosticoEntorno = {
        language: 'javaScript',
        jsCode: `const env = {
  proyecto: 'CECANI',
  version: '1.0.0',
  entorno: '{{ $env.ENVIRONMENT || "development" }}',
  n8nVersion: '{{ $env.N8N_VERSION || "desconocida" }}',
  timestamp: new Date().toISOString(),
  estado: 'operativo',
  workflows: [
    '    cecani-chatbot-receptor',
    'cecani-formulario-webhook',
    'cecani-consulta-cliente',
    'cecani-captura-leads-getresponse',
    'cecani-gestion-clientes-cursos'
  ],
  requerimientos: {
    whatsappBusinessApi: 'Configurar credenciales en n8n',
    googleSheets: 'Configurar credenciales OAuth2 o Service Account',
    googleForms: 'Crear Google Apps Script para enviar datos al webhook',
    webhookPublico: 'Usar: npx --yes @n8n-as-code/n8n-manager instances tunnel url n8n-manager-cecani-48c698e0'
  }
};

return [{ json: env }];`,
    };

    // =====================================================================
    // ROUTAGE ET CONNEXIONS
    // =====================================================================

    @links()
    defineRouting() {
        this.ManualTrigger.out(0).to(this.DiagnosticoEntorno.in(0));
    }
}
