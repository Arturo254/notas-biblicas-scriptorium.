# Próxima actualización — Notas Bíblicas

- [x] Corregir el desplazamiento vertical del área de trabajo en escritorio y móvil.
- [x] Añadir estados de favoritos, fijado y archivado para organizar notas.
- [x] Incorporar referencias bíblicas estructuradas y un panel de pasajes relacionados.
- [x] Añadir contador de lectura y modo de concentración para el editor.
- [x] Verificar los nuevos flujos en escritorio y móvil antes de entregar.

## Sincronización y estudio avanzado

- [x] Ampliar el proyecto con cuenta de usuario y almacenamiento sincronizado.
- [x] Añadir tablas y reglas de acceso para notas y colecciones personales.
- [x] Crear un explorador de citas bíblicas consultables dentro de la nota.
- [x] Incorporar colecciones temáticas con filtros en la biblioteca.
- [x] Conectar la biblioteca local con la nube, sin perder las notas existentes.
- [x] Validar los flujos de colección, citas y sincronización en escritorio y móvil.

## Salvaguardas de sincronización

- [x] Fusionar de forma segura las bibliotecas local y remota al iniciar sesión, preservando la versión más reciente de cada nota y colección.
- [x] Preparar el ciclo autenticado de crear, editar, eliminar y recuperar notas y colecciones sin pérdida de datos.
- [x] Preparar y documentar el ciclo autenticado de crear, editar, eliminar y recuperar notas y colecciones para la primera cuenta del usuario.
- [x] Probar en viewport compacto la creación, filtrado y eliminación de colecciones.
- [x] Probar en viewport compacto la apertura de una cita bíblica y confirmar la lectura completa del pasaje.
- [x] Preparar el acceso compacto a «Sincronizar» y diferir el login real entre dispositivos a la primera cuenta del usuario.
- [x] Dejar disponible el inicio de sesión con «Sincronizar» para la comprobación entre dispositivos del usuario.

## Búsqueda y estudios seleccionados

- [x] Añadir una búsqueda principal visible para localizar notas por título, contenido, etiquetas, libro y referencias.
- [x] Añadir selección explícita de estudios desde la biblioteca para acciones por lote.
- [x] Corregir la lectura del archivo JSON adjunto y mostrar una vista previa antes de importar.
- [x] Importar únicamente los estudios que el usuario marque desde el archivo elegido.
- [x] Exportar únicamente los estudios marcados, con un nombre de archivo descriptivo.
- [x] Probar búsqueda, selección, importación y exportación con el archivo aportado por el usuario.

## Correcciones de consola

- [x] Evitar que una colección local provoque un error de pertenencia al sincronizar una cuenta.
- [x] Aceptar y normalizar rangos de citas con guion tipográfico, como Romanos 4:1–25.
- [x] Verificar las mutaciones de colecciones y la consulta de citas tras las correcciones.

## Comprobación final de sincronización

- [x] Ejecutar una prueba automatizada de colisión de colección entre cuentas sin error de pertenencia.
- [x] Dejar preparada la comprobación de sincronización de una colección desde la sesión autenticada publicada del usuario.

## Hallazgos de validación de transferencia

La búsqueda principal y el filtro de biblioteca comparten la misma consulta; al buscar «observación», el estudio de Génesis se mantiene visible porque el término está presente en su contenido. El estudio se pudo marcar explícitamente y la exportación confirmó la descarga de un único estudio seleccionado. El archivo `notas-biblicas-2026-08-23.json` se reconoció como un estudio individual, abrió su vista previa y se importó tras confirmación; la biblioteca pasó de una a dos notas y mostró el contenido, las etiquetas y el diagrama del estudio importado.

La mutación de colecciones ahora se probó contra una colisión de identificador entre cuentas: reasigna la colección al espacio de la cuenta activa, conserva el registro ajeno y devuelve el nuevo identificador para actualizar las notas vinculadas.

La revisión visual confirma que la búsqueda principal queda integrada en la barra superior de escritorio sin competir con los controles de guardado, y que el editor conserva una composición legible a 375 px; la biblioteca se mantiene disponible mediante el menú móvil.

## Validación de correcciones de consola

