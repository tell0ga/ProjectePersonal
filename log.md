# Registro de trabajo

Historial cronol├│gico del trabajo realizado sobre `tell0ga/ProjectePersonal`.

## 2026-11-03 ÔÇö Publicaci├│n y estilos
- El usuario estaba actualizando el HTML y CSS del proyecto en GitHub.
- Comunic├│ que los cambios de HTML aparec├¡an en la web publicada, pero los estilos CSS no se actualizaban al mismo tiempo.
- No consta aqu├¡ una verificaci├│n definitiva de la causa.

## 2026-11-04 ÔÇö Auditor├¡a inicial
- Se confirm├│ acceso al repositorio p├║blico y a la rama `main`.
- Se leyeron `index.html`, `style.css` y `script.js`.
- La revisi├│n est├ítica no revel├│ errores evidentes de sintaxis o referencias entre esos archivos.
- Se recomendaron mejoras de dise├▒o, adaptaci├│n m├│vil, interactividad, contenido y accesibilidad.
- No se cambiaron esos tres archivos.

## 2026-11-04 ÔÇö Documentaci├│n de continuidad
- Se crean cuatro archivos Markdown en la ra├¡z del repositorio: `personalidad.md`, `contexto.md`, `memoria.md` y `log.md`.
- Objetivo: disponer de un contexto consultable y mantener un historial de futuras acciones.
- En pr├│ximas sesiones, leer estos archivos al comenzar el trabajo en este repositorio y a├▒adir al log los cambios relevantes cuando el usuario lo autorice.

## 2026-11-04 ÔÇö Contenido centrado
- Se modific├│ ├║nicamente `style.css` para centrar horizontal y verticalmente el t├¡tulo, el subt├¡tulo y el bot├│n.
- Se a├▒adi├│ un contenedor flex al `body`, con centrado, altura m├¡nima de pantalla y alineaci├│n del texto.
- La estructura de `index.html` y el comportamiento de `script.js` permanecieron intactos.
- Se confirm├│ la actualizaci├│n del archivo en GitHub; no se verific├│ visualmente la web publicada.

## 2026-11-04 ÔÇö Cuento en Markdown
- Se cre├│ `barro.md` con el cuento original ┬½El pueblo de barro┬╗.
- No se modificaron los archivos HTML, CSS ni JavaScript.

## 2026-11-04 ÔÇö Color de Spotify en el t├¡tulo
- Se a├▒adi├│ un `span` alrededor de ┬½Spotify┬╗ en el `h1` de `index.html`.
- Se a├▒adi├│ en `style.css` la clase `.spotify` con el verde `#1ED760`.
- ┬½vs Youtube┬╗ conserva el rojo anterior; no se cambi├│ `script.js`.

## 2026-11-04 ÔÇö ┬½VS┬╗ en blanco
- Se modific├│ ├║nicamente `index.html`: ┬½vs┬╗ se envolvi├│ en un `span` con color blanco.
- Spotify sigue verde y YouTube rojo; no se cambiaron CSS ni JavaScript.

## 2026-11-20 ÔÇö Versi├│n v1 de la web
- Se guard├│ la v1 en ZIP y se comprob├│ su integridad.
- El commit `7aef56e` incorpor├│ a `main` la portada con tocadiscos, los discos negros con etiquetas de color, las transiciones al an├ílisis y el ecualizador interactivo.
- Se comprob├│ que el commit de la v1 inclu├¡a `index.html`, `style.css` y `script.js` en `main`.

## 2026-11-27 - Continuidad de instrucciones
- Se actualizo `personalidad.md` y `memoria.md` para registrar que las respuestas del proyecto deben tener en cuenta la documentacion y sus instrucciones.
## 2026-11-27 - Alineacion de pantalla CRT
- Se ajustaron las cuatro esquinas de la interfaz superpuesta en `tele-visor.js` para que coincidan mejor con el area visible de la pantalla del modelo actual.
## 2026-11-27 - Modelo de mano low-poly
- Se generaron `assets/blender/mano-derecha-low-poly.glb` para la web y `assets/blender/mano-derecha-low-poly.obj` para editar en Blender. El modelo es una mano derecha en pose de agarre, sin disco ni texturas.

