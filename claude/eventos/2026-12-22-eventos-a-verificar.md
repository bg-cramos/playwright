# Eventos informados como corregidos, a verificar (corrida 22/12/2026 01:00)

Texto pegado por el usuario el 21/12/2026. Las capturas del original no se copiaron: si un evento depende de una imagen, decirlo en el informe.

| Evento | Descripción |
|---|---|
| 19834 | Migrar Reportes y Data Tables de Estadísticas Contables |
| 19963 | Validar las vistas custom que tengan los rangos de seguridad y los parámetros |
| 20086 | Migración de reporte de LIBRO LEY al Online |
| 20099 | Integración completa de AGGrid básica en Explorer |
| 20132 | Integración CRM - Ventas |
| 20138 | DMS. Explorer de OP. Agregar NoInternoCE para asignar a expedientes |
| 20252 | CONCILIACIÓN BANCARIA (Resúmenes de Cuentas de Caja y Bancos / Conciliación Bancaria). Ver detalle abajo |
| 20301 | (a) Agregar validación en el eliminar en ABM condiciones de cobranzas y pagos. (b) Colocar el GUID en la consulta de los detalles cuando se edita un comprobante, tanto ventas como compras |
| 20354 | Soporte de Seguridad en api/autocomplete/search |
| 20402 | Cuando se habilita la FU 50088, los DataTable no se pueden visualizar |
| 20411 | Extensión de rangos en Automatizaciones para DT de Valores: añadir campo Forma de pago. Rangos en DT |
| 20412 | (a) El asiento de Producción trae asientos desbalanceados, se entiende que por falta de parametrización. Corregir el agrupador por comprobante (Classic no tiene esta opción). (b) Parte de Producción: que el desvío se impute de manera automática respetando el CoDesvio del Perfil |
| 20416 | Rama que reúne la seguridad de 20354 (AUTOCOMPLETE) y 19963 (VALIDACIÓN DE SEGURIDAD DE RANGOS EN EXPLORER, DATATABLE Y PIVOT) |
| 20418 | Antes, al aplicar Retenciones de IVA, existía la obligatoriedad en la segunda solapa para ingresar valor; en la versión 08 no está |
| 20430 | Factura de compra: diferencia en imputaciones. Ver detalle abajo |
| 20513 | Agregar el buscar en el combo de la grilla de componentes |
| 20522 | El monto TOTAL ARS de los Requerimientos se graba CON IVA y antes se grababa SIN IVA. VENG necesita que sea SIN IVA. Aplica a la vista del Explorer y al Total del formulario |

## 20252 - Conciliación bancaria
1. Ajustar tabulaciones a lo largo del proceso para facilitar la operación.
2. Desplegable para mapear columnas: si se abría uno sin querer, asignaba una columna aunque no correspondiera.
3. Luego de conciliar, los movimientos del sistema quedan Conciliado = SI, pero los registros del resumen siguen en Conciliado = NO. No permite saber en una segunda conciliación qué cosas del resumen ya se conciliaron.
4. Poder hacer match con el resumen importado solo por fecha e importe (omitir NoOperación, porque hay resúmenes que no lo traen o no coincide).
5. Seleccionador masivo en ambas grillas, sin que se trabe al usarlo.

## 20430 - Diferencia en factura de compra
Cargar una factura de compra con el proveedor 1, con imputaciones contables ya parametrizadas. Generaba una diferencia que había que corregir para tener el asiento de compras balanceado.
- Comprobantes (PR_COMPROBANTES), Totales: 865965.10 es correcto (monto digitado). La suma de las imputaciones daba .11 en vez de .10.
- Diferencia entre las imputaciones por concepto de la factura y del comprobante: la factura toma el Concepto de VENTA genérico, y al pasar a pr_comprobantes graba con el Concepto de COMPRAS genérico.
