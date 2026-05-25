import { workflow, node, links } from '@n8n-as-code/transformer';

// <workflow-map>
// Workflow : CECANI - Gestión Clientes Cursos (Google Sheets)
// Nodes   : 7  |  Connections: 7
//
// NODE INDEX
// ──────────────────────────────────────────────────────────────────
// Property name                    Node type (short)         Flags
// WebhookGestionClientes             webhook
// DeterminarOperacion                switch
// ValidarDatosCliente                code
// RegistrarClienteEnSheets           googleSheets
// BuscarClienteEnSheets              googleSheets
// FiltrarResultados                  code
// ResponderConsulta                  code
//
// ROUTING MAP
// ──────────────────────────────────────────────────────────────────
// WebhookGestionClientes
//    → DeterminarOperacion
//      → ValidarDatosCliente
//        → RegistrarClienteEnSheets
//          → ResponderConsulta
//     .out(1) → BuscarClienteEnSheets
//        → FiltrarResultados
//          → ResponderConsulta (↩ loop)
// </workflow-map>

// =====================================================================
// METADATA DU WORKFLOW
// =====================================================================

@workflow({
    id: 'PqbRZ5pP7ya4WW1l',
    name: 'CECANI - Gestión Clientes Cursos (Google Sheets)',
    active: false,
    isArchived: false,
    settings: { executionOrder: 'v1' },
})
export class CecaniGestionClientesCursosGoogleSheetsWorkflow {
    // =====================================================================
    // CONFIGURATION DES NOEUDS
    // =====================================================================

    @node({
        id: 'cd442d3f-3252-4b03-bba2-a070b33a94e3',
        webhookId: 'fe35aef4-f910-4962-b02d-ce274d3baf72',
        name: 'Webhook Gestión Clientes',
        type: 'n8n-nodes-base.webhook',
        version: 2.1,
        position: [250, 300],
    })
    WebhookGestionClientes = {
        httpMethod: 'POST',
        path: 'cecani-clientes-cursos',
        authentication: 'none',
        responseMode: 'onReceived',
        responseCode: 200,
        options: {},
    };

    @node({
        id: '01a20609-244e-403c-9911-ebb86a7d56eb',
        name: 'Determinar Operacion',
        type: 'n8n-nodes-base.switch',
        version: 3.4,
        position: [500, 300],
    })
    DeterminarOperacion = {
        mode: 'expression',
        numberOutputs: 2,
        output: '={{ $json.operation === "register" ? 0 : 1 }}',
    };

    @node({
        id: 'dc2cb6b4-1640-4579-9a99-76062a6a17f2',
        name: 'Validar Datos Cliente',
        type: 'n8n-nodes-base.code',
        version: 2,
        position: [750, 200],
    })
    ValidarDatosCliente = {
        language: 'javaScript',
        jsCode: `// Validar datos del cliente de curso antes de registrar
const body = $input.first().json;

const requiredFields = ['nombre', 'email'];
const missing = requiredFields.filter(f => !body[f]);

if (missing.length > 0) {
  throw new Error('Campos requeridos faltantes: ' + missing.join(', '));
}

const cliente = {
  timestamp: body.timestamp || new Date().toISOString(),
  nombre: body.nombre || '',
  apellido: body.apellido || '',
  email: body.email || '',
  telefono: body.telefono || body.phone || '',
  curso: body.curso || body.cursoId || '',
  tipoCurso: body.tipoCurso || body.tipo || '',
  fechaInicio: body.fechaInicio || body.startDate || '',
  fechaFin: body.fechaFin || body.endDate || '',
  montoPagado: body.montoPagado || body.pagado || body.monto || '0',
  estado: body.estado || body.status || 'activo',
  notas: body.notas || body.notes || '',
  origen: body.origen || 'formulario'
};

return [{ json: cliente }];`,
    };