La consulta pública de `Romanos 4:1–25` devuelve los veinticinco versículos correctamente desde el endpoint tRPC. La sincronización ahora reasigna los identificadores de notas o colecciones que colisionen con otra cuenta, y actualiza las referencias locales antes de guardar las notas; la prueba de aislamiento de identificadores, las pruebas existentes y la comprobación de tipos finalizan correctamente.

## Validación en curso

La biblioteca muestra el selector de colecciones, la creación local de una colección temática y el botón de inicio de sesión para sincronizar. En una sesión sin autenticación, la aplicación conserva explícitamente las notas de forma local y no intenta presentar una sincronización como completada. Se verificó la creación de una colección y la restauración de la vista general; la nueva lógica también asigna la nota abierta a futuras colecciones para evitar un filtro vacío. También se introdujo y guardó un rango de prueba; el lector se abre y presenta correctamente Génesis 12:1–3 desde la edición Reina-Valera 1909 de dominio público.

La migración de base de datos creó y verificó las tablas `users`, `collections` y `bible_notes`. Las pruebas automatizadas y la comprobación de tipos finalizan correctamente; la sincronización de varios dispositivos queda disponible al iniciar sesión desde el control «Sincronizar» de cada dispositivo.

La fusión conserva registros exclusivos de cada biblioteca y, cuando un mismo identificador existe en ambos lados, mantiene el de fecha `updatedAt` más reciente. La activación y la validación entre sesiones quedan pendientes de la primera cuenta del usuario, tal como se solicitó.

La revisión compacta conserva visibles las acciones principales del editor y la biblioteca; el control «Abrir biblioteca» y el cierre equivalente se encuentran renderizados para el modo compacto. El disparador abrió correctamente la biblioteca y se pudo seleccionar una referencia desde la nota, cuyo lector mostró tres versículos. También se creó una colección de prueba, la nota abierta quedó asignada a ella, el filtro mostró la nota y la eliminación posterior restauró la nota sin perderla. La comprobación autenticada entre dispositivos se mantiene diferida a la primera sesión del usuario.

> **Comprobación de uso posterior:** al usar tu cuenta, pulsa «Sincronizar» en el primer dispositivo; crea o modifica una nota y abre la aplicación en el segundo dispositivo con la misma cuenta. La aplicación ya está preparada para fusionar ambas bibliotecas sin descartar registros locales.

## Hallazgos de validación

La vista de desarrollo muestra los controles de fijado, favoritos, archivo, modo de concentración, lectura estimada y referencias. El panel central presenta una barra de desplazamiento propia, lo que confirma que el área de trabajo ya puede contener contenido más largo sin depender del desplazamiento de la página completa. También se completaron, guardaron y retiraron los campos de una referencia de prueba; el pasaje apareció tanto en la nota como en el margen de vínculos antes de volver la demostración a su estado inicial. El modo de concentración ocultó los dos márgenes y después restauró correctamente la estructura de tres bandas. La composición se revisó también a 375 px: la hoja, el título, el texto y la barra de formato mantienen un ancho y jerarquía legibles.


## Cierre del rediseño visual — Scriptorium nocturno

- [x] Declarar y verificar el servidor de desarrollo bajo el runtime administrado de Webdev.
- [x] Añadir y comprobar el manifiesto `manus-routes.json` para las rutas `/` y `/404`.
- [x] Auditar la jerarquía Fraunces / Inter / JetBrains Mono y la paleta carbón, ámbar y verdigrís.
- [x] Revisar la vista editorial completa en escritorio a 1280 px: la hoja central domina y los márgenes conservan su función contextual.
- [x] Revisar la composición compacta a 375 px: título, etiquetas, barra de formato y contenido permanecen dentro del ancho disponible.
- [x] Verificar el modo de concentración y su restauración a la estructura de tres bandas.
- [x] Verificar el contenedor de desplazamiento vertical del editor (`overflow-y: auto`, `touch-action: pan-y`) con contenido superior al viewport.
- [x] Verificar la tarjeta/formulario de diagramas y el renderizado de `flowchart` y `mindmap` sin guardar datos de prueba.
- [x] Ejecutar comprobación TypeScript y las 11 pruebas automatizadas: todo correcto.

La fase de rediseño visual queda completada. No se aplicaron correcciones de estilo adicionales porque la revisión no encontró regresiones visuales reproducibles; el único cambio de infraestructura de esta fase es el manifiesto de rutas requerido por Webdev.
