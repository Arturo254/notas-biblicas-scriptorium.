# Dirección de diseño — Notas Bíblicas

## Tres enfoques explorados

### 1. Scriptorium nocturno
**Muy breve introducción:** Un escritorio de estudio de noche, iluminado por una vela y construido a partir de materiales austeros. Prioriza la concentración, la lectura y la trazabilidad de las ideas por encima del ornamento.

**Probabilidad:** 0.06

### 2. Archivo monástico contemporáneo
**Muy breve introducción:** Una biblioteca editorial de piedra, cobre y papel ennegrecido que combina ritmos tipográficos clásicos con controles rigurosamente modernos. Da a cada nota una gravedad serena y coleccionable.

**Probabilidad:** 0.04

### 3. Cartografía de las Escrituras
**Muy breve introducción:** Un entorno analítico donde los mapas de ideas y las genealogías se sienten como planos de investigación. El diseño se articula en torno a conexiones, recorridos y capas de contexto.

**Probabilidad:** 0.08

## Enfoque elegido: Scriptorium nocturno

### Movimiento de diseño
**Quiet luxury editorial** cruzado con la sobriedad material del escritorio de un investigador. Evoca un manuscrito iluminado reinterpretado como herramienta de pensamiento, no como decoración nostálgica.

### Principios centrales

1. **La lectura precede al control:** los elementos de interfaz se retiran visualmente para favorecer el contenido, y se intensifican solo en foco, selección o acción.
2. **Calidez medida:** la luz ámbar es una guía funcional que marca la autoría, el estado y los puntos de entrada; nunca se convierte en un efecto brillante.
3. **Ritmo editorial:** tamaños, sangrías y bloques siguen una cadencia de cuaderno de estudio, con amplio espacio respirable y jerarquía tipográfica clara.
4. **Estructura visible:** sidebar, editor y rail expresan las tres tareas del estudio: buscar, escribir y orientarse.

### Filosofía de color
La paleta arranca en un fondo de carbón cálido, no en negro puro, para producir una sensación de habitación baja iluminada en vez de una pantalla técnica. El ámbar `#c9974b` funciona como la luz de una vela: aporta orientación y atención. El verdigrís `#7a9e8c` introduce una segunda capa serena, reservada para organización, libros y diagramas. El rojo apagado `#a24b41` guarda exclusivamente el significado de pérdida o eliminación.

### Paradigma de layout
El producto se lee como un escritorio continuo de tres bandas verticales, no como un panel de tarjetas. La biblioteca es un lomo de volumen a la izquierda; el editor, una hoja de escritura flotante y amplia en el centro; el rail es un margen anotado que puede plegarse. En móvil, las dos bandas contextuales se convierten en cajones laterales para que la escritura conserve el ancho completo.

### Elementos distintivos

1. **Capitular iluminada:** el primer párrafo del contenido muestra una inicial ámbar de escala generosa, como señal de comienzo de estudio.
2. **Pestaña de manuscrito:** el título activo, las etiquetas y los diagramas emplean cortes rectos y un borde superior luminoso, evocando separadores de archivo.
3. **Línea de ascua:** un trazo ámbar de baja intensidad acompaña el foco de entrada, la nota actual y el estado de guardado.

### Filosofía de interacción
Las acciones frecuentes deben sentirse inmediatas y discretas. Los cajones, menús y modales se desplazan con un peso suave, mientras que el editor nunca pierde el contexto. Las confirmaciones de eliminación piden una acción explícita y clara. Todos los estados de teclado se ven como marcas luminosas definidas, no como halos genéricos.

### Animación
Las transiciones se limitan a opacidad y transformaciones de 140–240 ms con una curva de salida nítida. El rail y los cajones tienen un deslizamiento estructural; los chips y botones responden con una compresión leve al presionar. No hay animación decorativa continua. Con `prefers-reduced-motion`, todas las transiciones se reducen a cambios instantáneos.

### Sistema tipográfico
**Fraunces** en títulos de nota, encabezados de sección y la capitular, en pesos 500–700 y con una presencia editorial. **Inter** se reserva para la interfaz, lectura del cuerpo y controles, usando 400–600 para no volver la pantalla pesada. **JetBrains Mono** identifica referencias, metadatos, estadísticas y código Mermaid. Los H1/H2/H3 mantienen una escala basada en contraste editorial, no en ruido visual.

### Esencia de marca
**Notas Bíblicas es un escritorio de estudio bíblico para lectores que quieren pensar con rigor, conservar conexiones y volver a encontrar el hilo de una idea.**

Personalidad: **contemplativa**, **precisa**, **cálida**.

### Voz de marca
La voz es escueta, instruccional y reflexiva. Los titulares nombran la labor intelectual y las acciones describen exactamente lo que producen; se evita el entusiasmo vacío.

> «Vuelve al pasaje. Conserva el hilo.»

> «Añade una relación, no solo un diagrama.»

### Logotipo y marca
Un símbolo sin texto de una página abierta cuyo pliegue central dibuja una llama vertical minimalista. Se compone de formas planas ámbar y verdigrís sobre fondo transparente: una marca inmediatamente legible tanto en el encabezado como en el favicon.

### Color de marca distintivo
**Ámbar de candela — `#c9974b`**.

## Fuente de citas consultables

La consulta de pasajes se apoya en la edición **Reina-Valera 1909** de dominio público publicada en el repositorio abierto `scrollmapper/bible_databases`. El adaptador de servidor descarga y mantiene en memoria el índice para resolver el libro y el rango antes de entregar solo los versículos solicitados al editor. Fuente y licencia: https://github.com/scrollmapper/bible_databases/tree/master/sources/es/SpaRV

## Decisiones de estilo

- El editor central se tratará como una **hoja de estudio cálida** que flota sobre el escritorio oscuro: la escritura recibe el contraste más luminoso y los controles se retiran a los márgenes.
- Los estados activos, seleccionados y creados por la persona usuaria comparten una **pestaña de manuscrito**: geometría de corte recto, borde ámbar reducido y ninguna píldora brillante genérica.
- La banda izquierda se expresa como **lomo e índice de biblioteca**; la derecha, como **margen anotado de lectura**. Aunque ambas sean paneles, no se estilizan como barras SaaS intercambiables.
- La **hoja central** conserva un material de papel ennegrecido más claro y sereno que los márgenes; Fraunces domina las instancias de pensamiento y los controles se limitan a instrumentos de margen.
- La voz nombra tareas de estudio concretas: **volver al pasaje**, **conservar el hilo** y **registrar una relación**, evitando verbos administrativos o promocionales.
