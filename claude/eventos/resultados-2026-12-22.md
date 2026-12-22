# Resultados parciales 22/12/2026
## Tests
- T1 Convertir: FALLA x2 (1: login, página en blanco >30 s; 2: modal Detalle no abrió al "+" en 15 s). Sin comprobantes.
- T2 Pendientes: OK hasta Cobranza. Pedido 311, Remito 126 R-0001-00000089, Factura 371 A-0010-00000097, Cobranza 118.
- T3 Compras: FALLA x2 por defecto conocido (Consultar Factura pierde percepciones); llegó a Pago las 2 veces (Pagos 47 y 48).
## Eventos
- 20252 NO SE PUDO: módulo no figura en menú/searchlight; ruta /30/30060 responde 403 Forbidden (falta permiso).
- 19834 NO SE PUDO: DataTable 800060 no figura en Analytics > DataTables (79) ni Reporting (52); el código cliente sí la incluye.
- 20086 NO SE PUDO (a confirmar): no hay reporte Libro Ley en Reporting ni searchlight.
- 20411 VERIFICADO OK: rango "Forma de Pago" (LIKE_FORMAPAGOSINGLE) en DT 120045 y en Automatización para 120045/120050/121060/121065; filtra (53: 6 filas todas CoOperacion 53; 1 y 55: 0 filas). Rangos en Automatización dependen del agrupador (100010, 124021). No se guardó ninguna tarea.
- 20418 VERIFICADO OK (Cobranzas > Valor (87) RETENCION I.V.A. > solapa Datos Adicionales): No. Certificado de Retención obligatorio; Aceptar deshabilitado hasta completarlo y otra vez al borrarlo. No se grabó.
- 20522 VERIFICADO OK: Requerimiento 26 (1003 x10 a 217.956,57): POST Credito, "Importe Moneda Local", Explorer Total ARS, Consultar y Editar = 2.179.565,70 (neto; con IVA serían 2.637.274,50).
- 20301b compras OK: COMP-102 lleva GUID_temp en Consultar y Editar (Req 26). Falta ventas.
- Observación: al cargar artículo, 2 respuestas 500 silenciosas (DT 30099 "Query no autorizado", GR-402 "Record not found in database!").
- 20301 VERIFICADO OK: (a) condición de prueba 990 en Cobranzas y Pagos, usada en Pedido 312 y OC 54: eliminar bloqueado con "contiene registros relacionados: Ventas - Pedidos / Compras - Ordenes". (b) COMP-102 con GUID_temp al editar Pedido 312, OC 54 y Req 26.
- 20430 PARCIAL: FC compra 43 A-0003-00057619 prov. 1, neto 865.965,10: imputación contable = 865.965,10 (sin centavo) y concepto = "Concepto de Compras Genérico" en Facturas y Comprobantes (antes salía el de Ventas). El prov. 1 hoy imputa 100% a una sola cuenta: no se puede ver el redondeo entre varias imputaciones sin cambiar parametrización.
- 20138 VERIFICADO OK: OP 36 + expediente 104 (2-0002/26) creados; MRP > Ordenes > "Asignar a Expediente" (DMS-1 Origen PCOP) OK; la grilla muestra No.=104 y el expediente lista MRP > Órdenes de Producción (1).
- 20513 VERIFICADO OK en MRP > Partes > Aplicaciones (Insumos, Mano de Obra, Líneas, Tareas): 11 combos con caja "Buscar"; "cor" deja solo "Corte". No probado en Perfiles > Componentes.
- 20412 (a) NO SE PUDO: Asiento Automático no ofrece grupo Industrial/Producción; el código lo oculta sin FU 50091. (b) en curso.
- 20412 PARCIAL: (b) OP 37 LOEN-001 x3 con ruta; Parte 13 con Real 3,09 vs Std 3,00 en 16 insumos; Editar Desvíos vacío al abrir (0,090 a imputar), el Parte grabó sin exigir imputación manual, pero el Perfil tiene CoDesvioScrap=0 y en Consultar no se ven desvíos: no se pudo confirmar la imputación automática ni el CoDesvio del Perfil. (a) sin acceso (FU 50091).
- 20132 PARCIAL: Acción con solapa Integración (artículo, Cálculo 1/2) graba; wizard Integración con Ventas abre y consulta (TMP-45/46). Acción 990 + Evento 77 (cuenta 41 = cliente 59), estados Pendiente/Autorizado/Cumplido: el paso 2 siempre vacío, incluso con todos los eventos desde 2020. No se generó pedido.
- 20354 PARCIAL: autocomplete/search responde bien al supervisor; sin credenciales 401. Falta usuario con rangos restringidos.
- 19963 PARCIAL: el servidor devuelve appliedRanges y aplica rangos por defecto (CRM Eventos acción 3000-3000 sin enviarlos). Falta usuario con rango de seguridad y vista custom.
- 20416 PARCIAL: suma de los dos anteriores.
- 20099 / 20402 NO SE PUDO: FU 50088 inactiva; Explorer usa jqxGrid. Con FU inactiva el DT 120045 se ve bien (AG Grid).
- 20086 NO SE PUDO: confirmado, sin reporte Libro Ley en Reporting (52), DataTables (79), searchlight ni barra de RRHH > Liquidaciones.
RESUMEN: 6 OK, 0 FALLA, 6 PARCIAL, 5 NO SE PUDO.
- Informe enviado por Gmail a cramos@ (id 1a29c25364085d15), 02:1x.
