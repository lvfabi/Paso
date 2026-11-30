# Comprobaciones de accesibilidad

Se usó WCAG 2.2 AA como referencia de diseño. La evaluación se hizo con Node 24, jsdom 31.0.1 y Python 3.12. No cubre conformidad completa.

| Comprobación | Método | Resultado | Problema encontrado y corrección | Pendiente |
|---|---|---|---|---|
| Contraste normal y alto | Script de luminancia sobre pares usados | 44 de 44 cumplen sus umbrales | Sin fallos en estos pares | Evaluación visual de estados y colores forzados |
| Apertura directa | DOM simulado con URL file:// y orden real de scripts | Recorrió tres niveles y refuerzo sin llamar a fetch | Chrome administrado bloqueó el protocolo file:// y la vista previa HTTP agotó su plazo | No comprobado en navegador real |
| Recorrido completo | Pruebas del motor y DOM simulado | Se completaron los tres niveles y el refuerzo. Se verificaron error, corrección, vuelta al formulario y confirmación | Sin fallos en la ejecución final | No comprobado con interacción real en navegador |
| Vista 360 × 640 y ancho de 320 px | Revisión del CSS flexible | Se implementó una columna en móvil, una segunda columna para las etapas en escritorio y ajuste de controles | La vista previa quedó indisponible | No comprobado el reflujo visual |
| Ampliación al 200 % | Revisión de la escala y prueba de persistencia del ajuste | Escala de 125 % inicial a 250 % raíz. Se comprobó un aumento y su persistencia al reiniciar | Sin fallo en la prueba de ajuste | No comprobado visualmente al 200 % |
| Teclado | Inspección de elementos nativos y activación en DOM simulado | Se usaron controles nativos y enlace para saltar al contenido | Vista previa indisponible | No comprobado un recorrido completo con Tab y Enter en navegador |
| Foco y errores | Verificación del elemento activo en DOM simulado | Foco en título al navegar, primer campo inválido al enviar y botón de pista al actualizar una ayuda | El borde de guía podía sustituir el foco. Se agregó estilo explícito para el estado combinado | No comprobado en navegador ni con lector de pantalla |
| Buscar en el catálogo y retomar | DOM simulado | Filtra con o sin tildes y conserva el paso y el dato ingresado al navegar | Sin fallo en la prueba | No comprobado en navegador real |
| Reinicio | DOM simulado con confirmación aceptada | Volvió a Inicio y conservó el tamaño de texto | Sin fallo en la prueba | No comprobado el diálogo nativo |
| Modo equipo | DOM simulado con cambios de hash | El resumen mostró datos de demostración y se restauró la pantalla normal | replaceState falló en contexto file:// simulado. Se sustituyó por un cambio de fragmento | No comprobado en navegador real |
| Descarga | Intercepción del Blob y del nombre de descarga en DOM simulado | Rótulo y nombre correctos | Sin fallo en la prueba | No comprobado el guardado físico en navegador |
| Resumen | DOM simulado, inspección del texto copiable | Indicó el resultado del Nivel 3 y el origen del refuerzo | Sin fallo en la prueba | No comprobado el portapapeles ni la impresión en navegador |
| Respaldo de IA | TestClient y solicitud simulada en frontend | Respaldo por falta de configuración, propuesta inválida, timeout y red interrumpida | Sin fallo en estas pruebas | Proveedor real sin credenciales configuradas |

La banda de simulación está en el flujo normal. La página usa `es-CL`, etiquetas asociadas, mensajes de campo vinculados, controles nativos y tamaño base de 1 rem con raíz de 125 %. El proyecto no incorpora animaciones automáticas. Las comprobaciones programáticas no cubren la experiencia de las personas usuarias ni las tecnologías de asistencia.