## 2026-11-30 - Zoom manual
- En crt-menu.js, elegir YouTube o Spotify conserva el encuadre del televisor. El usuario puede acercarse con el botón Zoom.
2026-11-30 - Selector horario exterior, horizonte sobre blanco y pantalla Zzz en horas sin canciones.
2026-11-30 - Selector por minutos, luz solar variable, astros mayores y menu CRT inspirado en la referencia.
2026-11-30 - Sol con halo y borde sombreado; luna con relieve, crateres y sombra lateral.
2026-11-30 - Noche casi negra y resplandor localizado en el horizonte durante los crepusculos.
2026-11-30 - Arrastre horario circular con avance continuo fuera de la barra.
2026-11-30 - Despertador 3D con display digital de 24 horas sincronizado con el selector.
2026-11-30 - Recorte del menu CRT por el marco y la silueta del despertador al girar la escena.
2026-11-30 - Mascara del despertador por union de caras para cubrir tambien las patas y el display.
2026-11-30 - Visibilidad lateral del menu calculada con las esquinas proyectadas del cristal.
2026-11-30 - Reproductor integrado oculto dentro de un contenedor permanente y pausa dibujada con dos barras.
2026-11-30 - Retirado el boton Zoom/Alejar del reproductor compartido de YouTube y Spotify.
2026-11-30 - Encuadre inicial al 88% y menu visible en horas sin escuchas.
2026-11-30 - Encuadre de referencia frontal fijo para mantener el zoom al girar.
2026-11-30 - Volver y Otra pista con estilo del menu CRT y seleccion con flechas.

## 2026-12-01 - Cielo, estadísticas y primer recorrido
- Se añadió un cielo animado que responde al selector horario. Se ajustaron el resplandor lateral del amanecer y del atardecer, el acabado PS1 y la luna.
- Se amplió el selector y quedó abajo a la derecha con el rótulo centrado.
- Se añadió la comparación por horas de YouTube y Spotify. Se incorporó el acceso a pantalla completa con zoom del CRT y «loading» con tres barras.
- Se creó el recorrido automático Casa → Universidad → Casa → Gimnasio → Casa, con Play/Pausa. Se pasó de una vista frontal con coche a una vista cenital con una ciudad dibujada.

## 2026-12-02 - Recorrido de Barcelona y menú principal
- Se sustituyó el coche por un personaje que camina y toma el metro. La cámara sigue al personaje y al tren. Se adaptaron los trayectos a las referencias de Les Corts, Drassanes y L’Illa.
- Se sustituyó el callejero dibujado por una ortofoto del ICGC adaptada. Se ajustaron el trazado por Paral·lel y las llegadas a casa y al gimnasio. Se retiraron las líneas de ruta y los peatones de fondo.
- Se redibujó el metro verde y se añadieron iconos de casa, gimnasio, universidad y estaciones. La ida y la vuelta a pie al gimnasio duran 3,5 segundos cada una.
- El mapa pasó a ocupar toda la ventana. La hora y la música del recorrido quedaron pendientes de rediseño.
- El menú principal del CRT ofrece YouTube, Spotify y Estadísticas. Estadísticas abre el recorrido y Volver o Esc regresa al menú.
- Al recuperar el registro se comprobó la sintaxis de crt-menu.js y la presencia de la textura local. Queda pendiente la revisión visual en Chrome.

## 2026-12-02 - Integración de p5.js
- Se añadió p5.js 1.11.13 como dependencia local. Una instancia controla el bucle del recorrido de Estadísticas y reutiliza el canvas y los dibujos existentes.
- Play y Pausa controlan el bucle. Si la biblioteca no está disponible, se usa requestAnimationFrame.
- Comprobadas la sintaxis de crt-menu.js y la biblioteca local. Pendiente la revisión visual en Chrome.

## 2026-12-02 - Icono de metro
- Se sustituyó el icono de tren de las dos estaciones por una M con el color y el contorno de los demás iconos del mapa.
- Comprobada la sintaxis de crt-menu.js.

## 2026-12-02 - Rombo del metro
- Se recupero el rombo rojo con la M blanca en ambas estaciones.

## 2026-12-02 - Estilo del icono de metro
- El icono mantiene el rombo con M centrada y adopta el color crema y contorno oscuro de los demás marcadores.

## 2026-12-04 - Mapa con mayor resolución
- Se incorporó una ortofoto del ICGC de 2400 × 1883 píxeles con la misma extensión geográfica.
- El lienzo del mapa pasa de 180 a 720 píxeles en el lado corto y aplica interpolación para suavizar la imagen. Se conserva el encuadre del recorrido.
- Comprobadas las dimensiones de la imagen y la sintaxis de crt-menu.js.

## 2026-12-04 - Iconos pixelados del mapa
- Los marcadores de casa, gimnasio, universidad y metro se dibujan en una capa de baja resolución. Comprobada la sintaxis de crt-menu.js.

