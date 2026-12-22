# COD04 - Componentes en cotización de venta (manual)

Entradas obligatorias: URL, Usuario, Contraseña y Empresa.

Datos comunes: cliente 1 (Prospecto), artículos 1PI-MAD-7 y 1PI-MDF-01, ruta 3 (XS Minorista), empresa MADERAS. Agregar línea = artículo > Cálculo de Cantidad (ancho, alto) > cantidad 1 > Aceptar > botón Componentes > Asistente de Insumos > elegir un insumo en cada uno de los 15 slots > Aceptar > Aceptar.

## 4.1 - Cotización completa (alta)
Cotización nueva con los dos artículos, asistente completo en ambos, grabar, reabrir.
Esperado: 15 insumos por línea y mismos precios al reabrir. Resultado conocido: OK.

## 4.2 - Operaciones en el detalle
Sobre una cotización como la del caso 4.1: duplicar línea, cambiar ancho/alto de la copia, eliminar una línea, agregar otra después de eliminar, cambiar cantidad a 2, grabar, reabrir, volver a modificar medidas en edición.
Esperado: la copia es independiente, solo recalcula la línea tocada, no se pierden insumos. Marco = 2 x alto + ancho (ML), Hoja = ancho x alto (m2). Resultado conocido: OK con perfil sano.

## 4.3 - Doble clic rápido en Componentes
Con varias líneas cargadas: Componentes en la línea A y, en unos 150 ms, seleccionar la línea B y Componentes de nuevo.
Esperado: no se mezclan líneas. Resultado conocido: FALLA. El modal tiene el encabezado de A y los insumos de B (TMP-8 dos veces); al completar y grabar quedan insumos duplicados y precio inflado (evidencia: cotización 865).

## 4.4 - Perfil abierto en otra pestaña ("row number is 0")
Con una cotización en curso, en otra pestaña abrir Perfiles > editar 1PI-mad-7 > Rutas > ruta 3 > Componentes; volver y grabar la cotización. Variantes: cotización nueva sin grabar; en edición con el modal Componentes abierto; en edición con el Asistente abierto. No grabar el perfil.
Esperado: graba sin error. Resultado conocido: no se reprodujo "row number is 0" en las 3 variantes.

## 4.5 - Perfiles: Editar Ruta borra componentes
Perfiles > 1PI-mad-7 > Rutas > elegir ruta con componentes > contar Componentes > Editar Ruta > Aceptar sin cambios > contar de nuevo.
Esperado: mismos componentes. Resultado conocido: FALLA, quedan en 0 (TMP-65 Accion:2).
Por defecto NO grabar el perfil: salir descartando. Grabarlo persiste el borrado, así que pedir confirmación antes, respaldar la ruta y destildar LIGNUM S.A. en "Consolidación de Maestros" (viene tildada).
Parte B (solo si hay un perfil con la ruta vacía): cotización nueva abre el asistente roto ({{get_proceso_actual()}}) y graba con precio 0; en una existente, cambiar medidas o cantidad da SqlException 515 (Horas NULL, COMP-115) sin mensaje en pantalla (evidencia: 866, 867, 868).

## 4.6 - Duplicar cotización y estrés del asistente
Explorer > Duplicar sobre una cotización con componentes; verificar insumos y mano de obra de la copia; cambiar cantidad y medidas; grabar y reabrir. En una línea nueva de 1PI-MDF-01: marcar 2 insumos en un mismo slot, volver atrás y cambiar, cerrar el asistente a mitad de camino y tratar de aceptar y grabar, después completarlo.
Esperado: la copia trae todo y toma los cambios; bloquea 2do insumo ("Ya existe un Insumo seleccionado") y slots faltantes. Resultado conocido: asistente OK con perfil sano; detalles menores: la grilla de Componentes no se refresca al cerrar a mitad, y el mensaje de faltantes dijo "(3)" para la línea 2.