    @node({
        id: '1dcb4a00-eae6-49f3-ac2a-054fea96bf3b',
        name: 'Registrar Cliente en Sheets',
        type: 'n8n-nodes-base.googleSheets',
        version: 4.7,
        position: [1000, 200],
    })
    RegistrarClienteEnSheets = {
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
                            columnName: 'curso',
                            columnType: 'string',
                            id: 'curso',
                        },
                        {
                            columnName: 'tipoCurso',
                            columnType: 'string',
                            id: 'tipoCurso',
                        },
                        {
                            columnName: 'fechaInicio',
                            columnType: 'string',
                            id: 'fechaInicio',
                        },
                        {
                            columnName: 'fechaFin',
                            columnType: 'string',
                            id: 'fechaFin',
                        },
                        {
                            columnName: 'montoPagado',
                            columnType: 'string',
                            id: 'montoPagado',
                        },
                        {
                            columnName: 'estado',
                            columnType: 'string',
                            id: 'estado',
                        },
                        {
                            columnName: 'notas',
                            columnType: 'string',
                            id: 'notas',
                        },
                        {
                            columnName: 'origen',
                            columnType: 'string',
                            id: 'origen',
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
                curso: {
                    value: '={{ $json.curso }}',
                },
                tipoCurso: {
                    value: '={{ $json.tipoCurso }}',
                },
                fechaInicio: {
                    value: '={{ $json.fechaInicio }}',
                },
                fechaFin: {
                    value: '={{ $json.fechaFin }}',
                },
                montoPagado: {
                    value: '={{ $json.montoPagado }}',
                },
                estado: {
                    value: '={{ $json.estado }}',
                },
                notas: {
                    value: '={{ $json.notas }}',
                },
                origen: {
                    value: '={{ $json.origen }}',
                },
            },
        },
        options: {
            cellFormat: 'USER_ENTERED',
            handlingExtraData: 'insertInNewColumn',
        },
    };

    @node({
        id: 'bb370367-9261-4f01-8a76-f7f5498a96b6',
        name: 'Buscar Cliente en Sheets',
        type: 'n8n-nodes-base.googleSheets',
        version: 4.7,
        position: [750, 450],
    })
    BuscarClienteEnSheets = {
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
        range: 'A:M',
        options: {},
    };

    @node({
        id: '92729da6-f7bc-4eca-a6d1-6d6ab1e6c4ab',
        name: 'Filtrar Resultados',
        type: 'n8n-nodes-base.code',
        version: 2,
        position: [1000, 450],
    })
    FiltrarResultados = {
        language: 'javaScript',
        jsCode: `// Filtrar clientes por criterio de busqueda
const query = $input.first().json;

const criterio = query.criterio || query.searchBy || 'email';
const valor = query.valor || query.value || query.email || query.telefono || query.nombre || '';

if (!valor) {
  return [{ json: { encontrado: false, error: 'No se proporcionó criterio de búsqueda' } }];
}

const rows = $input.all();
const data = rows.slice(1); // Saltar header row

const resultados = data.filter(row => {
  const rowJson = row.json;
  const fieldValue = String(rowJson[criterio] || '').toLowerCase();
  return fieldValue.includes(String(valor).toLowerCase());
});

if (resultados.length > 0) {
  return [{
    json: {
      encontrado: true,
      total: resultados.length,
      clientes: resultados.map(r => r.json)
    }
  }];
}

return [{
  json: {
    encontrado: false,
    mensaje: 'No se encontraron clientes con ese criterio'
  }
}];`,
    };

    @node({
        id: '35275af5-969c-4a97-8428-8bf091e4b44b',
        name: 'Responder Consulta',
        type: 'n8n-nodes-base.code',
        version: 2,
        position: [1250, 300],
    })
    ResponderConsulta = {
        language: 'javaScript',
        jsCode: `// Responder con el resultado de la operacion
const data = $input.first().json;

return [{
  json: {
    success: true,
    operation: data.operation || 'completed',
    data: data,
    timestamp: new Date().toISOString()
  }
}];`,
    };

    // =====================================================================
    // ROUTAGE ET CONNEXIONS
    // =====================================================================

    @links()
    defineRouting() {
        this.WebhookGestionClientes.out(0).to(this.DeterminarOperacion.in(0));
        this.DeterminarOperacion.out(0).to(this.ValidarDatosCliente.in(0));
        this.DeterminarOperacion.out(1).to(this.BuscarClienteEnSheets.in(0));
        this.ValidarDatosCliente.out(0).to(this.RegistrarClienteEnSheets.in(0));
        this.RegistrarClienteEnSheets.out(0).to(this.ResponderConsulta.in(0));
        this.BuscarClienteEnSheets.out(0).to(this.FiltrarResultados.in(0));
        this.FiltrarResultados.out(0).to(this.ResponderConsulta.in(0));
    }
}