## 2026-12-04 - Personaje del mapa
- Se redibujó el personaje cenital con detalles en la ropa y la mochila, y se ajustó el ciclo de caminar. Comprobada la sintaxis de crt-menu.js.

## 2026-12-04 - Personaje low-poly
- Se redibujó el personaje cenital con facetas y sombras inspiradas en la referencia. Comprobada la sintaxis de crt-menu.js.

## 2026-12-04 - Pelo rizado y pendientes
- Se añadieron rizos oscuros y un aro en cada oreja al personaje cenital. Comprobada la sintaxis de crt-menu.js.

## 2026-12-04 - Sprite de caminata PS1
- Se incorporó el PNG del personaje low-poly con seis fotogramas. El sprite cambia de orientación al caminar hacia el lado contrario y muestra una pose fija en las paradas. Comprobada la sintaxis de crt-menu.js.

## 2026-12-04 - Acabado PS1 del recorrido
- Se ajustó la paleta de la ortofoto, se suavizó el contraste de los marcadores pixelados y se dibujaron caras planas en el metro verde. Comprobada la sintaxis de crt-menu.js.

## 2026-12-04 - Iconos nítidos del recorrido
- Casa, gimnasio, universidad y metro se dibujan directamente a la resolución del mapa, con contornos más finos. Comprobada la sintaxis de crt-menu.js.

## 2026-12-04 - Metro basado en la foto de referencia
- Se redibujó el tren con carrocería clara, cabina roja, parabrisas oscuro y sombreado low-poly. Comprobada la sintaxis de crt-menu.js.

## 2026-12-04 - Avatar de rizos definidos
- El mapa usa el nuevo PNG de seis fotogramas. Se ajustó el recorte al ancho del archivo y se comprobó la sintaxis de crt-menu.js.

## 2026-12-09 - Preparación de la versión actual
- Se preparó el commit de la web del CRT con la ortofoto actual, el avatar animado y el metro redibujado. Se incluyó la versión del tocadiscos en v1/.
- Se incorporó al registro el historial local desde el 27 de noviembre. Se comprobó la sintaxis de los scripts del CRT y del visor 3D.

## 2026-12-11 - Reloj, música y estadísticas del recorrido
- Se sincronizó la ruta con un reloj que avanza una hora cada cinco segundos y suma un día al pasar medianoche.
- Se añadió un panel con el tramo, la plataforma más usada, los recuentos, el artista o canal principal y la pista de la hora. Los datos no incluyen géneros.
- Se integraron los reproductores de las dos plataformas. Play y Pausa controlan el reloj y el audio.
- Verificados con Node los ocho tramos, la selección horaria y el cambio de día a los 120 segundos. Queda por comprobar el audio en navegador.

## 2026-12-11 - Iluminacion del mapa por hora
- El reloj del recorrido controla la iluminacion continua, con noche azul, amanecer calido desde la izquierda y atardecer desde la derecha.
- Verificadas las transiciones y la continuidad en medianoche con Node.

## 2026-12-11 - Lectura visual del panel
- Las escuchas por tramo se muestran con barras de YouTube y Spotify, porcentajes y recuentos. El reloj, el tramo y los porcentajes usan la tipografia del menu CRT.

## 2026-12-11 - Panel de estadisticas
- Se retiro el campo de genero del panel del recorrido.

## 2026-12-11 - Inicio del recorrido
- Estadisticas inicia el recorrido automaticamente al terminar la transicion de entrada.

## 2026-12-11 - Avatar en las paradas
- Durante las paradas en casa, la universidad y el gimnasio se ve el icono del lugar. El avatar reaparece en el punto de salida al iniciar la caminata.

## 2026-12-11 - Tarjeta de la cancion
- Se anadio una tarjeta horizontal con imagen, titulo y artista o canal. Los controles del reproductor quedan en un desplegable.

## 2026-12-11 - Porcentajes por hora
- Las barras y los recuentos se actualizan con las escuchas de la hora del reloj. Se contrastaron las 24 horas con ambos historiales.

## 2026-12-11 - Ritmo de madrugada
- De 01:00 a 09:00 cada hora dura dos segundos. El resto del dia mantiene cinco segundos por hora. La vuelta completa dura 96 segundos.

## 2026-12-11 - Horario del itinerario
- Ida a la uni 09:00-09:30, estancia hasta las 13:30 y regreso hasta las 14:00. Ida al gimnasio 18:00-18:05, estancia hasta las 20:00 y regreso hasta las 20:05. Se uso la misma duracion en ambos sentidos.

## 2026-12-11 - Inicio a las 07:00 y ritmo de los trayectos
- Estadisticas abre a las 07:00. Cada trayecto de universidad dura 10 segundos reales y cada caminata al gimnasio dura 3 segundos reales, manteniendo las horas de llegada del itinerario.

## 2026-12-11 - Metro mas rapido
- El metro pasa de aproximadamente 7,7 a 4,6 segundos reales tanto en la ida como en la vuelta. Se mantienen los horarios simulados y el ritmo a pie.

## 2026-12-11 - Estancias mas rapidas
- Las horas en la universidad y en casa duran dos segundos reales por hora simulada.

## 2026-12-11 - Ampliacion de escuchas de YouTube
- Se anadieron 33 reproducciones de 31 videos nuevos detectados en el historial completo. Se agruparon por hora de Barcelona. El total que usa la web es de 849 reproducciones de 613 videos.

## 2026-12-11 - Rotacion musical cada tres segundos
- El mapa selecciona un tema de la hora simulada al inicio de cada intervalo de tres segundos activos. La pausa detiene el intervalo.

## 2026-12-11 - Controles del mapa
- Volver, Pausa y Comparar usan la tipografia y el estilo del menu CRT. El credito de la ortofoto pasa de la botonera a la documentacion.

## 2026-12-11 - Rotacion musical cada cuatro segundos
- El intervalo de seleccion musical pasa a cuatro segundos activos por tema. La seleccion sigue la hora simulada.

## 2026-12-11 - Audio independiente de la pausa
- El reproductor permanece montado con los controles cerrados. Pausa congela el recorrido mientras sigue sonando la pista. Volver y Comparar detienen el audio.

## 2026-12-11 - Audio al abrir el mapa
- Se retiro el desplegable y el reproductor queda visible desde que aparece el mapa. La carga del audio empieza en la entrada y Pausa sigue afectando solo al recorrido.

## 2026-12-11 - Seleccion musical aleatoria
- Cada cuatro segundos se sortea un tema entre las escuchas de la hora simulada. Se evita repetir la pista anterior si hay alternativas. Se comprobaron tres resultados iniciales y 70 cambios.

## 2026-12-11 - Portada blanca y selector de hora
- En local se recupero el fondo blanco del CRT y se simplifico el selector: barra fina, progreso monocromo y hora visible con tipografia de sistema.

## 2026-12-11 - Encuadre inicial del CRT
- En local se amplio el encuadre frontal inicial de la tele del 88 al 98 por ciento del limite de ajuste.

## 2026-12-11 - Selector de hora inspirado en macOS
- En local se ajusto el selector con tipografia de sistema, panel gris claro, progreso azul y tirador blanco.

## 2026-12-16 - Linea de tiempo del mapa
- Se anadio una barra centrada con la hora, salto por minuto y Play/Pausa. Se verificaron los 1440 minutos del dia frente a las distintas velocidades del recorrido.

## 2026-12-16 - Hora en el mapa
- La linea de tiempo muestra solo la hora, sin numerar los dias.

## 2026-12-16 - Artista por hora
- El panel superior muestra la franja, el artista o canal con mas escuchas en esa hora y las barras de YouTube y Spotify. La ficha de la cancion pasa junto a la linea de tiempo.

## 2026-12-16 - Iluminacion del mapa
- Se ajustaron los cuatro momentos del dia con luz radial direccional, matiz nocturno frio y sombra en los bordes. Se verificaron los picos de luz y el paso por medianoche.

## 2026-12-16 - Genero por hora
- El panel incluye el genero con mas escuchas cuando hay etiquetas. Los historiales actuales no incluyen genero y el panel indica Sin datos.

## 2026-12-16 - Generos estimados
- Se anadio una clasificacion aproximada por artista y por etiquetas explicitas del titulo. El mapa muestra el genero con mas reproducciones clasificadas en cada hora.

## 2026-12-16 - Estetica CRT del mapa y movimiento del metro
- Se acercaron la paleta, los paneles y la textura de pantalla del mapa a la portada. El metro se dibujo mas pequeno y ahora recorre curvas suavizadas conservando los extremos.

## 2026-12-16 - Efecto de pantalla en el mapa
- Se recupero el color previo de la ortofoto. Estadisticas comparte la textura de la pantalla inicial y abre con un breve destello horizontal.

## 2026-12-16 - Plasma en toda la vista de Estadisticas
- Se reforzaron las lineas de pantalla en una capa sobre el mapa, los paneles y los controles, sin interceptar clics.

## 2026-12-16 - Intensidad del efecto de plasma
- Se bajaron la intensidad de la trama RGB, las lineas y el sombreado, y se acorto el destello de entrada.
