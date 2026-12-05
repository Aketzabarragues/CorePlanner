# CorePlanner - Especificaciones (v1)

Documento de alcance. Define que tiene que tener la aplicacion para
considerarla util, y sobre todo que NO tiene que tener. Es la referencia para
decidir si una funcionalidad entra o se queda fuera.

## 1. Que es

CorePlanner sirve para planning de la carga de trabajo de un equipo de ingenieria:
cuantas horas tiene cada persona en cada semana, repartidas entre los proyectos
en los que trabaja, y si esa carga supera su disponibilidad.

Sustituye las hojas de Excel de reparto de horas. No es un gestor de tareas
general ni un ERP: no lleva costes, ni compras, ni contabilidad.

## 2. Quien la usa

| Rol | Quien es | Que necesita |
| --- | --- | --- |
| **Gerente** | Responsable de area o de empresa | Ver toda la organizacion y detectar donde falta gente |
| **Jefe de departamento** | Responsable de un area tecnica | Ver la carga de su equipo y de los proyectos de su area |
| **Tecnico** | Persona que ejecuta trabajo | Ver cuanto tiene asignado y en que proyectos esta |

Los tres roles son de **empresa**, no de proyecto. Cada persona tiene uno.

## 3. Ambito de cada rol

| | Gerente | Jefe de departamento | Tecnico |
| --- | --- | --- | --- |
| Departamentos | todos | el suyo | el suyo |
| Personas | todas | las de su departamento | las de su departamento, sin su carga |
| Proyectos | todos | los que gestiona su departamento + los que es miembro | los que es miembro + los que tiene tareas |
| Tareas | todas | las de los proyectos visibles + las propias | las de los proyectos visibles + las propias |
| Matriz de capacidad | toda la empresa | los proyectos visibles (los de su area) | los proyectos visibles |
| Edicion | en todos los proyectos | en los proyectos de su departamento | en los proyectos donde es miembro |

Dentro de un proyecto visible, la matriz muestra la ocupacion de **todos** sus
miembros, no solo la de quien mira. Sin eso la matriz no sirve para detectar
solapes.

## 4. Reglas de visibilidad

1. **El gerente ve todo**, sin necesidad de ser miembro de nada.
2. **El jefe ve su departamento**: las personas que lo forman y los proyectos que
   lo gestionan. Tambien ve los proyectos de los que es miembro aunque no los
   gestione su departamento.
3. **El tecnico ve sus proyectos**: los de los que es miembro y los que tiene
   tareas asignadas. Una tarea asignada le da visibilidad del proyecto entero,
   aunque su departamento no lo gestione.
4. **La pertenencia al proyecto da permisos, el rol de empresa da ambito.**
   Ser miembro de un proyecto da acceso a el; el rol dentro del proyecto (ver,
   editar, gestionar miembros) dice que se puede hacer ahi dentro.
5. **El acceso se resuelve una vez**, al entrar, y no cambia durante la sesion.

## 5. Configuracion de la empresa

Lo que un administrador puede dar de alta y mantener:

| Elemento | Que se configura |
| --- | --- |
| Departamentos | nombre y responsable |
| Personas | nombre, correo, rol de empresa, departamento, puesto, nivel, tipo de contrato y horas base semanales |
| Horarios de persona | dias laborables por semana, factor de disponibilidad y fecha de entrada en vigor |
| Dias no laborables | fecha, nombre y alcance (global o de departamento) |
| Competencias | catalogo de habilidades y nivel de cada persona en cada una |
| Proyectos | nombre, departamento que lo gestiona, responsable y estado |
| Miembros de proyecto | que personas entran en cada proyecto y con que rol |
| Periodo de planificacion | cuantas semanas se muestran por defecto en la matriz |

Esta parte es configurable porque la empresa cambia. El conjunto de roles, en
cambio, es cerrado: gerente, jefe de departamento y tecnico. Crear roles nuevos
es material de una version posterior.

Los formularios de alta y edicion se abren en un modal centrado desde el boton
de cada panel, no en una tarjeta siempre visible: la tabla manda y el formulario
aparece solo cuando hace falta.

La configuracion de cada proyecto tiene su propia pantalla, dentro del espacio
del proyecto: ahi se editan el nombre, el estado, el departamento que lo
gestiona y el responsable, y ahi se da de alta a la gente que entra, se le
cambia el rol y se la quita. Editar el equipo de un proyecto es del gerente,
igual que el resto de la configuracion; quien no lo es ve la lista y los datos
del proyecto, pero sin poder tocarlos.

## 6. Que tiene que tener la aplicacion

| Pantalla | Para que sirve |
| --- | --- |
| Acceso | entrar con correo y contrasena |
| Mi trabajo | las tareas propias en el periodo de planificacion |
| Panel global | el estado de la organizacion de un vistazo |
| Proyectos | listado filtrado por el ambito de quien entra |
| Detalle de proyecto | tareas, miembros y estado |
| Tareas | alta, edicion, borrado, fechas, horas, responsable y estado |
| Matriz de capacidad | personas por semanas, con la sobrecarga marcada |
| Cronograma | barras de las tareas de un proyecto |
| Calendario | la planificacion dia a dia, en rejilla de mes |
| Calendario laboral | los dias no laborables, a quien afectan y que capacidad quitan |
| Tablero | columnas por estado de las tareas de un proyecto |
| Departamentos | quien hay en cada area, con su carga |
| Personas y competencias | directorio con el horario vigente de cada persona, historial de horarios y matriz de competencias |
| Configuracion | personas, roles, departamentos, proyectos y catalogo de competencias (solo gerente) |
| Miembros del proyecto | quien entra en el proyecto, con que rol y que horas base (el gerente lo edita) |
| Configuracion del proyecto | nombre, estado, departamento que lo gestiona, responsable y estados de tarea (el gerente lo edita) |

## 7. Que NO tiene que tener la aplicacion (v1)

Esta lista es la que evita que la aplicacion crezca otra vez.

- Wiki, foros, reuniones, noticias, documentos.
- Control de costes, presupuestos y facturacion.
- Campos personalizados y tipos de tarea a medida.
- Sprints, versiones e iteraciones: el periodo es por semanas.
- Informes y exportacion a Excel.
- Integraciones con Jira, GitHub, LDAP, SAML u OIDC.
- El **planificador de recursos con tarjetas por persona**: las tarjetas
  repiten lo que ya dice la ficha de la persona. La capacidad esta en una sola
  pantalla desde el §22: la matriz con el detalle en un panel lateral y el
  arrastre con previsualizacion.
- Aplicacion movil.
- Permisos por tarea concreta (compartir una tarea suelta).
- Veredictos discretos de capacidad (critical, tight, balanced, buffer): son la
  politica de capacidad y van aparte, con sus umbrales y sus aprobaciones.
- Semantica del tipo de contrato en el calculo: por ahora es un dato.
- Asignacion automatica de tareas por competencia.
- Horarios por proyecto: el horario es de la persona, no del proyecto.

## 8. Datos minimos

| Entidad | Campos |
| --- | --- |
| Persona | nombre, correo, rol de empresa, departamento, puesto, nivel, tipo de contrato y horas base semanales |
| Horario de persona | persona, fecha de entrada en vigor, horas laborables de cada dia y factor de disponibilidad |
| Dia no laborable | fecha, nombre y alcance (global, de departamento o de persona) |
| Competencia | nombre del catalogo |
| Nivel de competencia | persona, competencia y nivel |
| Departamento | nombre, responsable |
| Proyecto | nombre, departamento que lo gestiona, responsable, estado |
| Miembro de proyecto | persona, proyecto, rol en el proyecto |
| Tarea | proyecto, titulo, responsable, estado, fechas, horas estimadas |
| Estado de tarea | proyecto, clave, etiqueta, color, avance y orden en el tablero |

## 9. Que ya esta construido

| Parte de la especificacion | Estado |
| --- | --- |
| Departamentos y personas con departamento | Hecho |
| Proyectos con departamento que los gestiona | Hecho |
| Roles por proyecto con permisos | Hecho |
| Acceso con JWT y administrador global | Hecho |
| Matriz de capacidad por semanas con sobrecarga | Hecho |
| Cronograma y tablero | Hecho |
| Calendario de la planificacion | Hecho |
| Calendario laboral con impacto en la capacidad | Hecho |
| Pantalla unica de capacidad: modos, panel lateral y arrastre | Hecho |
| Ambito global (todo lo que puede ver quien entra) | Hecho |
| Rol de empresa (gerente / jefe / tecnico) | Hecho |
| Responsable de proyecto | Hecho |
| Mi trabajo | Hecho |
| Panel global | Hecho |
| Pantalla de configuracion | Hecho |
| Horario versionado por persona | Hecho |
| Dias no laborables con alcance | Hecho |
| Calendario laboral: dias, tareas afectadas e impacto semanal | Hecho |
| Competencias | Hecho |
| Pantalla de personas y competencias | Hecho |
| Miembros del proyecto (alta, cambio de rol y baja) | Hecho |
| Configuracion del proyecto | Hecho |

El administrador global que existe hoy es, de hecho, el gerente: el cambio que
ya esta hecho es que deje de ser un interruptor y pase a ser un rol de empresa
con su departamento y sus reglas de ambito.

## 10. Decisiones tomadas

1. **Alcance del tecnico.** No ve la carga de sus compañeros de departamento
   si no comparte proyecto con ellos. Solo ve la de los proyectos en los que
   participa.
2. **Editable por el jefe.** El jefe de departamento puede crear y editar
   tareas de los proyectos de su area.
3. **Responsable de proyecto.** Se anade una persona responsable por proyecto,
   distinta del departamento que lo gestiona.
4. **Horizonte de la matriz.** Cuatro semanas por defecto.

## 11. Bloque de personas: horario, competencias y calendario

La persona deja de ser un usuario con acceso y pasa a tener una identidad
profesional: puesto, nivel, tipo de contrato, horario vigente y competencias.

### Que entra

| Pieza | Que resuelve |
| --- | --- |
| Horario versionado por persona | La capacidad deja de ser un escalar y pasa a depender de la semana |
| Factor de disponibilidad | Permite «hasta marzo al 100 %, desde abril al 80 %» |
| Dias no laborables con alcance | Una tarea que cruza un puente se reparte en los dias que existen |
| Puesto, nivel y tipo de contrato | Identidad profesional de la persona |
| Competencias con nivel 1-3 | Catalogo de habilidades y matriz de la demo |
| Pantalla de personas y competencias | Directorio, historial de horarios y matriz |

### Como se calcula la capacidad de una semana

1. El horario vigente de una semana es el ultimo con fecha de entrada en vigor
   anterior o igual al lunes de esa semana.
2. La capacidad de la semana es la suma de las horas laborables de los siete
   dias multiplicada por el factor de disponibilidad.
3. Si la persona no tiene horario, se usa su horas base semanales.
4. Si la capacidad resuelta queda en cero horas, **su capacidad se desconoce**:
   no se marca como sobrecargada, porque el motor no inventa un limite que
   nadie ha definido.
5. Los dias no laborables de alcance global se quitan a todo el mundo; los de
   alcance de departamento, solo a quien pertenece a ese departamento.

### Reparto de las horas de una tarea

Las horas de una tarea se reparten entre los dias laborables de su rango: lunes
a viernes, menos los dias no laborables que apliquen a la persona asignada. Un
festivo de medio dia recibe la mitad de horas que un dia normal. El reparto es
proporcional al peso de cada dia y en centimas enteras, de modo que la suma de
las partes coincide exactamente con el total.

### Que no entra

- Veredictos discretos de capacidad y politica de umbrales (va aparte).
- Semantica del tipo de contrato en la matematica (por ahora es un dato).
- Asignacion automatica de tareas por competencia.
- Horarios por proyecto.

### Decisiones de este bloque

1. **El horario se guarda en centimas de hora enteras**, no en minutos: un
   minuto son 100/60 centimas y no siempre cabe en centimas enteras.
2. **El factor de disponibilidad es un porcentaje entero** entre 0 y 100.
3. **El nivel de competencia va de 1 a 3**, como en la demo.
4. **Las horas base semanales se mantienen obligatorias**, con 40 h por
   defecto. Una capacidad de cero horas se interpreta como capacidad no
   definida.
5. **El tipo de contrato tiene tres valores** (objetivo, techo, mejor
   esfuerzo) y no cambia todavia el calculo.
6. **La pantalla de personas y competencias vive en el espacio global** y tiene
   dos pestanas: directorio y competencias. Los dias no laborables se han ido
   a la configuracion, en la pestana de calendario laboral.

### Donde se configura cada cosa

| Que | Donde | Quien |
| --- | --- | --- |
| Competencias del catalogo | Configuracion, pestana de competencias | Gerente |
| Nivel de una persona en cada competencia | Ficha de la persona | Gerente |
| Horario de una persona | Ficha de la persona, historial de horarios | Gerente |
| Dias no laborables | Configuracion, pestana de calendario laboral | Gerente |
| Puesto, nivel y tipo de contrato | Configuracion, personas | Gerente |
| Equipo de un proyecto | Vista de miembros del proyecto | Gerente |
| Nombre, estado, departamento gestor y responsable de un proyecto | Vista de configuracion del proyecto | Gerente |

El catalogo de competencias **no es una lista fija**: se anade, se renombra y
se quita. Una competencia que alguien tiene asignada no se puede quitar, para
no dejar a nadie con un nivel sin nombre. El catalogo dice cuantas personas
tienen cada competencia.

El catalogo vive en **Configuracion**, no en la pantalla de personas: alli se
define que habilidades existen. La pantalla de personas responde a otra
pregunta, quien tiene cual, y por eso muestra la matriz y no el catalogo.

Los horarios van por versiones: cada una tiene su fecha de entrada en vigor.
Se pueden corregir o quitar, y el historial conserva lo que habia antes.
Corregir una version no cambia su fecha de entrada en vigor: cambiarla seria
otra version, no una correccion.

## 12. Pantalla de Mi trabajo

Es la vista personal: lo que tengo que hacer yo en el periodo de planificacion.
Vive en el espacio global, en `/my-work`, y cualquiera puede abrirla: no depende
del rol, porque cada uno ve lo suyo.

### Que entra

- Las **tareas propias** de los proyectos visibles, con su proyecto, su estado,
  sus fechas y las horas que caen dentro del periodo.
- La **carga por semana**: las horas propias de cada semana del periodo, la
  capacidad de esa semana y la marca de sobrecarga.
- El **periodo es el mismo** que el de la matriz de capacidad global: las
  semanas en las que hay actividad en los proyectos visibles. Asi las dos
  vistas hablan del mismo periodo y no hay que elegir entre ellas.

### Que no entra

- El horizonte configurable: el periodo se deduce de la actividad.
- Navegar de una semana a otra, o filtros por proyecto, estado o persona.
- Editar tareas desde aqui: la vista es de lectura, se editan en el tablero o
  en el desglose de una celda de la matriz.
- Arrastrar y soltar, o la asignacion por competencia.
- Imputacion de horas, que es la pantalla de tiempo del proyecto.
- Las tareas de otras personas: esta pantalla es la de uno mismo.

## 13. Panel global

Es la pantalla de entrada: el estado de la organizacion de un vistazo. Vive en
el espacio global, en `/panel`, y cualquiera puede abrirla.

### Que entra

- **Utilizacion de la semana de referencia**: horas planificadas frente a
  capacidad, en porcentaje. La semana de referencia es la semana en curso si hay
  actividad en ella, y si no la primera del periodo, para que el panel siempre
  muestre una semana con datos.
- **Personas sobrecargadas**: quien supera su capacidad en alguna semana del
  periodo, con sus horas, su capacidad y el exceso.
- **Proyectos por estado** y **tareas por estado**: recuentos.
- **Proyectos con mas carga**: horas estimadas, numero de tareas y de personas
  de cada proyecto visible.
- **Personas con carga** y **tareas del periodo**: dos recuentos mas.

### Que no entra

- Veredictos discretos, aprobaciones e incidentes de politica: son la politica
  de capacidad (N1) y van aparte.
- La bitacora de actividad: es su propia pantalla.
- Filtros, rangos de fecha y comparativas entre periodos.
- Edicion: el panel es de lectura.
- Asignacion automatica de trabajo.

## 14. Calendario de la planificacion

El Gantt muestra las tareas como barras sobre una linea de tiempo. El calendario
muestra la misma planificacion como una rejilla de meses: cada dia del mes y,
dentro, las tareas que lo ocupan. Son dos formas de mirar lo mismo.

Vive en los dos espacios, igual que el Gantt: en el global (`/calendar`) con
las tareas de los proyectos visibles y en el de proyecto
(`/projects/{id}/calendar`) con las de ese proyecto.

La rejilla es propia: no hay libreria de calendario. El motor reparte las tareas
en filas por persona y en carriles, y decide el destino de un arrastre con una
geometria medida sobre la rejilla, no con el DOM consultado por selector.

### Que entra

- La **rejilla mensual**, con la semana de lunes a domingo.
- Las **celdas de alto fijo**: la rejilla no crece con el contenido, de modo que
  el mes se ve siempre igual de regular. Lo que no cabe se ve desplazando la
  celda, no escondiendo tareas.
- Las **tareas de cada dia**, con su persona y su proyecto. La tarea aparece en
  todos los dias de lunes a viernes que ocupa; el fin de semana queda vacio,
  porque el motor de capacidad solo reparte horas entre dias laborables.
- La **navegacion de mes**: anterior, siguiente y hoy.
- Los **dias no laborables marcados** en su celda, con su motivo y su alcance
  (global o departamento). Forman parte del calendario de trabajo y por eso se
  ven junto a las tareas.
- Las **tareas sin fecha**, listadas aparte: la planificacion incompleta tiene
  que ser visible.
- **Mover una tarea a otro dia** arrastrándola: conserva los **dias
  laborables** que ocupaba y se guarda con el mismo PATCH que el Gantt. El
  destino cae siempre en dia laborable: un sabado es el viernes y un domingo el
  lunes. Una tarea de lunes a viernes movida al jueves acaba el miercoles de la
  semana siguiente: el fin de semana no se come la duracion.
- **Redimensionar una tarea** por sus dos extremos, con el mismo gesto.
- El **teclado**: las flechas mueven la barra enfocada un dia, `Mayus` con las
  flechas alarga o acorta, `Intro` abre el detalle y las flechas arriba y abajo
  cambian de barra.
- El **menu contextual** de la barra (abrir, mover un dia, alargar o acortar) y
  el del hueco (ver el dia, crear tarea en ese dia).
- El **globo** de la tarea al pasar el puntero por encima.
- El **alta de tarea en un dia concreto**, con doble clic en un hueco.
- El **modo ampliado**: la rejilla ocupa la ventana entera, por encima del
  armazon. `Escape` sale.
- **Un solo scroll vertical**: la pagina no crece y la rejilla se desplaza
  dentro de su marco, como en el Gantt.

### Que no entra

- La **edicion en linea** de horas, responsable o estado: vive en la vista de
  dia (§16).
- El **filtro por persona o por estado**: el calendario se acota por proyecto y
  por departamento; del panel de visibilidad solo se esconde a una persona
  concreta.
- El calculo del "impacto en la capacidad" de los festivos: vive en el
  calendario laboral, que es su pantalla.
- Un calendario por persona: el color de la tarea ya dice quien la tiene.

## 15. Vista semanal del calendario

La rejilla mensual responde a "como queda el mes". La semanal responde a "como
queda esta semana": menos dias y mas detalle en cada uno. No es otra pantalla,
es el mismo calendario con otro corte: comparte ruta, datos y dias no laborables.

La semana es la **semana ISO**, de lunes a domingo: la misma unidad que usa la
matriz de capacidad, de modo que el calendario y la matriz hablan del mismo
periodo.

### Que entra

- El **conmutador de vista** (Mes / Semana) en la cabecera del calendario, en los
  dos espacios.
- La **rejilla de la semana**, con una columna por dia, de lunes a domingo. El
  fin de semana se ve atenuado y sin barras: el motor de capacidad nunca
  reparte horas un sabado ni un domingo.
- Las **tareas de cada dia**, con mas detalle que en la vista mensual: titulo,
  persona, estado y las fechas completas de la tarea.
- La **navegacion de semana**: anterior, siguiente y hoy.
- Los **dias no laborables marcados** en su columna, con su motivo y su alcance.
- Las **tareas sin fecha**, listadas aparte, como en la vista mensual.
- Mover, redimensionar, teclado, menu contextual y globo, como en la vista
  mensual.

### Que no entra

- El **desglose de horas por dia**: el motor reparte las horas de una tarea
  entre sus dias laborables, pero ese reparto no viaja en el feed del Gantt;
  verlo exigiria un endpoint nuevo.
- El filtro por persona o por estado.
- Un calendario por persona: el color de la tarea ya dice quien la tiene.

### Decisiones de este bloque

- La vista arranca en **Mes**, como hasta ahora: el cambio es optativo.
- La semana se elige con **el mismo par de botones** que el mes, para que la
  navegacion se sienta igual en las dos vistas.
- **Sin endpoint nuevo**: el feed del Gantt ya trae todas las tareas con fecha y
  la vista semanal filtra en cliente.
- **Separacion entre departamentos**: cuando el departamento cambia de una
  persona a la siguiente, la primera fila del departamento nuevo lleva un borde
  superior de 2 px en el borde fuerte; el resto se separa con la linea de 1 px.
  El departamento sigue siendo un dato de la fila (la franja), no un grupo: no
  reordena ni agrupa personas.

## 16. Vista de dia del calendario

La vista de dia es el detalle de un solo dia: que hay en el, quien lo lleva y
en que estado. Es la tercera vista del calendario y se abre al pulsar un dia
de la rejilla mensual o de la semanal.

### Que entra

- El **dia completo**, con su fecha en texto: "Lunes 9 de noviembre de 2026".
- Las **tareas de ese dia**, sin recorte: titulo, persona, estado, proyecto y
  las fechas completas de la tarea.
- La **navegacion de dia**: anterior, siguiente y hoy.
- Los **dias no laborables** de esa fecha, con su motivo y su alcance.
- El aviso de **tareas sin fecha**, que no aparecen en ningun dia.
- La **edicion en linea**, con permiso de escritura: las horas se editan con
  doble clic, y el responsable y el estado van en desplegables.
- El **alta de tarea del dia**, con la fecha ya puesta.

### Que no entra

- El **desglose de horas del dia**: el motor reparte las horas de una tarea
  entre sus dias laborables, pero ese reparto no viaja en el feed del Gantt;
  verlo exigiria un endpoint nuevo.
- La **vista de fin de semana**: el fin de semana no tiene tareas ni carga, y
  el calendario entero lo deja vacio a proposito.
- Un **calendario por persona**: el color de la tarea ya dice quien la tiene.

### Decisiones de este bloque

- El dia se abre **pulsando el numero del dia** en la rejilla mensual o en la
  cabecera de la semanal, no pulsando cualquier punto de la celda: en la celda
  hay una lista que se desplaza y hay que poder hacerlo sin abrir nada.
- Al pulsarlo cambia la cabecera a "Dia" y el calendario muestra el dia entero.
- La edicion en linea y el alta son del mismo tipo que las del Tablero, con el
  mismo criterio de permiso: sin permiso de escritura en el proyecto, el dia se
  ve en solo lectura y avisa de ello.
- **Separacion entre departamentos**: mismo criterio que la vista semanal; la
  seccion de persona que abre un departamento nuevo lleva el borde superior de
  2 px en el borde fuerte.

## 17. Calendario laboral

El calendario de la planificacion dice cuando se trabaja. El calendario laboral
dice cuando no: que dias no laborables hay, a quien afectan y cuanta capacidad
se quitan.

### Que entra

- La **pestana de calendario laboral** de la configuracion, que es donde vive
  desde el §23. Es de lectura para cualquier rol y de escritura para el gerente.
- La **rejilla del mes** con los dias no laborables marcados por su alcance: en
  gris los globales, en ambar los de departamento y en morado los de persona.
- El **detalle del dia** con el festivo, su alcance, su jornada y las
  **tareas afectadas**: cuantas tareas cubren ese dia y estan asignadas a
  personas a las que el festivo aplica.
- El **cuadro de impacto en la capacidad semanal**: por persona y semana, la
  capacidad que habria sin el festivo, la capacidad efectiva, la diferencia y el
  motivo.
- El **alcance por persona**: un dia no laborable puede aplicar solo a una
  persona, como un permiso individual.

### Que no entra

- El **recalculo de asignaciones** al publicar un festivo: eso es motor, no
  pantalla, y va aparte.
- Los **veredictos discretos** (aprobaciones, incidencias de politica): son la
  politica de capacidad y van aparte.
- Un **calendario por persona**: la tabla ya dice a quien aplica cada festivo.

### Decisiones de este bloque

- El **alcance por persona** anade la columna `user_id` a `non_working_days`. El
  motor de capacidad deja de aplicar solo los dias globales y de departamento:
  aplica tambien los de la persona.
- Las **tareas afectadas** se cuentan sobre las tareas con persona asignada y
  con fechas, cuyo rango cubre el festivo, y solo cuando el festivo aplica a
  esa persona.
- El **impacto** se mide en la misma unidad que el motor, en centimas de hora,
  con su mismo redondeo. La capacidad sin festivo es la del horario vigente de
  esa semana por el factor de disponibilidad; la efectiva descuenta los dias no
  laborables que apliquen a esa persona.
- Solo se listan las filas con **diferencia**: lo que no se ve afectado no
  ocupa sitio.

## 18. Planificador de recursos

**Retirado.** La capacidad esta en una sola pantalla desde el §22: la matriz
con el detalle en un panel lateral y el arrastre con previsualizacion. Esta
seccion se conserva como registro de lo que se decidio entonces; lo que manda
es el §22.

La matriz de capacidad dice cuanto se ocupa cada persona. El planificador dice
lo mismo y, ademas, en que se ocupa: que tarea, en que proyecto y con cuanto
esfuerzo.

### Que entra

- La **pantalla global** del planificador, con tres vistas sobre el mismo rango
  de semanas.
- La **carga por tarea**: la matriz de persona y semana con las horas
  planificadas y el porcentaje de ocupacion, mas la tabla de asignaciones con
  las tareas de cada persona en cada semana.
- La **linea de tiempo por persona**: la misma matriz, pero cada celda lista las
  tareas de esa persona en esa semana.
- La **tabla de planificacion**: la misma matriz, pero cada celda muestra el
  reparto por proyecto.
- El **arrastre para reasignar**: arrastrar una tarea de una celda a la de otra
  persona le cambia el responsable.
- El color de la celda es el de la **sobrecarga** que ya usa la matriz de
  capacidad.

### Que no entra

- Las **tarjetas por persona**: repiten la ficha de la persona, que ya existe.
- Los **veredictos discretos** de capacidad: van aparte, con sus umbrales y sus
  aprobaciones.
- La **edicion de tareas** dentro del planificador: se edita desde la tarea.
- El **redimensionado** de tareas arrastrando sus bordes.
- Un planificador **por proyecto**: es global, como la matriz global.

### Decisiones de este bloque

- El planificador **no necesita backend nuevo**: la matriz viene de
  `/api/capacity` y las tareas de `/api/tasks`, que se amplia con un filtro de
  rango para no pedir una peticion por semana.
- El **arrastre** solo mueve el responsable de una tarea. Es la unica
  operacion que hace: el resto se cambia desde la tarea.
- Al soltar una tarea, la **matriz se recarga**: las horas se recalculan en el
  backend, no en el cliente.

## 19. Componentes comunes y textos visibles

Las pantallas repiten lo mismo: un texto "Cargando...", un bloque de error
copiado, una cabecera con titulo y subtitulo, un aviso de que algo ha ido
bien. Cada copia es una ocasion de que se queden desincronizadas. Este bloque
sustituye esas copias por cinco componentes que usan todas las vistas.

De paso se revisan las cadenas visibles: hay una decena de sitios donde falta
la tilde ("Matriz de ocupacion", "Todavia", "Titulo"), en una interfaz que por
lo demas si la lleva.

### Que entra

- **`AsyncState`**: los tres estados de una vista que carga datos.
  - Cargando: un esqueleto con la forma de la pantalla, no un texto suelto.
    Se anuncia con `role="status"` y `aria-live="polite"`, y respeta la
    preferencia de "reducir movimiento".
  - Error: `role="alert"`, el mensaje y un boton **Reintentar**.
  - Vacio: un texto y una accion.
- **`AlertBanner`**: el aviso en linea, con icono y accion opcional, en cuatro
  variantes (exito, aviso, info, error). Es el patron del **estado de una
  region**: un error de guardado, una validacion, un aviso con detalle. Se
  queda en la vista, donde se puede leer y donde puede llevar su accion.
- **`ToastHost`**: el aviso flotante de la aplicacion, con el store
  `stores/toast.js`. Es el patron de la **confirmacion**: la accion ha terminado
  y no hay nada que leer con detalle ("Tarea creada", "Fechas actualizadas").
  Reutiliza `AlertBanner` (mismo mapa de variantes, mismos iconos, mismos roles
  de accesibilidad), con sombra, abajo a la derecha. Va montado en `App.vue`:
  sobrevive al cambio de vista y existe tambien en el acceso.
- **`PageHeader`**: titulo, subtitulo y acciones, siempre en el mismo orden y con
  el mismo aspecto en todas las pantallas.
- **`SidePanel`**: el panel lateral de detalle, con `role="dialog"`,
  `aria-modal`, cierre con `Esc` y trampa de foco. El modal de desglose de la
  matriz de capacidad deja de estar hecho a mano y pasa a usar este componente.
  Admite un modo **no modal**, en el que el fondo se sigue viendo y se puede
  seguir usando: lo necesita la matriz de capacidad, donde las celdas tienen
  que recibir el arrastre de una tarea. Es el **unico** panel lateral que
  queda: el resto de dialogos (formularios, detalle de tarea, ficha de persona)
  pasan por `ModalDialog`.
- **`useDialog`**: el comportamiento de los dialogos (escucha de `Esc`, bloqueo
  del desplazamiento, trampa de foco y devolucion del foco) en un solo sitio.
  `ModalDialog` lo usa tambien, y de paso gana la trampa de foco que le
  faltaba.
- La **tilde en las cadenas visibles** del frontend y de los mensajes de error
  que ve el operario.
- **Las etiquetas no van en versalitas**: los rotulos, las cabeceras de tabla y
  las insignias se escriben en caja normal, sin `uppercase` ni `tracking`; la
  jerarquia la sostienen el peso (`font-semibold` en la etiqueta, `font-bold` en
  el titulo de seccion) y el color. Las cifras (KPI, horas, porcentajes,
  contadores y semanas) van con `tabular-nums`.

### Que no entra

- **El toast como sustituto del aviso en linea**: el error y el aviso con
  detalle se quedan en linea, donde el operario los puede leer y donde la accion
  apunta. El toast no los sustituye.
- **Los avisos que desaparecen solos cuando hay que entenderlos**: un `warning`
  o un `error` del toast no se autocierran; se cierran con la `x`.
- **Un segundo mapa de colores**: el toast es un `AlertBanner` flotante, no un
  componente con su propio estilo.
- **Los estados vacios propios de cada pantalla**: cada vista decide que
  escribe en su estado vacio; el componente solo aporta el hueco y la accion.
- **El panel lateral de la pantalla unificada de capacidad**: es de la fase 4.
  Aqui solo se prepara el componente.
- **La unificacion de rutas y el menu**: son de la fase 5, la de mayor riesgo.
- **Un sistema de diseno nuevo**: se mantienen el azul de Siemens y la paleta
  actual.
- **Los atajos de teclado** del prototipo: son de otra fase y se resuelven con
  el panel lateral.

### Decisiones de este bloque

1. **Dos papeles de aviso, un solo componente.** El toast flotante es la
   confirmacion de una accion terminada: se va sola y no exige leer un detalle.
   El banner en linea es el estado de una region: un error de guardado, una
   validacion, un aviso con detalle. Los dos son el mismo `AlertBanner`, con el
   mismo mapa de variantes, los mismos iconos y los mismos roles de
   accesibilidad; lo que cambia es donde se pintan y cuanto viven.
2. **El azul de Siemens se mantiene.** El prototipo usa teal (`#0f766e`) en el
   boton principal. Aqui manda el azul de la casa: `bg-siemens-900`. Los avisos
   usan la paleta estandar de Tailwind (verde, ambar, azul y rojo) para no
   mezclarse con el azul de marca.
3. **El esqueleto tiene la forma de la pantalla**, no una barra generica: una
   cabecera y las filas de la tabla o de la rejilla. Se puede cambiar entero
   con el slot `loading`.
4. **Cada componente se aplica en su propio commit**, con la suite en verde, y
   se puede revertir por separado.
5. **Los mensajes del backend tambien se acentuan.** El operario los ve igual
   que los de la interfaz, asi que la convencion es la misma: lo que se ve,
   lleva tilde. Lo que no se ve (comentarios, nombres de archivo, documentacion
   tecnica) sigue en ASCII. Tambien los datos de demostracion: el nombre de un
   proyecto y el titulo de una tarea salen en pantalla.
6. **Los componentes viven en `frontend/src/components/common/`**, con sus
   pruebas en `frontend/src/tests/`.
7. **Un fallo de operacion es un banner; un fallo de validacion no.** Cuando
   la accion falla ("no se ha podido guardar"), el mensaje va en un
   `AlertBanner` con icono, este donde este el formulario. Cuando el propio
   formulario avisa de que un campo no vale ("el titulo es obligatorio"), el
   mensaje se queda pegado al campo, en rojo y sin caja: son dos cosas
   distintas y el operario las distingue de un vistazo. Un fallo de operacion
   sale ademas como toast cuando su banner en linea puede no estar a la vista
   (decision 16).
8. **`PageHeader` no lleva migas.** El shell ya las pinta encima de la vista:
   meterlas tambien en el componente seria verlas dos veces. El componente
   aporta el titulo, el subtitulo y el hueco de acciones; las migas siguen
   siendo del shell.
9. **El `AsyncState` envuelve solo el contenido**, por debajo de la cabecera. La
   cabecera de la pantalla se ve mientras cargan los datos: si no, el operario
   pierde el titulo y las acciones en cada recarga.
10. **El esqueleto sale al cargar y al reintentar, no en cada refresco.** Un
    refresco por cambio de tarea no debe parpadear: cada vista decide cuando
    recargar de verdad y avisa con su propio boton de reintentar.
11. **El detalle se abre en un panel lateral, no en un modal centrado.** El
    desglose de una celda de la matriz deja de tapar la matriz: el panel entra
    desde la derecha y el operario sigue viendo la pantalla que lo ha
    producido. El panel es un dialogo (`role="dialog"`, `aria-modal`), asi que
    se cierra con Esc y el foco no se sale de el. En la matriz de capacidad el
    panel **no es modal**: la matriz se queda viva al lado, porque las celdas
    tienen que poder recibir el arrastre de una tarea.
12. **El comportamiento de los dialogos vive en un solo sitio.** `useDialog`
    se encarga de Esc, del bloqueo del desplazamiento, de la trampa de foco y
    de devolver el foco al elemento que abrio el dialogo. `ModalDialog` lo usa
    tambien, y de paso gana la trampa de foco que le faltaba.
13. **El toast vive en un store y en un host unico.** `stores/toast.js` es la
    pila de avisos; `ToastHost.vue` la pinta y va montado en `App.vue`, asi que
    sobrevive al cambio de vista y existe tambien en el acceso. Cuatro
    variantes, las mismas que el banner: `success`, `info`, `warning` y
    `error`.
14. **El exito y la info se van a los 4000 ms; el aviso y el error no.** Un
    `warning` o un `error` que hay que entender no puede desaparecer solo: se
    cierra con la `x`. Todos los avisos llevan cierre manual.
15. **Tres avisos a la vez y una clave por operacion.** Al entrar un cuarto se
    descarta el mas viejo. Un aviso con `key` **reemplaza** al anterior en vez
    de apilar: al arrastrar una barra en el Gantt sale uno por suelta, no una
    pila de "Fechas actualizadas".
16. **El error sale en linea y ademas en toast cuando el inline puede no estar
    a la vista.** El inline lleva el detalle y la accion ("Reintentar"); el
    toast lleva el resumen. Con el mismo texto en los dos, el lector de pantalla
    lo anunciaria dos veces. Hoy califican el guardado fallido del Gantt (el
    inline vive junto al diagrama, y la recarga que sigue al guardado lo
    borraba) y el rechazo del servidor al reasignar en la matriz de capacidad
    (el inline vive en la cabecera, sobre el contenedor con scroll donde ocurre
    el arrastre). El fallo al exportar el calendario `.ics` **no** califica: su
    aviso sale justo debajo del boton.
17. **El toast va por encima del dialogo.** El velo de `ModalDialog` es
    `fixed inset-0 z-50` y el host va con `z-[60]`: un aviso disparado desde un
    dialogo se ve. Abajo a la derecha, a 1 rem de la esquina; en movil, de ancho
    completo y pegado abajo. El contenedor es una region activa suave
    (`aria-live="polite"`), el toast no roba el foco y no tiene animacion de
    entrada.

## 20. Escala de carga e informes que no se piden dos veces

La matriz de capacidad enseña las horas de cada persona en cada semana, pero
hasta ahora solo decia si la semana estaba sobrecargada o no. El operario
tenia que dividir a mano para saber cuanto de la jornada se lleva. Ademas, en
el espacio global, la pantalla pedia los miembros de cada proyecto por
separado: una peticion por proyecto solo para poder pintar el panel de
detalle.

Este bloque introduce la escala de carga y quita esas peticiones de mas. Es la
fase 2 de la propuesta de interfaz, con el cierre de la correccion 6.5.

### Que entra

- **La escala de carga**, en `frontend/src/utils/load.js`, con su test
  unitario:
  - El uso es `horas / capacidad`, y los umbrales (50 %, 85 %, 100 %, 110 %)
    son constantes del modulo, no valores sueltos en las plantillas.
  - Seis estados: sin carga, libre, carga media, optimo, sobrecarga leve y
    sobrecarga alta.
  - **Capacidad desconocida** (`capacity` a null): la celda enseña las horas
    sin barra y sin estado. No se marca como libre ni como sobrecargada.
  - La sobrecarga lleva icono de triangulo ademas del color: nunca solo
    color.
- **Las celdas** de la matriz enseñan horas, capacidad, barra de uso e icono.
  Una celda sin horas muestra un punto, no un cero.
- **La fila de equipo**, al final de la tabla: el uso agregado por semana.
- **La cabecera de semana**: el numero de semana, el rango de fechas y la
  insignia de "Hoy" en la semana en curso.
- **La leyenda** de la escala, en una fila propia encima de la matriz, con los tres
  chips del resumen en la fila de arriba.
- **El informe de capacidad trae el perfil de cada persona**: su
  departamento, su puesto y los proyectos de los que es miembro. Con eso, la
  pantalla deja de pedir los miembros de cada proyecto por separado.
- **El panel de detalle filtra por persona en el servidor**, no en el
  cliente: se piden solo las tareas de esa persona en esa semana.

### Que no entra

- **Los modos de la celda** (horas, % de uso, proyectos): son de la fase 4, la
  que unifica la pantalla de capacidad. Aqui la celda enseña siempre las
  horas con su capacidad.
- **El eje de semanas continuo** y los filtros por proyecto, departamento y
  competencia: son de la fase 3, con sus cambios de API.
- **La insignia de festivo** en la cabecera de semana: necesita que la API
  devuelva los festivos de cada semana (cambio 7.4 de la propuesta), que es
  de la fase 3.
- **El arrastre de tareas** entre personas, con previsualizacion: es de la
  fase 4.
- **Los filtros y el estado en la URL**: son de la fase 3.
- **La fila de equipo no la calcula el backend**: es la suma de las horas y
  las capacidades que el backend ya devuelve. El motor sigue siendo el unico
  sitio donde se reparten las horas.

### Decisiones de este bloque

1. **La escala vive en un helper, no en las plantillas.** `load.js` decide el
   estado y devuelve las clases y las etiquetas. Las vistas pintan; no
   calculan. Asi la escala es la misma en la matriz y en el panel, y se puede
   probar sola.
2. **La capacidad desconocida no se inventa.** Si el backend no sabe la
   capacidad de una persona, la celda no la pinta de ninguna manera: se ve
   la cifra, pero sin barra y sin estado. Pinta "libre" cuando no se sabe si
   esta libre seria mentir.
3. **El perfil de la persona va en el informe, no en una peticion aparte.**
   Cada fila de la matriz lleva su departamento, su puesto y sus proyectos.
   Asi el espacio global deja de hacer una peticion por proyecto, y mas
   adelante se puede saber a quien se puede reasignar una tarea sin mirar
   otra pantalla.
4. **El filtro por persona va en SQL.** El backend ya filtraba por semana en
   SQL; faltaba el filtro por persona. El panel pide solo las tareas de esa
   persona en esa semana.
5. **La sobrecarga la sigue diciendo el backend.** La celda usa el mismo
   `capacity` que el backend usa para marcar la sobrecarga, de modo que el
   icono y el color no pueden contradecir al motor.
6. **El icono de sobrecarga es el del prototipo**: un triangulo de
   advertencia, dibujado con `AppIcon`, que ya sabe hacer iconos decorativos.
7. **La fila de equipo suma lo que el backend ya devolvio.** No recalcula
   horas ni capacidades: solo las agrega para enseñar el uso del conjunto.
   Las semanas en las que alguien no tiene capacidad definida se cuentan
   como capacidad desconocida, no como cero.

## 21. Eje de semanas continuo, filtros y estado en la URL

Hoy la matriz enseña solo las semanas en las que hay algo: si nadie tiene
tareas en la semana 52, esa columna no existe. El operario no ve el hueco, no
sabe que la semana esta libre y tiene que preguntar. Ademas, con las semanas
sueltas, no se puede pedir un periodo concreto ni compartir un enlace que
muestre lo mismo que ve el que lo envia.

Este bloque hace que el eje sea continuo (todas las semanas del rango, tengan
actividad o no), anade los filtros que faltan y deja el estado de la pantalla
en la URL. Es la fase 3 de la propuesta de interfaz.

### Que entra

- **El informe acepta un rango de semanas.** `GET /api/capacity` y
  `GET /api/projects/{id}/capacity` aceptan `from` y `to` con semanas ISO
  ("2026-W45") y devuelven todas las semanas del rango, tengan actividad o no.
  Es el cambio 7.1 de la propuesta.
- **Los filtros que faltan** (cambio 7.2 de la propuesta):
  - `project_id`: limita el informe a un proyecto de entre los visibles.
  - `skill_id` con `min_level`: limita las filas a las personas que tienen esa
    competencia con ese nivel o mas.
  - `department_id`: ya existia, y sigue significando lo mismo (los proyectos
    que gestiona ese departamento).
- **Los dias no laborables de cada semana** (cambio 7.4 de la propuesta): la
  semana del informe lleva `holidays: [{date, name, scope}]`, para que la
  cabecera pueda marcar los festivos.
- **La barra de filtros** de la matriz, como en el prototipo: proyecto,
  departamento y competencia con su nivel minimo.
- **La navegacion de rango**: anterior, "Hoy" y siguiente.
- **La insignia de festivo** en la cabecera de la semana.
- **El estado en la URL**: los filtros y el rango se leen de la URL al entrar y
  se escriben al cambiar, de modo que recargar la pagina no pierde nada y el
  enlace se puede compartir.
- **La cabecera de la tabla queda fija** al hacer scroll vertical, como la
  columna de personas, que ya lo estaba.

### Que no entra

- **Los modos de celda** (Horas / % de uso / Proyectos): son de la fase 4, que
  unifica la pantalla de capacidad.
- **El arrastre de tareas** con previsualizacion y el teclado: son de la fase 4.
- **El resumen en chips** (celdas sobrecargadas, huecos libres, uso medio): es de
  la fase 4.
- **La celda abierta en la URL**: va con el panel lateral definitivo, que es de
  la fase 4. En esta fase la celda abierta no sobrevive a la recarga.
- **La escala semana / mes**: el prototipo no la tiene, asi que no entra.
- **El panel, el resumen de proyecto y la vista de proyecto** no cambian de
  forma: siguen pidiendo el informe sin rango y viendo las semanas con
  actividad. El eje continuo es, de momento, cosa de la matriz.
- **La entrada por rol** (el tecnico aterriza en "Mi trabajo"): es de las fases
  5 y 6.
- **Los filtros no se guardan** en el navegador entre sesiones: solo viven en
  la URL.

### Decisiones de este bloque

1. **El backend obedece.** Si no llegan `from` y `to`, el informe sale como
   hasta ahora: las semanas con actividad. Asi el panel, el resumen de
   proyecto y el resto de consumidores no cambian de golpe.
2. **El rango por defecto lo decide el frontend**: la semana en curso y las
   ocho siguientes, nueve columnas. Es lo que dice la propuesta y lo que
   enseña el prototipo.
3. **Las flechas mueven el rango una semana**, no un periodo entero. El rango
   siempre son nueve semanas y va deslizando: "semana siguiente" es un clic.
   "Hoy" lo devuelve a la semana en curso.
4. **Cada semana del informe es un objeto** `{week, holidays}`. Es la forma que
   ya usa el informe de "Mi trabajo" y deja sitio a lo que crece en la fase 4.
   El motor sigue trabajando con las claves de semana: el cambio de forma es
   de la capa que habla con el frontend.
5. **La insignia de festivo solo enseña los dias globales.** La cabecera es de
   la matriz, no de una persona: un festivo de departamento o de persona no
   aplica a toda la columna. El texto es el nombre del festivo, y si es de
   medio dia se marca con "1/2". Si hay mas de un festivo en la semana, se
   enseño el primero y cuantos hay mas.
6. **El filtro por competencia filtra personas.** Solo salen en la matriz las
   que tienen esa competencia con ese nivel o mas; sus tareas se siguen
   imputando con normalidad.
7. **El filtro por departamento no cambia de significado.** Sigue siendo "los
   proyectos que gestiona ese departamento", que es lo que ya hacia y lo que
   dice el endpoint.
8. **El estado en la URL usa los nombres de la propuesta**: `?from=`, `?to=`,
   `?project=`, `?department=`, `?skill=` y `?level=`. Los de la API son mas
   explicitos (`project_id`, `skill_id`, `min_level`), pero el enlace se escribe
   a mano y se comparte.
9. **En la vista de un proyecto, el filtro de proyecto no se muestra**: ese
   proyecto ya es el filtro. Los demas filtros si.
10. **Con filtro de proyecto, el desglose es el de ese proyecto.** La celda
    cuenta las horas de una persona en un proyecto, asi que el panel tiene que
    enseñar las tareas de ese mismo proyecto. Si no, el panel contaria horas
    que la celda no tiene.
11. **Las dos semanas del rango van juntas.** Si llega una sola, es un 422: un
    rango a medias no significa nada.

### Decisiones cerradas

1. **Que significa el filtro de departamento.** Mantiene lo que ya hacia:
   limita los proyectos que gestiona ese departamento, no las personas. Se
   documenta en la ayuda del filtro.
2. **Cuantas semanas se ven por defecto.** Nueve: la semana en curso y las
   ocho siguientes, como en el prototipo.

## 22. Una sola pantalla de capacidad, con arrastre y previsualizacion

Hoy la capacidad esta partida en dos: la matriz (`CapacityMatrix.vue`) y el
planificador de recursos (`PlannerView.vue` con su `PlannerMatrix.vue`). Cada
una enseña una parte y el operario va y viene entre las dos. Ademas, reasignar
una tarea a otra persona se hace escribiendo en un desplegable, y si la persona
no es miembro del proyecto, el backend responde con un 422 despues de soltar.

Este bloque deja una sola pantalla de capacidad, con el detalle en un panel
lateral y el arrastre con previsualizacion. Es la fase 4 de la propuesta de
interfaz.

### Que entra

- **Una sola pantalla de capacidad.** La matriz actual es el sitio unico para
  ver la carga. Se borran `PlannerView.vue` y `PlannerMatrix.vue`, y su entrada
  del menu.
- **El selector de modo**, en la cabecera: Horas, % de uso y Proyectos. El modo
  cambia lo que se ve en la celda, no lo que se guarda.
- **La celda segun el modo**:
  - Horas: "36/40", barra de uso e icono si hay sobrecarga.
  - % de uso: "90 %" y debajo "36/40 h".
  - Proyectos: una etiqueta por proyecto, con sus horas.
- **El resumen en chips**, encima de la matriz: celdas sobrecargadas, huecos
  libres de 20 h o mas, y uso medio del equipo.
- **El panel lateral definitivo**, como en el prototipo: la cifra grande de
  horas, la pila de estado con su porcentaje, la barra, la nota, la lista de
  tareas con su selector de reasignacion, y el pie con "Nueva tarea esta
  semana" y "Ver en el Gantt".
- **El panel no tapa la matriz**: es una columna al lado, no un modal. Las
  celdas se pueden seguir pulsando y, sobre todo, reciben el arrastre.
- **El arrastre con previsualizacion**: al arrastrar una tarea del panel, todas
  las celdas de esa semana enseñan lo que pasaria al soltar:
  - La celda de origen enseña lo que quedaria sin esa tarea.
  - Los destinos no permitidos (quien no es miembro del proyecto de la tarea)
    se marcan antes de soltar, con rayado y sin aceptar el destino.
  - Los demas enseñan la carga resultante con la escala de colores.
- **La actualizacion optimista**: la matriz se actualiza al soltar y vuelve
  atras si la API falla, en vez de recargarlo todo.
- **La alternativa de teclado**: "Mayus + flecha arriba" y "Mayus + flecha
  abajo" sobre una tarea del panel la mueven a la persona anterior o a la
  siguiente. La reasignacion se puede hacer entera con teclado.
- **La celda abierta en la URL** (`?cell=persona-semana`): al recargar la
  pagina, el panel sigue abierto en la misma celda.

### Que no entra

- **El menu agrupado y las rutas unificadas**: son de la fase 5, la de mayor
  riesgo.
- **La pantalla de proyecto** (Resumen, Tablero, Miembros, Ajustes): es de la
  fase 6.
- **El movil y el menu en cajon**: son de la fase 6.
- **Los atajos de teclado globales** del prototipo: aqui solo entra el de mover
  una tarea.
- **La edicion de una tarea**: ya existe dentro del panel de detalle.
- **Los filtros y el rango**: son de la fase 3 y no cambian.

### Decisiones tomadas

1. **El reparto por proyecto de cada celda lo trae el informe.** El motor
   acumula el reparto por proyecto de cada persona y semana con el mismo
   criterio con el que reparte las horas, asi que los proyectos siempre suman
   las horas de la celda. El modo Proyectos no hace una peticion por celda.
2. **La linea de tiempo por persona se va con el planificador.** El detalle de
   una celda vive en el panel lateral, y el Gantt global ya cubre el reparto
   por proyecto.
3. **La previsualizacion usa las horas de la tarea en esa semana**, no las
   estimadas enteras: es lo que cuenta la celda, asi que lo que se previsualiza
   es exactamente lo que va a pasar.

## 23. Pantallas personales, panel, proyecto y calendario laboral integrado

Las cuatro pantallas que faltan de la propuesta (5.2 a 5.5) son hoy listas de
tablas: Mi trabajo es una tabla de semanas y otra de tareas, el Panel son
cuatro cifras sueltas, el resumen de proyecto son tres indicadores, y el
calendario laboral vive en una vista aparte a la que no se llega desde
Configuracion.

Este bloque las lleva al estado del prototipo. Es la fase 6 de la propuesta de
interfaz, la ultima antes del menu agrupado y las rutas unificadas (fase 5).

### Que entra

**Mi trabajo** (`views/MyWorkView.vue`)

- **Banner de sobrecarga**, uno por cada semana sobrecargada, con las horas y
  la capacidad de esa semana.
- **Grafico de barras de las proximas 8 semanas**, con la linea del 100 % de
  la capacidad, el icono de sobrecarga y la marca de "Hoy" y de festivo. El
  contenedor lleva `role="img"` y un `aria-label` que resume las cifras.
- **Tarjeta "Esta semana"**: horas, capacidad, barra y pila de estado.
- **Pestanas de tareas**: "Esta semana", "Proximas" y "Completadas".
- **Selector de estado por tarea**, para cambiar el estado sin salir de la
  pantalla.
- **Los festivos de cada semana**, que el backend ya calcula: hacen falta para
  la insignia de festivo del grafico.

**Panel** (`views/PanelView.vue`)

- **Cuatro indicadores clicables**, que llevan a la pantalla de origen: uso del
  equipo, personas con sobrecarga, proyectos activos y planificacion
  incompleta.
- **Uso del equipo por semana**, con la linea del 100 %.
- **Personas con sobrecarga**, agrupadas por persona, con su semana y su
  maximo.
- **Proyectos con mas carga**, con su barra.
- **Planificacion incompleta**: las tareas sin persona y las tareas sin fechas,
  con el motivo y una accion para resolverlas.

**Proyecto** (`views/ProjectSummaryView.vue`)

- **Cabecera** con nombre, estado, departamento y responsable.
- **Pestanas**: Resumen, Tablero, Miembros y Ajustes. Las cuatro vistas ya
  existen; aqui entran en la pantalla de resumen.
- **Accesos a "Ver su capacidad" y "Ver su Gantt"**.
- **Estado de las tareas**: barra segmentada y contadores por estado.
- **Horas del proyecto por semana**.
- **Equipo**, con el rol de cada persona en el proyecto.

**Configuracion** (`views/SettingsView.vue`)

- **Pestana "Calendario laboral"** al principio de la lista; el resto de las
  pestanas no cambia.
- **Lectura para cualquier rol**: quien no es gerente ve solo esta pestana y sin
  los controles de alta y baja.
- **Cuadricula mensual** con los tres alcances distinguibles (Global,
  Departamento, Persona) y el medio dia marcado con "1/2".
- **Panel de detalle del dia**: nombre, alcance, jornada, impacto por persona
  (antes h -> despues h) y el aviso de las tareas afectadas.
- **Alta de dia no laborable** desde la propia pestana.
- **Eliminacion con confirmacion**.

**Movil y menu en cajon**

- **Menu en cajon** por debajo de 640 px, con el boton de apertura en la
  cabecera y su `aria-expanded`.
- **Objetivos tactiles de 44 px** en los controles de la barra superior.
- **Tarjetas apiladas** en Mi trabajo y en el Panel.

### Que no entra

- **El menu agrupado y las rutas unificadas**: son de la fase 5, la de mayor
  riesgo. La fase 6 no cambia ninguna URL, salvo la entrada del calendario.
- **El Gantt global con filtro de proyecto**: "Ver su Gantt" del resumen del
  proyecto abre la global con filtro (`/gantt?project=<id>`), no una ruta del
  espacio del proyecto.
- **La edicion completa de una tarea**: el selector de estado cambia el estado
  y nada mas.
- **Los filtros y el rango de la matriz**: son de la fase 3 y no cambian.
- **La entrada por rol**: el tecnico sigue entrando por Mi trabajo y el gerente
  por Panel.
- **Alembic**: las migraciones caseras de `backend/migrations.py` siguen siendo
  el sistema; no se anade la dependencia.

### Decisiones tomadas

Del operario:

1. **El boton "Avisar a mi jefa" se retira.** No hay endpoint de notificacion y
   no lo hay en esta fase: el banner de sobrecarga informa y nada mas.
2. **El selector de estado de las tareas de Mi trabajo se implementa.** Cada
   tarea lleva un desplegable que la mueve de estado con el
   `PATCH /api/tasks/{id}` de siempre.
3. **El calendario laboral vive en un solo sitio**: la primera pestana de la
   configuracion. La ruta `/work-calendar` redirige ahi, de modo que los
   enlaces antiguos siguen funcionando.

Del agente:

4. **La ventana por defecto son nueve semanas**, la en curso y las ocho
   siguientes, en `/api/my-work` y en `/api/panel`: la misma que muestra por
   defecto la matriz, para que las tres vistas hablen de las mismas semanas.
   Los dos endpoints aceptan `from` y `to`, y rechazan con 422 un rango a medias.
5. **La planificacion incompleta se resuelve desde el tablero**: el enlace
   "Resolver" lleva a `/projects/{id}/kanban`, que lista todas las tareas del
   proyecto, incluidas las que no tienen persona y las que no tienen fechas.
6. **"Ver su Gantt" abre el Gantt del proyecto** (`/projects/{id}/gantt`). El
   Gantt global con filtro de proyecto es de la fase 5.
7. **Se mantiene la pestana "Miembros"** de la configuracion. El prototipo no
   la trae, pero quitarla perderia funcionalidad.
8. **Las horas por semana de la pantalla de proyecto se suman en el frontend**,
   con lo que da el motor, que es el mismo criterio que ya usa el informe de
   carga por proyecto.
9. **El calendario laboral se lee desde cualquier rol y solo lo escribe el
   gerente.** Antes de mudarse de sitio, la tabla de festivos era visible para
   todos y solo el gerente podia darlos de alta o quitarlos; ese reparto se
   conserva: quien no es gerente ve la pestana del calendario y nada mas, sin
   el formulario ni los botones de alta y baja.
10. **La ruta `/work-calendar` sigue en el menu** y lleva a la pestana del
    calendario dentro de la configuracion, que es la que queda marcada como
    vista abierta.

## 24. Dos menus: el global y el del proyecto

La navegacion tiene dos arboles y dos menus. Las vistas globales (`/panel`,
`/my-work`, `/projects`, `/capacity`, `/gantt`, `/calendar`, `/activity`,
`/departments`, `/people`, `/configuration`) y las del proyecto (`/projects/:id`,
`/projects/:id/capacity`, `/projects/:id/gantt`, `/projects/:id/calendar`,
`/projects/:id/activity`, `/projects/:id/kanban`, `/projects/:id/tasks`,
`/projects/:id/members`, `/projects/:id/settings`) se muestran en menus
distintos segun donde se este. El proyecto es un **espacio** con su propio
menu, su propia cabecera y su propio bloque de migas.

Lo que decide cual de los dos se ve es una sola cosa: **la ruta de la pagina
del proyecto**. Sale del parametro de la ruta (`/projects/:id/...`): si la ruta
lleva proyecto, se ve el menu de proyecto; si no, el global. El filtro de la
query (`?project=`) no decide nada de eso: es un filtro que las vistas globales
de planificacion se aplican a si mismas, sin cambiar el menu, la cabecera ni las
migas. Es el criterio de la maqueta (`demo/coreplanner-demo.html`, con
`GLOBAL_NAV` y `PROJECT_NAV`) y del competidor que mas se ha estudiado
(`docs/openproject/analisis-openproject.md`).

### Que entra

**Los dos menus**

- **Menu global**, con cuatro grupos y sin proyecto delante:

  | Grupo | Vistas |
  | --- | --- |
  | Mi espacio | Panel, Mi trabajo |
  | Planificacion | Capacidad, Gantt, Calendario |
  | Organizacion | Proyectos, Personas, Departamentos |
  | Administracion | Configuracion (solo gerente) |

- **Menu de proyecto**, con dos grupos:

  | Grupo | Vistas |
  | --- | --- |
  | Planificacion y ejecucion | Resumen, Capacidad, Gantt, Calendario, Tablero, Lista |
  | Gestion y equipo | Miembros, Ajustes, Actividad |

- **Que menu se ve lo decide la ruta del proyecto**: si la ruta lleva
  proyecto, el de proyecto; si no, el global.
- **El menu global solo aparece sin proyecto**, asi que sus enlaces nunca
  llevan proyecto. El filtro `?project=` no viaja con ningun enlace del menu.
- **El menu de proyecto lleva el proyecto en cada enlace**, en el parametro de
  la ruta: `/projects/1/capacity`, `/projects/1/gantt`, `/projects/1/calendar`,
  `/projects/1/activity`, `/projects/1/kanban`, `/projects/1/tasks`,
  `/projects/1/members` y `/projects/1/settings`.
- **El calendario laboral sigue sin ser un item del menu**: ya vive en la
  primera pestana de la configuracion (§23), asi que el menu solo lleva a ella.
- **El menu no decide quien ve que**: lo decide el rol de empresa, igual que
  hasta ahora. El grupo de Administracion es el unico que se esconde.

**La cabecera del menu**

- Con proyecto delante, dice **Proyecto**, el nombre del proyecto y su
  departamento.
- Sin proyecto, dice **Espacio Global**, **Toda la organizacion** y
  **Consolidado de todos los proyectos**.

**El boton "Volver a vista global"**

- Al final del menu de proyecto hay un boton que vuelve al espacio global: a la
  homologa global de la vista que se esta viendo, sin filtro (`/capacity`,
  `/gantt`, `/calendar` o `/activity` segun la vista), o al panel cuando la
  vista no es de planificacion.

**Las migas de pan**

- En el espacio de proyecto: **departamento / proyecto / vista**.
- En el espacio global: solo la **vista**.

**Las rutas**

- **Las vistas de planificacion viven en los dos espacios**: `/capacity`,
  `/gantt`, `/calendar` y `/activity` en el global, con el filtro opcional
  `?project=<id>`, y `/projects/:id/capacity`, `/projects/:id/gantt`,
  `/projects/:id/calendar` y `/projects/:id/activity` en el del proyecto. Son
  las mismas vistas montadas en las dos rutas: en el espacio del proyecto el
  proyecto lo da la ruta, y el menu de proyecto es quien genera esos enlaces.
- **No hay redirecciones entre los dos**: `/projects/:id/capacity` y compania
  son rutas reales de la vista, no un salto a la global con filtro. Un enlace
  guardado de una u otra forma sigue valiendo.
- **En la URL el parametro se llama `project`; en la API, `project_id`.** Es
  el mismo filtro con dos nombres, uno para quien navega y otro para quien
  llama: el filtro por proyecto de la matriz ya usa `project_id`.
- **Las demas rutas del proyecto se quedan**: `/projects/:id` (resumen),
  `/projects/:id/kanban`, `/projects/:id/tasks`, `/projects/:id/members` y
  `/projects/:id/settings`.
- **`/` redirige segun el rol** y **`/work-calendar` sigue redirigiendo** al
  calendario laboral de la configuracion.

**La cabecera de la pagina**

- **No hay selector de proyecto en la cabecera.** El filtro `?project=` lo
  escribe cada vista de planificacion global con su propio control
  (el desplegable "Proyecto" de la matriz y el filtro "Proyecto" del
  calendario), y no se ve en el espacio del proyecto: alli el proyecto ya
  viene de la ruta.
- **La pila de estado del proyecto y el boton "Nueva Tarea"** aparecen cuando
  la ruta lleva proyecto: en su pagina o en cualquiera de sus vistas.

**El backend**

- No cambia. **`GET /api/gantt` admite `project_id`**, **`GET /api/capacity` ya
  lo admitia**, el calendario se monta con el feed del Gantt y hereda el filtro,
  y los endpoints por proyecto (`/api/projects/:id/...`) siguen atendiendo al
  proyecto que lleva la ruta.

**Lo que se simplifica**

- `frontend/src/utils/navigation.js`: dos catalogos de secciones,
  `GLOBAL_SECTIONS` y `PROJECT_SECTIONS`. Cada entrada del menu de proyecto
  lleva el proyecto en la ruta (`projectIn: 'params'`).
- `frontend/src/components/AppShell.vue`: el proyecto abierto sale solo de la
  ruta (`route.params.id`), y de ahi salen el menu, las migas y el boton de
  vuelta.
- `frontend/src/composables/useProyectoFiltro.js`: el identificador que filtra
  cada vista de planificacion, `route.params.id ?? route.query.project ?? ''`.
  En el espacio del proyecto lo da la ruta; en el global, el filtro de la URL.
- **El desplegable "Proyecto" de la matriz y el filtro "Proyecto" del
  calendario se ocultan en el espacio del proyecto**: alli el proyecto ya viene
  de la ruta, y un control mas no cambiaria nada.

### Que no entra

- **La exportacion `.ics`**, que sigue pendiente.
- **La edicion de una tarea**: el selector de estado y el alta siguen siendo lo
  unico que se puede cambiar de una tarea.
- **Los demas filtros de la matriz**: departamento, competencia, escala, modo,
  rango y celda abierta no cambian de sitio ni de nombre.
- **Las mejoras estructurales pendientes de decidir**: ninguna. CI, LICENSE (MIT),
  limite de intentos del login y el N+1 del directorio de personas estan
  resueltos: el CI pasa la bateria en cada push, el repo esta bajo MIT, el
  login bloquea con 429 tras cinco intentos fallidos en quince minutos, y el
  directorio carga con una sola consulta con `OUTER JOIN`, fijado con un test
  que cuenta las consultas.
- **La notificacion "Avisar a mi jefa"**, que se decidio retirar en el §23.
- **La API de tareas, de proyectos y de personas**: no cambian. Esto es de
  navegacion, no de datos.
- **Los permisos por proyecto**: el filtro `?project=` no abre proyectos que no
  se ven; el backend responde 404 y el frontend no los pide.
- **La pantalla unica de capacidad** con su panel lateral y su arrastre (§22),
  **la escala de carga** (§20), **el eje de semanas continuo** (§21), **las
  pantallas personales** (§23) y **los componentes comunes**: nada de eso se
  toca.

### Decisiones tomadas

1. **La ruta del proyecto es la unica fuente de verdad del espacio**. En
   `AppShell.vue`, `route.params.id` decide el menu que se ve, las migas, la
   cabecera y el boton de vuelta; `?project=` no cambia ninguno de los cuatro.
   El filtro que cada vista de planificacion aplica a si misma lo resuelve
   `useProyectoFiltro()`: la ruta si hay, el filtro de la URL si no.
2. **Los enlaces del menu de proyecto llevan el proyecto en la ruta**:
   `/projects/:id/capacity`, `/projects/:id/gantt`, `/projects/:id/calendar`,
   `/projects/:id/activity`, `/projects/:id/kanban`, `/projects/:id/tasks`,
   `/projects/:id/members` y `/projects/:id/settings`. Ningun enlace del menu
   global lleva proyecto ni filtro, porque sin proyecto no hay filtro que
   llevar.
3. **Las vistas de planificacion montan dos rutas cada una**: la global, con
   el filtro opcional, y la del proyecto, con el proyecto en la ruta. No hay
   redirecciones entre las dos, de modo que un enlace guardado de cualquiera de
   las dos formas sigue valiendo.
4. **El calendario laboral se queda en `/configuration?tab=calendar`**. Las
   siete pestanas de la configuracion se comportan igual y no hay que tocar lo
   ya verificado en la fase 6.
5. **El filtro de proyecto se controla desde la vista, no desde la cabecera**.
   La matriz lleva su desplegable "Proyecto" en la barra de filtros y el
   calendario su filtro "Proyecto"; la cabecera no tiene selector. En el
   espacio del proyecto ambos se ocultan, porque el proyecto ya viene de la
   ruta.
6. **El boton de vuelta lleva a la homologa global sin filtro**: desde
   `/projects/:id/capacity` a `/capacity`, y asi para Gantt, Calendario y
   Actividad; desde las demas vistas del proyecto, al panel.
7. **El enlace de la vista que ya esta abierta conserva su estado entero**,
   para que el rango, el modo o la celda abierta no se pierdan.

El nombre del parametro en la URL es `project` y en la API `project_id`. Es el
mismo filtro con dos nombres: el que ve quien navega y el que usa la llamada.

## 25. Bitacora de actividad

La aplicacion deja constancia de **que ha pasado y quien lo ha hecho**. Es el
patron N4 del analisis competitivo (`docs/analisis-competitivo.md`, "bitacora de
cambios append-only") y la vista "Actividad" de la maqueta
(`demo/coreplanner-demo.html`), que la tiene en las dos formas: global y de
proyecto.

La bitacora es un registro **append-only**: las entradas se anaden y no se
borran ni se editan. No hay ni deshacer ni rehacer: se registra lo que paso, no
se controla.

### Que entra

**La tabla `activity_log`**

| Campo | Que guarda |
| --- | --- |
| `id` | identificador de la entrada |
| `actor_id` | quien lo hizo (usuarios) |
| `action` | que paso: `task.created`, `task.moved`, `member.added`, `project.updated`... |
| `entity_type` | sobre que tipo de cosa: `task`, `member`, `project` |
| `entity_id` | el identificador de esa cosa |
| `project_id` | el proyecto al que pertenece, **no nulo** |
| `payload` | JSON con el detalle de lo que cambio |
| `created_at` | cuando |

Todo lo que se registra cuelga de un proyecto, asi que `project_id` no puede ser
nulo. La tabla se crea sola con `create_all`: es nueva, no hace falta migracion.

**Lo que se registra**

- **Tareas**: `task.created`, `task.updated`, `task.moved` y `task.deleted`.
- **Equipo**: `member.added`, `member.removed` y `member.role_changed`.
- **Ajustes del proyecto**: `project.updated`.

**Lo que no se registra**: las lecturas y el alta de proyecto.

**Como se registra**

- **No hay middleware ni interceptor**: el registro se escribe desde los
  servicios que ya mutan datos, con una funcion explicita
  `log_activity(session, actor, action, entity_type, entity_id, project_id,
  payload)`. Los servicios de tareas y de configuracion reciben ahora el actor.
- **El registro va en el mismo commit que el cambio**, de modo que la accion y su
  efecto se guardan o se pierden juntos.
- **El `payload` guarda una foto del momento**: el titulo de la tarea, el nombre
  de la persona y los estados de origen y destino. Si la tarea se renombra
  depois, la bitacora sigue diciendo como se llamaba entonces. El nombre de
  quien actua y el del proyecto si se resuelven en vivo, al leer.

**El endpoint**

- `GET /api/activity` devuelve `items`, `total`, `limit` y `offset`, ordenado de
  mas reciente a mas antigua.
- Admite `?project_id=`: sin el, sale lo de **todos los proyectos visibles**;
  con el, solo ese, y si no esta entre los que se ven responde **404**, igual
  que `/api/capacity`.
- Admite `?actor_id=` (la persona que hizo el cambio) y `?action=` (el prefijo
  de la accion). Ambos se combinan con el filtro de proyecto en **AND** y se
  filtran en el servidor, porque la bitacora esta paginada: filtrar en el
  cliente solo filtraria la pagina cargada. `action` es prefijo, no igualdad:
  el checklist son cuatro acciones que comparten `task.checklist_item`
  (`_added`, `_updated`, `_done`, `_removed`), y el prefijo las trae a las
  cuatro. Un `actor_id` que no existe no da error: devuelve la lista vacia.
- `limit` es 50 por defecto y 200 como maximo; la paginacion va por `offset`.

**La vista**

- **La misma pantalla en los dos espacios**: `/activity` en el global, con el
  filtro opcional `?project=`, y `/projects/:id/activity` en el del proyecto,
  igual que `CapacityMatrix.vue`, `GanttView.vue` y `CalendarView.vue`. El
  filtro lo resuelve `useProyectoFiltro()`: la ruta en el espacio del
  proyecto, el filtro de la URL en el global.
- Cada entrada dice **quien**, **que hizo**, **sobre que** y **cuando**. El
  tiempo va en relativo ("hace 10 min", "hace 2 h", "hace 3 d") y la fecha
  completa va en el `title`.
- En la vista global cada entrada lleva el nombre de su proyecto; con filtro o
  en el espacio del proyecto no lo lleva, porque es redundante.
- **Tres filtros en la cabecera**, en la URL, que se combinan en AND:
  - `?persona=`: la persona que **hizo** el cambio (`actor_id`), no la que
    lleva la tarea.
  - `?project=`: el proyecto, que ya vivia en la ruta o en la URL.
  - `?tipo=`: el tipo de evento, que va a la API como `action` con el prefijo
    (`task.created`, `task.updated`, `task.moved`, `task.checklist_item`,
    `task.commented`).
  El estado de los filtros es la URL, como en las demas vistas: volver atras
  del navegador desanda el filtro.
- El menu tiene la entrada en los dos arboles: en el **global**, en el grupo
  *Organizacion*; en el **de proyecto**, en el grupo *Gestion y equipo*, con
  `projectIn: 'params'`, como Capacidad, Gantt y Calendario: el proyecto va en
  la ruta.

### Que no entra

- **Revertir o deshacer** una accion desde la bitacora.
- **La exportacion** de la bitacora.
- **Instrumentar las lecturas**: abrir una pantalla no deja rastro.
- **El alta de proyecto**, que no estaba en la lista de puntos de registro.
- **La edicion de una tarea** como pantalla: la bitacora registra los cambios,
  pero el alta y el cambio de estado siguen siendo lo unico que se puede cambiar
  de una tarea (§24).

### Decisiones tomadas

1. **El registro es explicito, no automatico**. Se escribe desde los servicios
   que ya mutan datos, no desde un middleware: asi se ve exactamente que puntos
   de la aplicacion dejan rastro, y leer no deja ninguno.
2. **El actor viaja hasta el servicio**. `create_task`, `update_task`,
   `delete_task`, `update_project`, `add_project_member`,
   `remove_project_member` y `update_project_member_role` reciben el actor, y el
   endpoint se lo pasa.
3. **Un cambio de estado es `task.moved`**, no `task.updated`: el payload lleva
   `from` y `to`. El resto de ediciones son `task.updated`, con los campos que
   cambiaron.
4. **El `payload` es una foto del momento**, con el nombre de la entidad. El
   nombre de quien actua y el del proyecto se resuelven al leer, porque son los
   que-interesta tener al dia.
5. **Los permisos son los de `capacity.read` por proyecto**, replicando el
   criterio de `/api/capacity`: los proyectos visibles y 404 con `project_id`,
   no 403.
6. **La paginacion va por `limit` y `offset`**, que es lo que ya usaba la API, y
   el total sale en la misma respuesta.
7. **Una sola vista** para las dos lecturas: la diferencia entre global y de
   proyecto es el filtro de la URL y el nombre del proyecto en cada entrada.
8. **Los filtros se aplican en el servidor**: la bitacora esta paginada, asi
   que `actor_id` y `action` son condiciones de la consulta, no recorte en el
   cliente. `action` es prefijo para que las cuatro acciones del checklist
   caigan bajo una sola opcion del filtro.

## 26. Detalle de una tarea: descripcion, comentarios y checklist

Una tarea no es solo una fila con un titulo. Tiene una descripcion, una lista de
comprobacion, comentarios y su propio historico. Todo eso vive en un panel de
detalle que se abre desde la tarjeta del Tablero, que es donde se gestionan las
tareas de verdad: hasta ahora, editar una tarea solo era posible desde
Capacidad, haciendo clic en una celda y luego en la tarea.

### Que entra

**La descripcion**

- Columna `tasks.description`: texto largo y opcional. La mayoria de las tareas
  no la lleva.
- Se edita en el panel y se guarda con el `PATCH /api/tasks/{id}` de siempre.
- Entra en la bitacora como `task.updated`, con el valor anterior y el nuevo.

**Los comentarios**

- Tabla `task_comments`: id, task_id, author_id, body, created_at.
- **Solo se anaden y se leen**: un comentario no se edita ni se borra. Es lo que
  se dijo en su momento, y la bitacora ya guarda el historial.
- `POST /api/tasks/{id}/comments` y `GET /api/tasks/{id}/comments`.

**La lista de comprobacion**

- Tabla `task_checklist_items`: id, task_id, label, done, position, created_at.
- Es **plana**: cada punto es una linea de la tarea, no una tarea con sus
  propias dependencias.
- `GET`, `POST`, `PATCH` y `DELETE` en `/api/tasks/{id}/checklist`.

**El permiso**

- **Es el de `PATCH /api/tasks/{id}`**: quien puede editar la tarea puede
  comentar y tocar su checklist.
- **Leer** (los comentarios, el checklist y el historico) es `capacity.read` del
  proyecto de la tarea. Quien solo puede ver, ve.

**La bitacora**

- Acciones nuevas: `task.commented`, `task.checklist_item_added`,
  `task.checklist_item_done`, `task.checklist_item_updated` y
  `task.checklist_item_removed`.
- **`GET /api/activity` admite `entity_type` y `entity_id`**: el historico de una
  tarea sale filtrado. El permiso sigue siendo el del proyecto de esa entidad:
  una tarea de un proyecto que no se ve responde 404, como el resto.

**El panel**

- `TaskDetailDialog.vue`, sobre `ModalDialog`.
- **Se abre desde la tarjeta del Tablero con un clic fuera del desplegable de
  estado**. El desplegable se queda donde esta, para el cambio rapido sin
  abrir nada. Un arrastre no abre el panel.
- Secciones: los campos de la tarea, la descripcion, la lista de comprobacion,
  los comentarios, la actividad y el boton de eliminar.
- **La actividad se refresca sola con cada accion**: lo que se hace desde el
  panel se ve en su propio historico, sin recargar la pagina.
- El boton de eliminar pide confirmacion antes de borrar, y al borrar se van
  tambien los comentarios y la lista de la tarea.

### Que no entra

- **Editar o borrar un comentario ya puesto**.
- **Adjuntos, menciones y notificaciones**.
- **Subtareas de verdad**: el checklist es una lista plana, no tareas
  independientes con fecha, responsable ni horas.
- **Prioridad y etiquetas**.
- **Un historial de la tarea que se mantenga aparte**: el historico sale de la
  bitacora filtrada por la tarea, que ya existe.
- **El panel desde Capacidad**: el componente es el mismo y alli ya esta el
  formulario de edicion, asi que el desglose de una celda no cambia.

### Decisiones tomadas

1. **El panel se abre desde la tarjeta del Tablero**, no desde el desplegable
   de estado. El desplegable se queda para el cambio rapido y el panel para
   todo lo demas.
2. **Un arrastre no abre el panel**: si el puntero se ha movido, el gesto es un
   arrastre y no un clic, por mucho que la tarjeta vuelva a su columna.
3. **El detalle es un componente aparte** (`TaskDetailDialog.vue`), no un trozo
   del Tablero: asi el mismo detalle puede abrirse desde donde haga falta.
4. **Los comentarios y el checklist se escriben con `task.write`**, el mismo
   permiso que protege `PATCH /api/tasks/{id}`. Leerlos es `capacity.read`.
5. **Un comentario no se edita ni se borra**: es una foto del momento, como las
   entradas de la bitacora.
6. **Marcar y desmarcar un punto son la misma accion** (`task.checklist_item_done`),
   con el estado al que se deja en el payload.
7. **La lista es plana y lleva su orden** (`position`): no hay subtareas, solo
   lineas de la tarea en el orden en que se han puesto.
8. **El historico de la tarea sale de la bitacora**, filtrada por
   `entity_type=task` y `entity_id`. No hay un segundo historial que mantener.
9. **El boton de eliminar pide confirmacion**: borrar una tarea no tiene
   vuelta atras, porque se van con ella sus comentarios y su lista.

## 27. Vista de lista de tareas del proyecto

El Tablero enseña el reparto por estado y el Gantt enseña el calendario. Faltaba la
tercera forma de mirar las tareas del proyecto: en fila, con su responsable, su
estado, sus fechas, sus horas y el progreso de su lista de comprobacion.

Es una **vista del proyecto**, como el Tablero: el proyecto va en la ruta. No es una
vista global con filtro, asi que no entra en el menu global.

### Que entra

**La ruta y el menu**

- `frontend/src/views/TaskListView.vue`, ruta `/projects/:id/tasks`, nombre `task-list`.
- Entrada "Lista" en `PROJECT_SECTIONS`, grupo "Planificacion y ejecucion", junto a
  Tablero, con `projectIn: 'params'`.
- Tambien es una pestaña del resumen del proyecto, para que el camino sea el mismo
  desde los dos sitios.
- Icono `list` en `AppIcon.vue`.

**La tabla**

- Columnas: Titulo, Asignado, Estado, Inicio → Fin, Horas y Checklist.
- El checklist sale como "x/y hechos" solo si la tarea tiene puntos. Si no tiene, la
  celda se queda vacia.
- El responsable lo trae el backend (`assigned_name`), no la lista de miembros del
  proyecto: una tarea puede quedar asignada a alguien que ya no es miembro.

**El orden**

- Clic en la cabecera de una columna: ordena por ella de forma ascendente. Un
  segundo clic invierte el sentido. Al cambiar de columna, el orden empieza de
  nuevo en ascendente.
- Por defecto se ordena por **fecha de inicio ascendente**.
- Lo que no tiene valor (una tarea sin fecha) se queda al final en los dos sentidos.

**Los filtros**

- Dos selects encima de la tabla, al estilo de los de la matriz de capacidad:
  **Estado** (los cuatro estados del Tablero) y **Persona**.
- Se combinan, y el encabezado dice cuanto se esta enseñando ("3 de 6 tareas").

**El detalle**

- Un clic en la fila abre `TaskDetailDialog.vue`: **el mismo detalle del §26**, con sus
  campos, su descripcion, su checklist, sus comentarios y su actividad. Mismas props
  (`task-id`, `can-edit`).
- El boton "Nueva Tarea" no se repite: lo pone el armazon.

**El backend**

- `GET /api/projects/{id}/tasks` ya existia. Se ha enriquecido `TaskOut` con
  `assigned_name`, `checklist_total` y `checklist_done`.
- El progreso del checklist se calcula con **una consulta agrupada** para todas las
  tareas de la respuesta, no una por tarea. Lo mismo con los nombres de los
  responsables.
- Sirve para el listado del proyecto y para el global (`GET /api/tasks`).

**Solo lectura**

- `canEdit` sale del mismo sitio que en el Tablero: el proyecto tiene que estar
  entre los editables de quien entra. Quien solo puede ver ve la tabla y abre el
  panel, pero dentro no puede tocar nada.

### Que no entra

- **Paginacion**: hoy ningun proyecto llega a necesitarla (el mayor tiene 6 tareas).
- **Exportar a CSV o Excel**.
- **Columnas configurables**.
- **Vista guardada** (recordar como se ordenaba y que filtros me llevo).
- **Editar desde la tabla**: los cambios se hacen desde el panel.

### Decisiones tomadas

1. **Es una vista del proyecto, no una vista global con filtro**: por eso la ruta
   lleva el id del proyecto y la entrada va en el menu del proyecto
   (`projectIn: 'params'`), no en el global.
2. **El icono `list` es propio**: `AppIcon` lo dibuja con el icono `list` de lucide,
   distinto del `columns` que usa el Tablero.
3. **El orden por defecto es por fecha de inicio**: es la columna por la que se
   planifica. Titulo y responsable se ordenan de forma alfabetica.
4. **Clic en la cabecera ordena ascendente y otro clic invierte**: al cambiar de
   columna se empieza de nuevo en ascendente, para no dejar una columna al reves sin
   querer.
5. **Lo que no tiene valor se queda siempre al final**: una tarea sin fecha no
   desaparece ni sube al principio al invertir el orden.
6. **El progreso del checklist lo calcula el backend**: el frontend solo pinta
   "x/y hechos". Una consulta agrupada, no una por tarea.
7. **El responsable tambien viene del backend**: una tarea puede estar asignada a
   alguien que ya no es miembro del proyecto, y ese nombre tiene que seguir vieto.
8. **El filtro de personas se arma con los miembros y con las tareas**: si una
   tarea esta asignada a alguien que no es miembro, ese nombre tambien sale.
9. **El panel es el del §26, sin tocar**: la lista no duplica la logica de edicion.
10. **Los filtros son de la vista, no de la URL**: no se guardan ni se comparten.
    Eso queda para una vista guardada, que no entra.

## 28. Ambito de departamentos y desglose por departamento

El listado de departamentos no miraba el ambito de quien entraba: `GET /api/departments`
devolvia los tres departamentos a cualquiera con un token. Un jefe de area veia los
departamentos de los demas con sus responsables, sin tener nada que hacer ahi. El
panel global tampoco descentraba los departamentos: daba un numero agregado y punto.

### Que entra

**El listado acotado**

- `GET /api/departments` resuelve el ambito con `resolve_scope()` y filtra por
  `scope.department_id`, igual que hace `list_visible_users()` con las personas.
- El gerente y el administrador global ven todos. El resto ve solo el suyo. Quien no
  tiene departamento asignado no ve ninguno: la lista sale vacia, no da error.
- La escritura no se toca: `POST` y `PATCH` de departamentos siguen exigiendo gerente.

**El filtro de departamento de la capacidad**

- El backend ya aceptaba `department_id` en `GET /api/capacity`; lo que faltaba era
  acotar la lista del desplegable y decidir cuando esconderlo.
- El desplegable lista los departamentos visibles de quien entra y deja la matriz en
  el equipo de ese departamento. Por defecto, "Todos los departamentos".
- Con una sola opcion el desplegable no se muestra: no hay nada que elegir y solo
  ocupa sitio.
- Si una URL guardada lleva un departamento que ya no se ve, el filtro se cae de la
  URL y la matriz vuelve a enseñar lo visible, en vez de quedarse vacia sin explicacion.

**El desglose del panel**

- `PanelOut` gana `by_department`: una entrada por departamento visible con sus
  proyectos activos, sus personas con sobrecarga y el uso de su equipo.
- Cada departamento se mide con **su propio grupo de proyectos** y con el mismo
  calculo que el agregado global (semana de referencia, horas planificadas frente a
  capacidad, sobrecargas). No es el informe global repartido: cada equipo se mide
  con su gente.
- Un proyecto sin departamento no entra en ningun grupo: no hay contra que medirlo.
- En `PanelView.vue` es una tabla debajo de las cuatro tarjetas. Solo se muestra con
  mas de un departamento: con uno solo seria redundante con las tarjetas de arriba.

### Que no entra

- **Un desglose por persona**: el panel ya dice quien se pasa y cuanto.
- **Series por departamento**: el desglose es de la semana de referencia, no de todo el
  periodo.
- **Filtros en el panel**: el desglose es de lectura, no un selector mas.
- **Comparar departamentos entre si**: la tabla no ordena ni rankea areas.

### Decisiones tomadas

1. **El filtro por `department_id` se queda en la URL**: es un filtro mas de la matriz,
   y el resto de filtros ya viajan con ella.
2. **Con una sola opcion el desplegable se esconde**: es lo menos forzado. Un jefe de
   area ve su equipo entero en la matriz, sin un selector que no puede usar.
3. **La URL guardada se limpia sola**: un filtro que ya no se puede aplicar se quita,
   en vez de dejar la pantalla vacia sin decir por que.
4. **Cada departamento se mide con sus proyectos**: el uso de un equipo no se reparte
   desde el informe global. Una persona que trabaja en dos departamentos cuenta en
   los dos, con su capacidad completa en cada uno.
5. **El desglose es del gerente, en la practica**: se muestra con mas de un
   departamento visible, que solo pasa con el gerente o el administrador global.
6. **El calculo es el mismo**: se extrajo `week_usage()` para que el agregado global
   y el desglose usen exactamente la misma aritmetica.


## 29. Filtros del feed global de Gantt

El feed global de Gantt (`GET /api/gantt`) lo usan el diagrama de Gantt y el calendario, y no tenia ningun filtro: devolvia todo lo visible para quien entra. El selector de proyecto ya existia, pero solo aceptaba un `project_id` suelto, y no habia forma de filtrar por departamento ni por persona.

### Que entra

**El filtro por departamento**

- `GET /api/gantt` acepta `department_id`. Filtra por el departamento gestor del proyecto, el mismo criterio que ya usa `_by_department` en el resto del panel.
- Se aplica dentro de `list_accessible_projects()`: el filtro acota, nunca amplia. Un departamento que no se ve no se puede pedir ni a mano.
- Si el `project_id` pedido no esta entre los proyectos visibles, la peticion responde 404. Un feed vacio no distingue "no hay trabajo" de "no tienes permiso".

**El filtro por persona**

- `GET /api/gantt` acepta `assigned_to`: acota las tareas a las de esa persona y deja la lista de miembros del feed reducida a ella.
- Los dos filtros se combinan con AND: departamento Y persona.
- El recorte se hace en `load_gantt_for_projects()`, no en la vista: el feed sale ya filtrado.

**El nombre del departamento en la capacidad**

- El informe de capacidad (`GET /api/capacity`) gana `department_name` en cada fila de persona.
- Se resuelve con `department_names()` de `services/work_calendar.py`. `store.departments` esta acotado al ambito de quien entra, asi que no garantiza el nombre de todos los departamentos de las personas de la matriz.

### Que no entra

- **Ampliar el ambito**: ningun filtro da acceso a algo que ya no estuviera visible.
- **Varios proyectos a la vez**: `project_id` sigue siendo uno solo.
- **Filtros por competencia, por estado o por fecha**: no entran en esta tanda.
- **Guardar el filtro en el backend**: los filtros viajan en la URL.

### Decisiones tomadas

1. **El departamento es el gestor del proyecto**, no el de la persona asignada: es el mismo criterio que usa el filtro de capacidad del §28, de modo que un mismo numero de departamento significa lo mismo en las tres pantallas.
2. **El filtro va en el backend y no solo en la vista**: el feed global alimenta tres pantallas, y filtrar en el servidor evita tres copias de la misma regla.
3. **404 y no feed vacio** cuando se pide un proyecto que no se ve.
4. **`department_name` lo da el backend**: la capacidad es la unica de las tres que tiene que pintar el departamento de una persona, y el listado de departamentos no cubre a los que no son tuyos.

## 30. Capacidad: filtro de proyecto, franja de departamento y panel de visibilidad

La matriz de capacidad tenia filtro de departamento, de competencia y de nivel, pero **no de proyecto**: el `projectFilter` ya estaba cableado en el script y no habia ningun select que lo moviera. Ademas, con mas de un departamento, la matriz no decia de quien era cada fila: solo se veia el nombre de la persona.

### Que entra

**El filtro de proyecto**

- Se anade el `<select>` de proyecto, con las opciones de `store.projects` y "Todos los proyectos".
- El filtro ya estaba cableado; lo que faltaba era el control. No se toca lo que ya funcionaba.
- Vive en la misma fila que los demas filtros, y en la URL, como el resto de la matriz.

**Los cuatro filtros en pastilla**

- Departamento, proyecto, competencia y nivel pasan al mismo marcado de pastilla que el Gantt: etiqueta pequena encima, `<select>` nativo debajo.
- Siguen siendo `<select>` nativos: no se sustituyen por un componente propio.

**La franja de departamento**

- Cada fila de persona lleva una franja de color vertical pegada a la celda, con el nombre del departamento debajo.
- La franja **no agrupa**: las personas mantienen su orden y el departamento es un dato de la fila, no un separador.
- Sin departamento asignado, la franja es gris y no se pinta el nombre.

**El panel de mostrar/ocultar**

- Un boton "Mostrar/ocultar" abre un panel con casillas por departamento y por persona.
- Contador de cuantos hay ocultos y un "Mostrar todos" para deshacerlo de golpe.
- Ocultar un departamento oculta a sus miembros. Si desactivas a una persona de un departamento que esta oculto, se muestra ella y se ocultan sus compañeros, para no cambiar el conjunto visible sin avisar.
- El panel se cierra al pulsar fuera.

### Que no entra

- **Modo (Horas / % / Proyectos), rango de semanas y desglose de celda**: no se tocan.
- **Arrastrar tareas en la matriz**: sigue igual.
- **Persistir lo que se oculta**: es estado local del componente. No va a la URL, ni al backend, ni se recuerda al recargar.
- **Agrupar por departamento**: la franja informa, no agrupa.

### Decisiones tomadas

1. **El color sale de `department_id`, no del orden de las personas**: el color que ya usaba el feed de Gantt depende de la posicion alfabetica de la persona, asi que con el filtro de competencia un departamento podia cambiar de color entre dos usuarios. Con `id % 6` el color es estable para todos.
2. **Seis colores fijos y ciclicos**: `bg-blue-900`, `bg-teal-700`, `bg-amber-700`, `bg-violet-700`, `bg-rose-800` y `bg-slate-600`. Con mas de seis departamentos el color se repite, pero el nombre al lado del color resuelve la ambiguedad.
3. **La paleta son clases de Tailwind, no CSS a mano**: el guard de CSS del repo no admite clases inventadas.
4. **"Mostrar/ocultar" es local y no un filtro**: es una vista de la matriz. Los filtros van en la URL; esto no.
5. **Desmarcar a una persona de un departamento oculto muestra a sus compañeros**: la alternativa (no hacer nada) dejaba la casilla en un estado que no correspondia con lo que se veia.

## 31. Gantt: filtros, agrupacion y franja divisoria

El diagrama de Gantt era una sola lista de barras en orden de fecha. No habia forma de filtrar por persona ni de agrupar el trabajo por proyecto, departamento o persona: con la organizacion real, las barras de un mismo equipo salian dispersas.

### Que entra

**Los tres filtros**

- Departamento, proyecto y persona, en pastilla, con la misma forma que en la capacidad.
- Los tres viajan en la URL (`?department=`, `?project=`, `?assigned_to=`), asi que una vista filtrada se puede compartir.
- Los tres se pasan al feed: `department_id`, `project_id` y `assigned_to`.
- El selector de personas usa el directorio visible (`peopleApi.list`) y no los miembros del feed: con el filtro de persona puesto el feed se reduce a una sola persona, y el selector quedaria sin opciones.

**El selector de agrupacion**

- "Agrupar por" con Proyecto, Departamento, Persona y Sin agrupar. Por defecto, Proyecto.
- Tambien viaja en la URL (`?group=`).
- Al cambiar de agrupacion se reordena el diagrama, no se vuelve a pedir el feed.

**La franja divisoria**

- Cada bloque de grupo lleva una franja horizontal en el borde superior de su primera fila, dibujada por encima del SVG de la libreria.
- El nombre del grupo encabeza su bloque: solo lo lleva la primera barra del grupo, de modo que se lee como cabecera y no se repite en cada barra.
- El proyecto y la persona se siguen viendo en cada barra: son datos distintos del grupo, salvo que ya sean el grupo, en cuyo caso no se repiten.
- Sin agrupar no hay franja: no hay bloques que separar.

### Que no entra

- **Dia / Semana / Mes y el guardado de fechas al arrastrar**: no se tocan.
- **Una fila de cabecera dentro de la libreria**: frappe-gantt no las tiene.
- **Agrupar por cliente, por fase o por semana**: no entran.
- **Colores por grupo**: la unica marca visual del grupo es la franja.

### Decisiones tomadas

1. **La franja es una linea real inyectada en el SVG**, no una tarea fantasma: la libreria solo dibuja barras, una barra de duracion 0 es invisible y una tarea fantasma anadiria filas reales al diagrama. La franja va en una capa propia (`g.grupos`) sobre el SVG, y se repinta despues de cada `render()` y tras `change_view_mode`, que borra el SVG.
2. **El ancho de la franja se lee del DOM** (`.grid .grid-row`), no se calcula: el ancho de columna cambia con la escala de la vista.
3. **El nombre del grupo va en el texto de la primera barra**, no en una fila nueva: no habria forma de reservar una fila de cabecera en la libreria.
4. **El orden dentro del grupo es por fecha de inicio**, como antes. Cambiar el criterio de orden no era parte del encargo.
5. **Agrupar por departamento usa el departamento gestor del proyecto**, el mismo criterio que el filtro de departamento del §29.

## 32. Calendario: detalle de tarea y filtros

El calendario global no tenia forma de abrir una tarea: en las tres vistas (mes, semana y dia) las tareas eran texto. El detalle de tarea ya existia (el del §26) y lo usaba el Tablero, pero aqui no estaba conectado.

### Que entra

**Abrir el detalle de una tarea**

- Mes, semana y dia enganchan el clic de una tarea y abren el `TaskDetailDialog`, el mismo componente que el Tablero.
- La vista de dia y la de semana emiten `open-task`; el mes engancha el clic sobre la tarea de la celda.
- El permiso se calcula con `scope.editable_project_ids` de `GET /api/me`: el panel abre en solo lectura si la persona no puede editar el proyecto de la tarea.
- Al guardar o al borrar, el calendario recarga el feed.

**Los filtros**

- Departamento y proyecto, con los mismos parametros de URL que el Gantt
  (`?department=`, `?project=`). El de persona se retiro: quien decide que
  persona se ve es el panel de visibilidad (Mostrar/ocultar, §39), igual que
  en el Gantt (§45).
- Se combinan con AND.
- El filtro de departamento se aplica tambien en el cliente, cruzando el `project_id` de cada tarea con `store.projects`: el feed no trae el departamento de la tarea. Si la lista de proyectos no se puede leer, el filtro se deja al servidor en vez de dejar el calendario vacio.
- Si no queda ninguna tarea, se avisa con "Ninguna tarea coincide con los filtros".

### Que no entra

- **Editar tareas de un proyecto que no es editable**: se muestran en solo lectura, no se ocultan.
- **Filtro por competencia o por estado**: no entran.
- **Mover tareas arrastrandolas en el calendario**: el calendario no edita fechas.
- **Recordar el filtro entre sesiones**: vive en la URL.

### Decisiones tomadas

1. **Se reutiliza el `TaskDetailDialog` del §26** en vez de crear uno especifico del calendario: asi el checklist, los comentarios y la bitacora se comportan igual en las tres pantallas.
2. **El permiso se lee una vez con `GET /api/me`** y se resuelve por tarea: es lo que ya devuelve el panel de las otras pantallas.
3. **El filtro de departamento se aplica en cliente y en servidor**: en cliente por lo inmediato, en servidor porque el feed ya lo soporta. El filtro del cliente solo puede quitar mas, nunca devolver algo que el servidor no dio.
4. **Los filtros del calendario son los mismos que los del Gantt**, con los mismos nombres de parametro: una URL de calendario y una de Gantt se leen igual.

## 33. Un solo formato de filtro en toda la app

La app tenia dos formatos de filtro conviviendo: el cuadrado, de `ProjectsView.vue` y `TaskListView.vue`, y la pildora que se metio en la ronda anterior en Capacidad, Gantt y Calendario. El cuadrado es el que se queda.

### Que entra

- Los cuatro filtros de `CapacityMatrix.vue` (Departamento, Proyecto, Competencia, Nivel minimo), los cuatro de `GanttView.vue` (Departamento, Proyecto, Persona, Agrupar por) y los tres de `CalendarView.vue` (Departamento, Proyecto, Persona) pasan al formato cuadrado.
- El patron es el de `ProjectsView.vue`: `<label class="text-xs font-medium text-slate-600">`, la etiqueta en un `<span class="mb-1 block">` con texto normal, y el `<select class="rounded border border-slate-300 bg-white px-2 py-1.5 text-sm">`.
- El hueco entre filtros pasa de `gap-2` a `gap-3`, como en el resto de la app.

### Que no entra

- **La logica de los filtros**: la URL, el panel de mostrar/ocultar de Capacidad y la agrupacion del Gantt se quedan como estaban.
- **Las pastillas que no son filtros**: "Activo", "Sobrecargada", "Con margen", la franja de departamento de Capacidad y los badges de estado siguen siendo `rounded-full`.
- **Los botones**: el de "Mostrar/ocultar" de Capacidad y los de modo (Horas / % / Proyectos) no son filtros y no cambian.

### Decisiones tomadas

1. **El cuadrado gana porque es el mayoritario**: Proyectos y Lista de tareas ya lo usaban, y el Gantt y el Calendario tienen ademas el filtro de proyecto con el mismo nombre de parametro. La pildora solo estaba en las tres vistas de la ronda anterior.
2. **La etiqueta baja de MAYUSCULAS a texto normal**: con el `text-xs` del `<label>` se lee igual que en el resto, y la mayuscula con `tracking-wide` era parte del envoltorio de la pildora.
3. **Los `data-testid` no cambian**: los tests que comprueban el formato miran el `<label>`, el `<span>` y el `<select>` por separado, para que un cambio de una pieza no tape al otro.

## 34. Columnas del listado de proyectos y su alineacion

El listado global de proyectos agrupaba por departamento, pero cada seccion era una tabla por su cuenta. Al calcular el ancho de cada columna por separado, RESPONSABLE y ESTADO caian en una posicion X distinta en cada seccion. Ademas, el mockup aprobado tenia tres columnas que se quedaron fuera: Equipo, Tareas y Carga esta semana.

### Que entra

**Una sola tabla**

- Los grupos de departamento se dibujan dentro de un unico `<table>`, con una fila de cabecera de departamento entre medias (`<th colspan="6">`).
- Asi el limite de cada columna cae en el mismo pixel en todas las secciones.
- La fila de cabecera de departamento no es clicable. La fila de proyecto sigue siendolo, con `role="button"`, `tabindex`, Enter y espacio.

**El resumen de cada proyecto**

- `GET /api/projects/summary` devuelve, para cada proyecto visible, su equipo, el avance de sus tareas y la carga de la semana en curso.
- El ambito es el de siempre: solo los proyectos visibles para quien entra (`list_accessible_projects`).
- El equipo son las personas asignadas al proyecto, con sus iniciales para el avatar.
- El avance son las tareas completadas y el total.
- La carga son las horas planificadas del proyecto en la semana frente a la capacidad de las personas que trabajan en el, con su porcentaje y un aviso cuando lo supera.

**Las tres columnas**

- **Equipo**: avatares apilados con las iniciales, hasta cuatro, y un "+N" si sobran.
- **Tareas**: "x/y completadas" y una mini barra de progreso.
- **Carga esta semana**: el porcentaje de uso, o el aviso de sobrecarga, o "Sin capacidad" cuando no se conoce.

### Que no entra

- **Columna de acciones**: la fila entera sigue siendo clicable.
- **Elegir la semana**: la columna es de la semana en curso.
- **Repartir la capacidad entre proyectos**: una persona aporta su capacidad completa a cada proyecto en el que trabaja esa semana, como ya hace el desglose por departamento del panel (§28).

### Decisiones tomadas

1. **Una sola tabla y no anchos fijos**: con una tabla por seccion, dos contenedores con scroll pueden medir distinto, y un porcentaje de ancho tampoco coincide. Una tabla no puede desalinearse consigo misma.
2. **La carga se calcula con el motor de capacidad, no con una cuenta nueva**: el motor ya deja en cada celda el desglose por proyecto (`CellProject`), asi que las horas del proyecto salen de ahi, y la comparacion con la capacidad reutiliza `utilization_percent()` del panel. No se duplica el reparto de horas.
3. **La capacidad es la de quien tiene horas en el proyecto esa semana**: una persona sin horas esta semana no consume capacidad, y contarla haria bajar el porcentaje sin motivo.
4. **Sin capacidad conocida no se afirma nada**: si nadie del equipo tiene capacidad definida, el porcentaje no se publica y el aviso no sale, igual que en el panel.
5. **El resumen es un endpoint aparte y no una ampliacion de `GET /api/projects`**: el listado de proyectos se usa en tres sitios mas como fuente de filtros, y esas pantallas no necesitan el resumen. Si el resumen no llega, el listado sigue en pie y las columnas muestran "—".

## 35. Filtro de departamento en el directorio de personas

`PeopleView.vue` era la unica vista global sin ningun filtro: ni busqueda ni departamento, mientras que Proyectos, Capacidad, Gantt y Calendario dejan acotar por departamento.

### Que entra

- Un `<select>` de departamento sobre el directorio, en formato cuadrado (el del §33), con las opciones de los departamentos visibles y "Todos los departamentos".
- Acota el directorio: es presentacion sobre la lista ya cargada, no cambia el ambito de nadie.
- Con un solo departamento visible el desplegable no se muestra: no hay nada que elegir.

### Que no entra

- **Busqueda por texto**: no entra en esta tanda.
- **Filtro por estado o por contrato**: el minimo pedido es el departamento.
- **Filtros en la matriz de competencias**: es otra pestana, con otra logica.

### Decisiones tomadas

1. **El filtro vive en `PeopleView.vue`, no dentro del `PeopleDirectory`**: la vista es la que tiene la lista de departamentos y la que decide que se pasa a cada componente.
2. **Se esconde con un solo departamento**, como ya hace el filtro de departamento de la capacidad (§28): un desplegable con una sola opcion no aporta nada.
3. **El filtro no acota el ambito**: solo deja de pintar filas de la lista ya cargada.

## 36. Los dos listados de personas

Hay dos UIs de personas: el directorio de Personas y Competencias (boton "Perfil") y la pestana "Personas" de Configuracion (boton "Editar"). Se mantienen separadas: una es para consultar, otra para administrar. Lo que se unifica es el lenguaje visual, para que se perciban como parte del mismo sistema de diseño aunque las columnas y las acciones sean distintas.

### Que entra

- El mismo contenedor de tabla: `overflow-x-auto rounded-lg border border-slate-200 bg-white`.
- La misma cabecera: `thead` con `bg-tarjeta-suave` y texto `text-cp-micro text-texto-tenue` en caja normal (sin versalita ni tracking), y `th` con `font-semibold`.
- Los mismos separadores de fila: `divide-y divide-slate-100`.
- El mismo avatar de iniciales: circulo `h-8 w-8 rounded-full bg-siemens-900` con las iniciales de la persona, tambien en la tabla de Configuracion, que no tenia ninguno.
- Las iniciales salen de un util compartido (`frontend/src/utils/people.js`), en vez de repetidas en cada componente.

### Que no entra

- **Las columnas**: cada lista conserva las suyas. El directorio tiene horario, capacidad y carga; Configuracion tiene rol, puesto, horas y el boton de edicion.
- **Las acciones**: "Perfil" y "Editar" siguen siendo distintas.
- **Un unico componente**: son dos vistas con dos propositos.

### Decisiones tomadas

1. **El directorio manda en el estilo**: es la vista operativa, la que se mira todos los dias, y la que ya tenia el avatar. Configuracion se ajusta a ella.
2. **El avatar se anade en vez de quitarse**: quitarlo de Configuracion habria hecho la tabla mas pobre sin ganar nada.
3. **Las iniciales son dos letras, o una si el nombre es una sola palabra**: es el criterio que ya usaba el directorio.
## 37. El panel de visibilidad, compartido

El boton "Mostrar/ocultar" que ya tenia Capacidad pasa a ser un control de filtro mas, y su logica se saca a dos piezas que las tres vistas comparten: un composable con el estado (`frontend/src/composables/useVisibilidad.js`) y un componente con el dibujo (`frontend/src/components/common/VisibilityPanel.vue`).

### Que entra

- El boton "Mostrar/ocultar" de Capacidad pasa de `rounded-full` a `rounded`, igual que los demas controles de filtro de la vista.
- El contador de ocultos **se queda en pastilla** (`rounded-full`): es un indicador de estado, como "Activo" u "Sobrecargada", no un control de filtro.
- El panel desplegable ya era cuadrado y no se toca.
- El composable `useVisibilidad(personas)`: guarda las personas escondidas una a una, las claves de los departamentos escondidos, el contador y las tres acciones (esconder persona, esconder departamento, mostrar todos).
- El componente `VisibilityPanel`: el boton, el panel con las casillas agrupadas por departamento, "Mostrar todos" y el contador. El componente dibuja; el estado lo tiene la vista.
- Los `data-testid` son los mismos en las tres vistas: `toggle-visibility`, `visibility-panel`, `hide-department-{id}`, `hide-person-{id}`, `show-all` y `hidden-count`.

### Que no entra

- **No se persiste**: el estado es del componente. No va a la URL, no se pide al servidor y al recargar se ha perdido.
- **No cambia el alcance**: es un acotamiento de presentacion sobre lo que ya esta visible. Nunca amplia lo que `resolve_scope` deja ver.
- **El panel desplegable no cambia**: sigue siendo cuadrado, con la misma sombra y el mismo ancho.
- **No se anade a otras vistas**: Panel, Mi trabajo y las vistas de proyecto se quedan como estan.

### Decisiones tomadas

1. **Dos piezas y no una**: el estado (composable) y el dibujo (componente) van separados. Asi las tres vistas comparten la logica y solo cada vista decide a quien esconde. El componente no sabe nada de la matriz, del diagrama ni del calendario: recibe una lista de personas y devuelve lo que se pulsa.
2. **El departamento es el de la persona**, no el del proyecto que gestiona. En el Gantt, "Agrupar por: Departamento" agrupa las barras por el proyecto, pero el panel agrupa a las personas por el departamento que tienen en el directorio. Asi el panel significa lo mismo en las tres vistas.
3. **Marcar a una persona de un departamento escondido no cambia quien se ve**: el departamento se muestra y sus demas companeros se esconden uno a uno. Si no, al desmarcar a alguien se verian de golpe todos los companeros del departamento.
4. **El boton es cuadrado y el contador es pastilla**: el boton es un control de filtro, como los selects; el contador es un estado, como las pastillas de estado de la app.
5. **Una persona escondida sigue escondida aunque ya no este en la lista**: el filtro comprueba el id y el departamento de la persona, no solo las casillas marcadas.

## 38. El panel de visibilidad en el Gantt

### Que entra

- El boton "Mostrar/ocultar" junto a los filtros del diagrama (departamento, proyecto, persona y "Agrupar por").
- Las barras de las personas escondidas desaparecen del diagrama. Las tareas sin asignar se quedan: no son de nadie que se pueda esconder.
- Las personas escondidas desaparecen de la leyenda de colores.
- El diagrama se vuelve a pintar cuando cambia la seleccion.

### Que no entra

- No cambia los filtros de la URL ni hace falta volver a pedir el diagrama: esconder a alguien es solo de pantalla.
- No se puede esconder a una persona que no aparece en el diagrama.

### Decisiones tomadas

1. **La lista del panel sale de los miembros del feed** (las personas con barra), unidos al directorio para el departamento. Los miembros del feed pueden no tener barra en la semana abierta: se pueden esconder igual y cuentan en el contador.
2. **El diagrama se repinta entero**, en vez de quitar barras sueltas del SVG: la libreria dibuja el diagrama completo y las franjas de grupo se calculan con las barras que quedan.
3. **La lista se deriva del feed y no del ref de miembros**: ese ref se reescribe en cada repintado, y si el panel se apoyara en el, cada repintado volveria a disparar el repintado.

## 39. El panel de visibilidad en el Calendario

### Que entra

- El boton "Mostrar/ocultar" junto a los filtros del calendario.
- Las tarjetas de las personas escondidas desaparecen del mes, de la semana y del dia.
- Las personas escondidas desaparecen de la leyenda de colores.

### Que no entra

- No cambia los filtros de la URL ni vuelve a pedir el calendario.
- El detalle de una tarea ya escondida se puede seguir abriendo: el detalle busca la tarea en la lista completa, no en la que se ve.

### Decisiones tomadas

1. **El corte se hace en `visibleTasks`**: de ahi salen la rejilla del mes, la rejilla de la semana y el detalle del dia. Un solo sitio, las tres vistas quedan cubiertas.
2. **Las tareas sin asignar se quedan**, como en el Gantt.
3. **La lista del panel sale de los miembros del feed**, igual que en el Gantt, y las personas que no estan en el directorio se agrupan en "Sin departamento".

## 40. El filtro de proyecto acota las horas, no las filas

Con un proyecto delante, la matriz global seguia enseñando solo a los miembros de ese proyecto. El filtro de proyecto acota las horas: las filas son las de todo el roster visible y las celdas cuentan las horas de ese proyecto.

### Que entra

- `backend/api/overview.py`: `global_capacity()` deja de filtrar la lista de proyectos. El `project_id` se valida (404 si el usuario no lo ve) y se pasa como `hours_project_ids`.
- `backend/services/capacity_repository.py`: `load_capacity_for_projects()` acepta `hours_project_ids` y corta las tareas que se cuentan. Las filas las pone `build_capacity_report()` con la lista de personas completa.
- Con `department_id` y `project_id` a la vez: filas del departamento, horas del proyecto.
- Los totales y la sobrecarga se calculan sobre las horas acotadas.

### Que no entra

- `load_project_capacity()` (el endpoint `GET /api/projects/{id}/capacity`) no cambia: ese es el informe del proyecto, con sus miembros.
- `resolve_scope()` no se toca: quien no ve un proyecto, no lo ve tampoco con el filtro puesto.
- La ruta `/projects/:id/capacity` del espacio del proyecto no cambia: es la
  misma vista con el proyecto de la ruta, y el filtro del endpoint no la toca.

### Decisiones tomadas

1. **Filas y celdas se deciden por separado**: las filas las decide el roster (personas visibles, con el filtro de departamento) y las celdas las decide el filtro de proyecto. Por eso el filtro de proyecto ya no cambia el numero de filas.
2. **El proyecto se valida aparte**: un `project_id` que el usuario no puede ver da 404, pero no se contrasta con el subconjunto del departamento. El filtro de proyecto no queda encerrado en el filtro de departamento.
3. **El parametro lleva el nombre de lo que hace**: `hours_project_ids` deja claro que acota las horas. Con `None` (sin filtro) se cuentan todas las tareas, como antes.

## 41. El orden de la lista y el filtro de competencia

### Que entra

- `backend/services/capacity_repository.py`: las filas se ordenan por nombre de departamento y, dentro del departamento, por nombre de persona. Quien no tiene departamento va primero.
- El mapa de nombres de departamento se pide una vez (`department_names(session)`) y se pasa a `load_person_capacities()`, en vez de preguntar por la relacion de cada persona.
- `frontend/src/components/CapacityMatrix.vue`: el selector "Competencia" y el de "Nivel minimo" salen de la cabecera, con su cableado (`skillFilter`, `levelFilter`, `loadSkills`) y su parte en la peticion del informe.
- Una URL guardada con `skill` o `level` se limpia al cargar la vista.

### Que no entra

- El backend no pierde el soporte de `skill_id` y `min_level`: los usa el informe por proyecto (`GET /api/projects/{id}/capacity`).
- El catalogo de competencias (`GET /api/skills`) no se toca.
- No se cambia el modelo de datos ni se anade ninguna otra fuente de orden.

### Decisiones tomadas

1. **El orden lo pone el backend**, no el navegador: el informe llega ya ordenado y todas las vistas que lo pintan lo enseñan igual.
2. **Los nombres de departamento se piden una vez**: `department_names(session)` devuelve el mapa id -> nombre y se reutiliza, en vez de cargar la relacion de cada persona.
3. **Quien no tiene departamento va primero**: su clave de orden es la cadena vacia, que ordena antes que cualquier nombre.
4. **La URL se limpia**: `skill` y `level` ya no significan nada en esta vista, asi que se quitan al cargar, sin volver a pedir la matriz.

## 42. La cabecera fija y los titulos de semana

### Que entra

- `frontend/src/components/CapacityMatrix.vue`: la cabecera "Persona" lleva `top-0` ademas de `left-0`, asi que se queda clavada en la esquina al bajar la tabla.
- El `<thead>` pasa de `z-10` a `z-20`: por encima de las celdas sticky del cuerpo (la del nombre de cada fila, con fondo blanco), que si no tapaban la cabecera "Persona" al hacer scroll.
- Las cabeceras de semana llevan `align-top`: el titulo de la semana, el rango de fechas y la insignia "Hoy" o de festivo quedan alineados arriba.
- La cabecera de semana lleva `data-testid="capacity-week-header"` para poder comprobarlo desde los tests.

### Que no entra

- No se toca el `max-h-[70vh]` del contenedor con scroll: el alto de la tabla sigue siendo el de antes.
- La cabecera "Total" no se alinea arriba: se queda como estaba.
- Las celdas del cuerpo no cambian de posicion: siguen con `left-0` para el scroll horizontal.

### Decisiones tomadas

1. **`top-0` en la celda, no en la fila**: la esquina "Persona" necesita las dos direcciones fijas (`left-0` y `top-0`) para quedar clavada en la esquina de la tabla.
2. **La cabecera sube por encima del cuerpo**: con el `<thead>` y la celda del nombre al mismo nivel (`z-10`), la celda blanca del nombre, que va despues en el documento, tapaba la cabecera "Persona". Subir el `<thead>` a `z-20` lo resuelve sin tocar las celdas del cuerpo.
3. **`align-top` en la celda de semana**: el desajuste venia de que el contenido de la celda se centraba en vertical dentro de una celda mas alta que las demas, y la insignia "Hoy" no quedaba a la altura del titulo de la semana.

## 43. El resumen de equipo y el panel de visibilidad

### Que entra

- `frontend/src/utils/load.js`: `teamUsage()` deja de anular la capacidad del equipo cuando una persona no tiene capacidad conocida. La capacidad del equipo sale de sumar las horas y dividir entre la suma de las capacidades conocidas.
- Si en esa semana nadie tiene capacidad conocida, la capacidad del equipo es `null` y `unknown` vale `true`.
- `frontend/src/composables/useVisibilidad.js`: al mostrar un departamento se limpian de `personasOcultas` sus miembros, que se habian quedado escondidos al esconder el departamento.

### Que no entra

- `unknown` no lo consume nadie todavia: se deja el campo para que la UI pueda distinguir "no hay datos" de "el equipo esta libre".
- La sobrecarga de cada persona sigue mirando su propia celda: el cambio es solo del resumen de equipo.
- `alternarPersona()` no cambia.

### Decisiones tomadas

1. **Una persona sin capacidad no anula al equipo**: el resumen divide entre las capacidades que si se conocen, no entre el numero de personas de la fila.
2. **Sin capacidades conocidas la capacidad es `null`**: `0` significaria "el equipo no puede trabajar", que no es lo mismo que "no se sabe".
3. **Mostrar un departamento muestra a todo el mundo**: si al esconder un departamento se esconden sus miembros uno a uno, al volver a mostrarlo se limpian esos residuos.

## 44. Las casillas del panel marcan lo que se ve

El panel de visibilidad de las tres vistas marcaba la casilla de una persona o de un departamento cuando estaba escondido. Eso obligaba a leer al reves: una casilla marcada significaba "esta escondido". Ahora la casilla marcada significa "esto se ve", que es lo que espera cualquiera al abrir un panel de este tipo.

### Que entra

- `frontend/src/components/common/VisibilityPanel.vue`: los dos `:checked` se invierten. El de departamento pasa a `:checked="!departamentosOcultos.includes(grupo.id)"` y el de persona a `:checked="!oculta(persona)"`.
- El docstring del componente explica la semantica nueva: marcada es visible, al desmarcar se esconde.
- Los tests de las tres vistas cambian en el mismo sentido: esconder es `setValue(false)` y las aserciones de `:checked` se invierten.

### Que no entra

- `frontend/src/composables/useVisibilidad.js` no se toca: el estado sigue siendo "quien esta oculto". `alternarPersona()` y `alternarDepartamento()` ya son un toggle de ese estado y funcionan igual en cualquier direccion.
- El contador ("X ocultos") y el boton "Mostrar todos" no cambian: cuentan y restauran a quien esta escondido, que es lo que ya hacian.
- Los `data-testid` se mantienen (`hide-person-{id}` y `hide-department-{id}`), aunque ahora la casilla marcada signifique visible.
- El panel desplegable no cambia de forma ni de ancho.

### Decisiones tomadas

1. **Cambia la casilla, no la vista**: el estado oculto es el mismo de antes, asi que las tres vistas siguen comportandose igual por dentro. Lo unico que cambia es como se lee el control.
2. **El composable no se toca**: `alternarPersona()` y `alternarDepartamento()` ya alternan el estado de "oculto", sin importar si quien pulsa quiere esconder o mostrar. Invertir la semantica del panel no obliga a tocar esa logica.
3. **Los testid no se renombran**: `hide-person-{id}` sigue siendo el identificador del control. Renombrarlos tocaria las tres vistas, sus tests y el panel compartido sin ganar nada.

## 45. El Gantt se queda sin filtro de persona

El Gantt tenia cuatro controles en la cabecera: departamento, proyecto, persona y agrupacion. El de persona se solapaba con el panel de visibilidad, que ya permite esconder a una persona concreta con mas Precision.

### Que entra

- `frontend/src/views/GanttView.vue`: sale el `<select data-testid="gantt-filter-person">` y su etiqueta.
- Se quitan el computed `personFilter` y sus usos: el subtitulo, `assigned_to` en los parametros que se mandan al feed y la dependencia del watcher.
- Se quita `nombrePersona()`, que se quedaba sin uso.
- El docstring del componente ya no menciona el filtro de persona ni el `?assigned_to=`.
- La seccion 31 de este documento queda superada en la parte del filtro por persona: el Gantt se queda con departamento y proyecto.

### Que no entra

- **El backend no se toca**: `GET /api/gantt` sigue aceptando `assigned_to`,
  aunque ninguna vista lo usa ya como filtro de URL: el calendario retiro el
  suyo y el control de persona paso a ser el panel de visibilidad.
- **"Agrupar por" no se toca**: Persona sigue siendo una forma de agrupar las barras. Agrupar no es filtrar.
- La Capacidad y el Calendario no cambian: solo el Gantt pierde este control.
- El directorio (`peopleApi.list`) se sigue pidiendo: hace falta para saber el departamento de cada persona en el panel de visibilidad.

### Decisiones tomadas

1. **Quita el control, no el parametro**: el backend conserva `assigned_to` porque el calendario lo usaba como filtro. Una URL guardada con `?assigned_to=` deja de mandar ese filtro, pero la vista sigue funcionando igual. Hoy ya ninguna vista lo usa como filtro de URL.
2. **El directorio se sigue pidiendo**: quitar el selector de personas no significa dejar de conocer a las personas: el panel de visibilidad necesita su departamento.
3. **La agrupacion por persona se queda**: con el filtro fuera, "Agrupar por: Persona" es la manera de ver el diagrama separado por gente.

## 46. Los carriles de la semana: una fila por persona

El Calendario identificaba las tareas por color y las colocaba en una celda por dia. Con muchas personas, el color deja de servir: hay que mirar la leyenda para saber de quien es cada tarea. Ahora las tareas van bajo la persona que las lleva, en una fila por persona.

### Que entra

- `frontend/src/components/common/WeekLanes.vue` (nuevo): componente compartido que pinta una semana como una fila por persona. Recibe `days` (los cinco dias laborables), `people` (las personas visibles, ordenadas por departamento y luego por nombre), `tasks` (ya filtradas) y `nonWorkingDays`.
- La cabecera lleva los cinco dias con su fecha y la insignia "Hoy" o de festivo, con `align-top` como en la Capacidad.
- Cada persona tiene su fila siempre, tenga tareas o no. Dentro de la fila, una rejilla CSS de `repeat(5, 1fr)`: cada tarea es una barra continua con `grid-column` desde el dia en que empieza hasta el dia en que acaba.
- Las tareas que se pisan de la misma persona van en carriles distintos, una sub-fila cada una: nunca se tapan y la fila crece solo para quien lo necesita.
- Las tareas se recortan a la semana: una que empieza antes entra el lunes y una que acaba despues sale el viernes.
- Al final sale una fila "Sin asignar" cuando hay tareas sin persona.
- Las barras llevan un solo color (`bg-siemens-700`), sin paleta por persona. Al pulsar una barra se emite `open-task` con su identificador; al pulsar un dia de la cabecera, `open-day`.

### Que no entra

- `frontend/src/components/WeekGrid.vue` deja de pintar la rejilla de columnas por dia: pasa a ser un envoltorio que calcula los dias laborables de la semana ISO y le pasa todo a `WeekLanes`.
- El Gantt no se toca: sigue con su paleta por persona (`custom_class` en las barras y `css_class` en su leyenda).
- El panel de visibilidad y los tres filtros (departamento, proyecto y persona) no cambian.
- No se anaden ni se quitan vistas del conmutador de mes, semana y dia.

### Decisiones tomadas

1. **Un solo componente para la semana y el mes**: el mes se ve como una lista de semanas, asi que las dos vistas tienen que pintar exactamente lo mismo. El componente va en `components/common/` porque lo comparten dos vistas.
2. **Las columnas se calculan por fecha, no por indice**: cada barra busca el primer dia laborable que no es anterior a su inicio y el ultimo que no es posterior a su fin. Asi una tarea que empieza un sabado entra el lunes y una que acaba un domingo sale el viernes, sin tocar los datos.
3. **Los carriles se reparten por inicio**: cada barra busca el primer carril cuyo ultimo dia queda antes de su inicio; si no hay ninguno se abre uno nuevo. Es el reparto minimo y garantiza que dos barras nunca se pisen.
4. **El color ya no dice quien**: la fila dice quien. Un solo color para todas las barras deja el Calendario sin paleta por persona.

## 47. El mes es una lista de semanas

### Que entra

- `frontend/src/views/CalendarView.vue`: la rejilla de meses (tabla de siete columnas con una celda por dia) se sustituye por una lista vertical de bloques, uno por semana de `monthGrid(month)`.
- Cada bloque lleva su encabezado con el rango de lunes a viernes ("9 - 13 nov") y la clave ISO de la semana.
- Al pulsar una fecha de la cabecera se abre el detalle de ese dia, como antes.
- Las personas visibles se calculan una sola vez (`personasVisibles`), ordenadas por departamento y luego por nombre, y se pasan a la vista de mes, a la semanal y a la de dia.
- Se quita la leyenda de miembros con su color: las tareas ya no se identifican por color, asi que la leyenda solo repetia los nombres.
- `frontend/src/utils/people.js`: `sortByDepartment(people)` ordena por departamento y, dentro de cada departamento, por nombre. Quien no tiene departamento va al final.
- `frontend/src/utils/weeks.js`: `daysRangeLabel(days)` da el rango corto de una semana ("9 - 15 nov"). La funcion se renombra porque el rango ya no se limita a los dias laborables.

### Que no entra

- El backend no se toca: el feed del Gantt sigue siendo el mismo que lee el Calendario.
- El paso de mes, de semana y de dia sigue igual, con los mismos botones.
- El aviso de tareas sin fechas se mantiene.
- Los dias no laborables siguen apareciendo, ahora en la cabecera de cada semana.

### Decisiones tomadas

1. **El mes son semanas, no dias**: una celda por dia no cabe cuando cada dia lleva una barra por persona. Con un bloque por semana, el mes y la semana se leen igual y el dia sigue estando a un clic.
2. **La lista de personas se calcula en la vista**: los tres componentes reciben la misma lista ya ordenada, en vez de repetir el calculo en cada uno. `WeekLanes` y `DayDetail` la dan por buena.
3. **La leyenda se va con el color**: si el color ya no identifica a nadie, la leyenda solo ocupaba sitio.
4. **El rango sale de los dias, no de la clave de semana**: el mes se arma con fechas de la rejilla y no con claves ISO, asi que el encabezado sale de los mismos cinco dias que se pintan.

## 48. El detalle del dia va por persona

### Que entra

- `frontend/src/components/DayDetail.vue`: las tareas se agrupan en una seccion por persona visible, con su nombre como encabezado y su departamento al lado.
- La seccion sale siempre. Si esa persona no tiene tareas ese dia, la seccion pone "Sin tareas" en vez de desaparecer.
- Al final sale una seccion "Sin asignar" si ese dia hay tareas sin persona.
- Se quita el cuadradito de color de cada tarea.
- Cada tarea muestra su estado, su proyecto y sus fechas.

### Que no entra

- El panel de detalle de la tarea no cambia.
- Los dias no laborables del dia se siguen escribiendo en la cabecera.
- El Calendario no pide datos nuevos: usa el mismo feed y el mismo directorio que antes.
- El orden de las secciones es el de las demas vistas: por departamento y luego por nombre.

### Decisiones tomadas

1. **Una seccion por persona, siempre**: saber que alguien no tiene nada ese dia tambien es informacion, y asi el dia se lee igual que la semana.
2. **El color no se sustituye por nada**: en el dia la persona ya esta en el encabezado, asi que el cuadradito solo ocupaba sitio.
3. **Las tareas de alguien que no esta en la lista no se inventan**: la vista ya deja fuera a quien esta escondido, asi que la lista de personas es la que manda.

## 49. El calendario vuelve a los siete dias y colorea por proyecto

El Calendario se habia quedado con cinco columnas por semana, el mes era una lista de bloques separados por bordes y sombras, y todas las barras tenian el mismo color. Esta seccion devuelve los siete dias, une el mes en una sola tabla continua y da a cada barra el color de su proyecto, sin tocar el Gantt. La seccion 47 queda superada en la parte del rango: ahora abarca los siete dias.

### Que entra

- `frontend/src/utils/weeks.js`: `weekDays(key)` devuelve los siete dias de la semana ISO con el flag `weekend` en sabado y domingo. `daysRangeLabel(days)` (antes `workdaysRangeLabel`) da el rango de los siete dias ("9 - 15 nov").
- `frontend/src/components/common/WeekLanes.vue`: el componente pasa a pintar un `tbody`. La cabecera lleva los siete dias con su fecha, la insignia "Hoy" y la de festivo; sabado y domingo salen atenuados con `bg-slate-50`. Debajo va una fila por persona, con su nombre y su departamento, y los carriles de solape como filas dentro de la misma persona.
- El fin de semana no recibe barras: el recorte de cada tarea se hace solo sobre los dias laborables, asi que una tarea que empieza un sabado entra el lunes siguiente y una que acaba un domingo sale el viernes.
- Cada barra lleva el color de su proyecto (`task.project_class`), el titulo en la primera linea y el nombre del proyecto en la segunda, mas pequena y tenue. El tooltip lleva estado, proyecto y fechas.
- `frontend/src/components/WeekGrid.vue`: sigue siendo un envoltorio, pero pinta la tabla (`table-fixed`, `min-w-[42rem]`) que envuelve al `WeekLanes`.
- `frontend/src/views/CalendarView.vue`: el mes es una sola tabla (`data-testid="calendar-month-table"`) con un `tbody` por semana, generado con `<template v-for>`. Se quitan los bloques sueltos, sus bordes y sus sombras.
- `frontend/src/components/DayDetail.vue`: cada tarea es un bloque con el fondo de su proyecto y la linea "estado y proyecto".
- `backend/services/gantt.py`: `PROYECTO_CLASSES` con las seis clases `proyecto-0`..`proyecto-5`. `build_gantt_feed()` ordena los ids de proyecto distintos que aparecen en las tareas y reparte las clases en ciclo. `GanttTask` gana el campo `project_class` junto a `custom_class`, y `to_dict()` lo expone.
- `backend/schemas.py`: `GanttTaskOut.project_class`.
- `frontend/src/assets/gantt.css`: paleta `.proyecto-0`..`.proyecto-5`, distinta de la de personas.
- `backend/tests/test_gantt.py`: tres tests (una clase distinta por proyecto, la misma clase en todas las tareas de un proyecto y el ciclo cuando hay mas de seis proyectos).
- `backend/tests/test_gantt_api.py`: la barra del feed lleva `project_class` con prefijo `proyecto-`.
- `frontend/src/tests/CalendarView.spec.js`: los tests de mes, semana y dia se reescriben sobre la tabla continua, los siete dias y el color por proyecto.

### Que no entra

- El Gantt no se toca: sigue coloreando por persona con `custom_class` y su leyenda. `project_class` llega al feed pero `/gantt` no lo usa. Comprobado en vivo: las barras de `/gantt` llevan `persona-N` y en esa vista no hay ninguna clase `proyecto-`.
- `custom_class` no se renombra ni se reutiliza: sigue siendo el color por persona.
- El motor de capacidad no se toca: el fin de semana sigue sin recibir horas, por eso sus columnas quedan vacias.
- No hay migracion de base de datos ni endpoint nuevo: el feed ya lleva el campo.
- La fila "Sin asignar" y los carriles de solape se mantienen.
- No se anaden dependencias.

### Decisiones tomadas

1. **El componente compartido pinta el `tbody`**: el mes es una tabla y la semana la misma tabla. Si `WeekLanes` pintara un `div`, el mes no podria ser una sola tabla sin duplicar el marcado.
2. **El fin de semana se ve, pero queda vacio**: recupera la continuidad visual del mes y deja claro que ahi no se trabaja. El recorte se hace sobre los dias laborables, no sobre los siete.
3. **La paleta de proyecto es distinta de la de persona**: el Gantt y el Calendario pueden convivir en la misma pantalla sin que un color signifique dos cosas. El Gantt conserva la suya.
4. **La clase sale de la posicion del id de proyecto**: se ordenan los ids distintos de las tareas y se reparte en ciclo de seis. Con mas de seis proyectos el color se repite, que es lo que cabe en una paleta corta.
5. **El proyecto va escrito, no solo en el tooltip**: en el mes la barra es estrecha, asi que el nombre va en una segunda linea y en el `title`; en la semana y en el dia se ve completo.

## 50. El color del departamento y del proyecto es un dato guardado

Hasta ahora el color de un proyecto se calculaba al leer el feed (una paleta de seis clases que ciclaba por el id) y el de un departamento salia de una paleta de seis clases de Tailwind segun su id. Con once proyectos, dos de ellos acababan con el mismo color. Ahora cada departamento y cada proyecto tiene un color propio, elegido de una paleta cerrada de dieciocho y guardado en la base de datos.

### Que entra

- `backend/palette.py` (nuevo): `PALETTE` con los dieciocho colores y su nombre, `PALETTE_COLORS` con los valores validos, `least_used_color(counts)`, `suggest_color(session, model)` y `assign_missing_colors(session, model)`.
- `frontend/src/utils/palette.js` (nuevo): la misma paleta en `{ hex, label }`. Los dos ficheros tienen que seguir teniendo la misma lista y los dos avisan de ello en su comentario.
- `backend/models.py`: `Department.color` y `Project.color`, `String(7)`, nullable.
- `backend/migrations.py`: las columnas `color` de `departments` y `projects` entran en `COLUMN_ADDITIONS` y, despues, `_backfill_colors` reparte la paleta entre las filas que aun no tienen color. Es idempotente: las filas que ya lo tienen no se tocan.
- `backend/seed.py`: la siembra reparte tambien los colores, para que una base de datos nueva salga con ellos.
- `backend/schemas.py`: `color` en los esquemas de alta, modificacion y salida de departamentos y proyectos. En el alta, `None` significa "elige el menos usado"; en la modificacion, un `null` explicito y cualquier valor fuera de la paleta se rechazan con 422.
- `backend/services/configuration.py`: `create_department` y `create_project` eligen el color con `suggest_color` cuando el payload no trae ninguno; `update_department` y `update_project` aplican el color recibido.
- `backend/api/departments.py` y `backend/api/projects.py`: el color sale en las respuestas.
- `backend/services/gantt.py`: `PROYECTO_CLASSES` desaparece. `GanttTask` lleva `project_color` y `build_gantt_feed` lo recibe en `project_colors`, junto a los nombres.
- `backend/services/gantt_repository.py`: los colores de los proyectos salen de la base de datos, igual que los nombres.
- `frontend/src/components/common/WeekLanes.vue` y `frontend/src/components/DayDetail.vue`: las barras y las tareas del dia se pintan con `task.project_color`.
- `frontend/src/components/CapacityMatrix.vue`: la franja de cada persona lleva el color de su departamento, no una clase calculada por id.
- `frontend/src/components/common/ColorPicker.vue` (nuevo): la fila de circulos de la paleta, con el color elegido marcado.
- `frontend/src/components/settings/DepartmentsPanel.vue` y `ProjectsPanel.vue`: el color se ve junto al nombre y se puede cambiar en el formulario de modificacion. En el alta no se pide: lo elige el backend.
- `frontend/src/assets/gantt.css`: fuera las reglas `.proyecto-0`..`.proyecto-5`, que ya no se usan.

### Que no entra

- El Gantt no cambia de color: sigue coloreando por persona con `custom_class` y su leyenda. `project_color` llega en el feed pero `/gantt` no lo usa.
- La paleta de personas (`PERSONA_CLASSES` y `.persona-N`) no se toca.
- No hay endpoint nuevo ni tabla nueva: es una columna mas en dos tablas.
- No se anaden dependencias.
- El motor de capacidad no se toca.
- La seccion 49 queda superada en la parte del color de proyecto: ya no es una clase calculada, es el color guardado.

### Decisiones tomadas

1. **El color se elige una vez y se guarda**: el backend lo decide al crear la fila y desde entonces es un dato mas, como el nombre. Al leer ya no hay que calcular nada.
2. **Una paleta cerrada de dieciocho**: son los unicos valores que aceptan la API y el selector. Con once proyectos en la demo los colores no se repiten; cuando se acaben, vuelve a salir el menos usado.
3. **El color se cuenta por tabla**: un departamento y un proyecto pueden compartir color, porque son dos catalogos distintos.
4. **El alta no pide color**: es lo menos intrusivo y lo que menos errores da. El backend elige el color menos usado, el formulario de alta se queda como estaba y el de modificacion trae la fila de circulos. Si el alta pidiera color, el usuario acabaria aceptando el primero de la lista y los colores se repetirian.
5. **El color no se puede soltar**: en la modificacion un `null` se rechaza. Un departamento o un proyecto sin color no tiene sentido en las vistas.
6. **El Gantt sigue siendo de personas**: el color del proyecto es para el Calendario y la Capacidad; el diagrama de Gantt no lo cambia.

## 51. Hoja de ruta post-v1

La v1 esta cerrada, salvo la exportacion `.ics`, que sigue pendiente. Esta seccion fija el orden de lo que sigue y el alcance del bloque nuevo de componentes interactivos (Kanban, Gantt y Calendario). El contrato comun de interaccion de las tres vistas esta en la §52. El orden de las funcionalidades post-v1 sale de `docs/comparativa-mercado.md`, que contrasta CorePlanner con OpenProject Enterprise (v17.7: su modulo de Resource management es add-on de pago), EstiMate (complementario: estima horas, no capacidad) y la categoria SaaS de capacity planning (Float, Resource Guru, Runn, Mosaic, Productive, Kantata): ninguna es self-hosted y todas cobran por persona.

### Orden

1. **Cerrar v1**: verificacion visual en navegador (Playwright) del modal unificado y del desglose de celda (que sigue siendo panel lateral); exportacion `.ics` (la unica funcionalidad v1 incompleta); deuda estructural, decidida item a item (CI, `LICENSE`, limite de intentos de login, N+1 de la configuracion).
2. **Componentes interactivos** (bloques A, B y C de esta seccion).
3. **Funcional post-v1**, en el orden de la comparativa:
   - **G2 Capacidad libre / forecast-lite**: capacidad libre por persona y semana como metrica de primera clase (no solo el estado rojo), y un modo contorno para tareas no confirmadas. No toca el esquema: es el informe y una vista.
   - **G1 Horas reales**: tabla `time_entries` (persona, tarea, fecha, horas) en centimas de hora enteras, con comparacion plan/real en la ventana semanal. Riesgo de adopcion, no tecnico.
   - **G3 Politica de capacidad**: umbral de aviso, umbral duro como aprobacion obligatoria, incidentes idempotentes por ventana.
   - **G5 MCP**: tools de solo lectura primero, escrituras despues.
   - **G4 Dependencias entre tareas**: `task_dependencies`, orden topologico, deteccion de ciclos, reprogramacion en cascada propuesta (nunca aplicada). Es lo mas caro.

### Bloque A: tablero Kanban

Hoy `KanbanView.vue` (353 lineas) tiene columnas por estado, arrastre propio (eventos nativos de raton, sin libreria) y alta/edicion de tarea desde el dialogo.

- **Alta inline**: un campo de nueva tarea al pie de cada columna, con el minimo (titulo, horas, responsable) y creacion al confirmar; el dialogo completo sigue disponible para el resto de campos.
- **Edicion inline**: editar titulo, horas y responsable desde la tarjeta sin abrir el dialogo; el dialogo es para descripcion, checklist, comentarios y actividad.
- **El alta inline precarga las fechas de hoy**: el backend exige `start_date` y `end_date`, asi que la tarea nace con las de hoy y el usuario las cambia despues en el dialogo.
- **Arrastre**: el actual se conserva y se completa: indicador de posicion al soltar, animacion del ghost, y la tarea cae donde se suelta, no en el principio de la columna.
- **Contadores por columna** (tareas y horas), coherentes con la escala de carga de la app. **Los totales los calcula el backend** con `Decimal` y llegan en el feed del tablero: el frontend no suma horas.
- **El orden se guarda**: `tasks.position` es la posicion dentro de la columna (proyecto + estado). Sin ella, una tarjeta no puede caer donde se suelta, porque el tablero se ordenaba por `(start_date, id)`.
- **Mover y reordenar son la misma operacion**: `PUT /api/projects/{id}/tasks/order` mueve la tarjeta a la columna destino y deja esa columna en el orden pedido, en una transaccion, con su entrada en la bitacora. La columna se reindexa sin huecos ni repeticiones.

### Bloque B: Gantt, con motor propio

Hoy el diagrama usa `frappe-gantt` (0.6.1) sobre el feed JSON que ya sirve el backend (`backend/services/gantt.py`).

- **Se retira `frappe-gantt`**: no queda ninguna dependencia nueva, y el motor propio es el unico sitio donde viven barras, arrastre, zoom, lineas y dependencias.
- **El feed no cambia**: el componente propio consume el mismo JSON del backend, con el mismo contrato. `project_color` y `custom_class` siguen llegando; lo que se pinta es lo que la vista pinte.
- **Barras**: por persona y por proyecto (los dos modos que ya hay), con el color guardado de la persona o del proyecto segun el modo.
- **Arrastre**: mover una barra cambia sus fechas; redimensionar un borde cambia el extremo correspondiente. La operacion es la misma que editar las fechas de la tarea desde la lista: mismo endpoint, mismos permisos, misma bitacora.
- **Zoom**: semana (por defecto), mes y rango completo; el eje de semanas sigue la convencion ISO de la app.
- **Lineas**: hoy, festivos (los que el motor ya calcula) y hoy, siempre visibles.
- **Crear y editar**: doble clic en el hueco de una fila crea una tarea en ese rango; clic en la barra abre el dialogo de detalle (el existente, `TaskDetailDialog`). El doble clic sobre una barra no crea nada.
- **El CSS propio** sustituye a `assets/gantt.css`, que hoy existe solo para ganar a la hoja de estilos de la libreria.

### Bloque C: calendario

Hoy `CalendarView.vue` (565 lineas) muestra el mes con los carriles de semana y el detalle del dia.

- **Arrastrar una tarea a un dia** cambia sus fechas a ese dia, conservando la duracion. El calendario es de dia y sin hora: el modelo de tareas tiene fechas, no horas, asi que no hay posicion dentro del dia ni franjas horarias.
- **Crear en el dia**: un dia con espacio libre permite crear una tarea de un dia en ese dia.
- **Editar en el dia**: el detalle del dia permite cambiar horas, responsable y estado de la tarea sin salir.
- **El mes sigue siendo una lista de semanas** (§47): el calendario no inventa una rejilla de dia por dia que contradiga la convencion de la app.
- **La semana de destino se resuelve por la altura del puntero**: en la vista de mes cada semana es un `<tbody>` de la tabla, con su `data-semana`, y las siete columnas de dia tienen el mismo ancho (`table-fixed`), asi que el dia sale de la coordenada horizontal y la semana de la vertical. La barra se arrastra solo si el proyecto de su tarea esta entre los editables de quien entra.

### Que no entra (bloques A, B y C)

- **Limites WIP por columna** en el Kanban: no hay caso de uso v1, y es la puerta a un tablero generico.
- **Editar el orden a mano**: el orden se cambia arrastrando, no con un menu de "mover arriba" o "mover abajo".
- **Dependencias en el Gantt** (flechas de predecesor, ruta critica): es G4, va aparte y es lo mas caro del conjunto.
- **Multi-proyecto en el Gantt**: el feed ya es de un proyecto; el Gantt global existe aparte.
- **Edicion colaborativa ni sincronizacion en tiempo real**: no entra en la v1 ni en esta hoja de ruta.
- **Campos personalizados ni tipos de tarea a medida** en ninguna de las tres vistas.

### Decisiones tomadas

1. **El orden manda**: cerrar v1 antes que nada, porque deja la base verificada; el bloque de componentes antes que las funcionalidades post-v1, porque G2, G1 y G3 se leen mejor sobre unas vistas ya interactivas; G4 al final, porque es lo que mas cambia al Gantt.
2. **El Gantt propio consume el feed actual**: no hay API nueva. Lo que cambia es el componente, no el contrato.
3. **Cada interaccion es la operacion que ya existe**: arrastrar una barra es editar sus fechas; soltar una tarjeta en el Kanban es cambiar su estado; mover una tarea en el calendario es cambiar sus fechas. Mismo endpoint, mismos permisos, misma bitacora. No hay operaciones especiales de vista.
4. **La barra de "premium" es coherencia, no adorno**: arrastre con previsualizacion, alta/edicion inline, y los colores y la escala de carga que ya usa el resto de la app. No entra ningun nuevo sistema de diseño.
5. **Lo que no entra se escribe**: los limites WIP, las dependencias y el multi-proyecto quedan fuera de los bloques A, B y C, no de la hoja de ruta: los primeros no entran en la v1, los segundos son G4.

## 52. Interaccion de las tres vistas de trabajo

Kanban, Gantt y Calendario son la misma operacion vista desde tres ejes: el tablero mueve una tarea entre estados, el Gantt la mueve en el tiempo, el calendario la mueve en el dia. Este bloque fija el contrato comun de interaccion para las tres, para que el acabado sea el de un componente unico y no el de tres piezas a medio gas.

### Que es motor y que no lo es

- **El Gantt si tiene motor**: hoy el render de barras lo hace `frappe-gantt`, que no se puede reutilizar por licencia ni por mantenimiento. El motor propio es el render y el arrastre del diagrama, sobre el feed JSON que ya sirve el backend (el contrato no cambia).
- **Kanban y Calendario no tienen motor que reemplazar**: el tablero ya arrastra con eventos nativos de raton (sin libreria) y el calendario ya se dibuja con los carriles de semana propios. Lo que les falta no es render, es completar el contrato de interaccion de esta seccion.
- **Lo comun no se repite**: la parte que las tres comparten (arrastre con previsualizacion, confirmar o anular, el dialogo de tarea) se construye una vez y la usan las tres. No hay un "motor de vistas" aparte: es el mismo contrato aplicado a tres renders distintos.

### El contrato comun

- **Toda interaccion es la operacion que ya existe**: soltar una tarjeta es cambiar el estado; mover una barra o redimensionar un borde es cambiar las fechas; arrastrar una tarea a un dia del calendario es cambiar sus fechas. Mismo endpoint, mismos permisos, misma bitacora. Ninguna vista inventa una operacion propia.
- **El gesto de arrastre se construye una vez**: `frontend/src/composables/useArrastre.js` tiene el esqueleto (umbral de 5 px, fantasma, `Escape`, el clic que sigue a un arrastre no cuenta) y el destino lo resuelve quien lo invoca: una columna en el Kanban, un desplazamiento en dias en el Gantt.
- **El arrastre se parece en las tres**: el mismo umbral de 5 px para distinguir pulsar de arrastrar (que el Kanban ya usa), el mismo ghost con previsualizacion de donde cae, el mismo anular con `Escape` o soltar fuera de objetivo, y la misma recarga de la vista al soltar: los datos los recalcula el backend, el cliente no calcula.
- **Crear y editar son los mismos en las tres**: doble clic (o el control de alta de la vista) crea con el minimo; clic en la tarea abre el `TaskDetailDialog` que ya existe. La edicion inline de una vista solo toca los campos que esa vista muestra (titulo, horas, responsable, fechas, estado), y el resto sigue en el dialogo.
- **El acabado premium es coherencia**: el color de la persona o del proyecto es el dato guardado (la paleta de §50), la escala de carga es la de la app, el dialogo es el `ModalDialog` unico. No entra ningun nuevo sistema de diseno ni ningun color nuevo.
- **El estado se ve, no se adivina**: cada vista muestra el resultado de la operacion en la misma pantalla (la celda o la barra ya recargada, la tarjeta ya movida), y el error de la operacion sale en el banner de la vista, no en un toast suelto.

### Por vista: lo que falta sobre el contrato

- **Kanban**: alta inline al pie de columna, edicion inline de titulo/horas/responsable, y que la tarjeta caiga en la posicion donde se suelta, no al principio.
- **Gantt**: el motor propio (barras, arrastre, resize de bordes, zoom semana/mes/completo, lineas de hoy y festivos, doble clic para crear y editar).
- **Calendario**: arrastrar una tarea a un dia conservando la duracion, crear en el dia y editar horas/responsable/estado desde el detalle del dia.

### Que no entra

- **Un motor de vistas comun**: lo comun es el contrato de interaccion y el dialogo, no un render compartido. Forzar un render unico para tres vistas con ejes distintos es mas caro que los tres y peor en cada una.
- **Multi-seleccion ni operaciones en lote**: no hay caso de uso v1.
- **Sincronizacion en tiempo real ni edicion colaborativa**: fuera de la hoja de ruta.

### Decisiones tomadas

1. **Un contrato, tres vistas**: lo que se disea una vez es el comportamiento (umbral, ghost, anular, confirmar, crear, editar, recarga), no el pixel. El pixel sigue siendo el de cada vista.
2. **El Gantt es el unico que cambia de motor**; Kanban y Calendario solo completan el contrato. Eso concentra el riesgo del bloque en una sola vista.
3. **El dialogo de tarea es la unica puerta de edicion completa**: las ediciones inline son atajos de los campos que la vista muestra, no segundas implementaciones.

## 53. Motor de Gantt propio

`frappe-gantt` se retira del frontend. El diagrama lo dibuja un motor propio, que es lo unico que queda en pie del Gantt: barras, arrastre, redimension, escalas, lineas y, mas adelante, dependencias. El feed del backend no cambia de contrato.

### Que entra

- `frontend/src/utils/ganttScale.js` (nuevo): las tres escalas (`Dia` 44 px por dia, `Semana` 14 px, `Mes` 5 px) y la aritmetica de dias.
- `frontend/src/utils/ganttLayout.js` (nuevo): el modelo del diagrama (eje, filas, barras, sombreado, linea de hoy) y las operaciones de arrastre (`snapDelta`, `moveRange`, `resizeRange`). Funciones puras: no tocan el DOM ni el estado.
- `frontend/src/components/gantt/`: el componente del diagrama (`GanttChart`), el eje (`GanttAxis`), la barra (`GanttBar`) y la cabecera de grupo (`GanttGroupRow`), mas la columna fija de nombres.
- `frontend/src/assets/gantt.css`: se queda con los tokens de color de persona; el CSS del diagrama pasa a ser propio.

### Decisiones tomadas

1. **Las fechas del motor son UTC a medianoche.** El feed trae cadenas ISO (`'2026-11-05'`) y se parsean como UTC: leer los campos locales desplazaria el dia segun el desfase horario del cliente. La aritmetica de dias va en enteros de milisegundos.
2. **La unidad es el dia.** Una barra cubre de `start_date` a `end_date`, ambos inclusive; su ancho es `(fin - inicio + 1) * pxPorDia`. Asi desaparece la ambiguedad del "ultimo instante" con que la libreria entregaba el final de la barra.
3. **El rango se expande a los limites de la escala**: en escala de dia, el rango de las barras; en la de semana, de lunes a domingo; en la de mes, del dia 1 al ultimo. Asi las celdas del eje no se salen del ancho del diagrama.
4. **El sombreado de festivos es de alcance global.** Los dias no laborables de persona o de departamento se ven en la pantalla Calendario laboral; en el Gantt solo se sombrean los globales, y los de medio dia con un tono mas suave. Los fines de semana se sombrean siempre.
5. **El permiso es por barra.** El Gantt global muestra tareas de muchos proyectos, asi que una barra es editable si el proyecto de su tarea esta entre los `editable_project_ids` del ambito de quien entra. Sin permiso no hay asas de redimension ni cursor de arrastre, pero el clic sigue abriendo el detalle.
6. **Crear solo cuando hay un proyecto en contexto.** El alta de tarea es por proyecto (`POST /projects/{id}/tasks`): se ofrece en el espacio del proyecto, con el filtro `?project=` puesto, o en una fila de grupo de proyecto. Sin un solo proyecto no hay alta.
7. **El motor no calcula horas ni capacidad.** Solo geometria: fecha, pixel. Al soltar, el backend recalcula y la vista recarga el feed.
8. **Optimista con recarga.** La barra se mueve al instante y, al terminar, se recarga el feed entero; lo que manda es lo que conteste el servidor. El error sale en el banner de la vista.
9. **El rango vive en la URL** con `?from=` y `?to=` (fechas ISO), los mismos nombres de parametro que usa la matriz de capacidad. Sin ellos, el rango es "Completo": del primer dia de las barras al ultimo. Los botones de rango mueven una unidad del eje; la escala (Dia, Semana, Mes) sigue siendo estado local de la vista.
10. **El teclado tiene un solo camino**: las flechas aplican el movimiento y `Shift` con las flechas redimensiona; `Intro` abre el detalle y `Escape` anula. No hay un modo de previsualizacion pendiente que haya que confirmar.
11. **El grupo se identifica por identificador, no por nombre.** Agrupar por persona, proyecto o departamento usa el identificador como clave y el nombre como etiqueta visible: dos personas con el mismo nombre son dos grupos.
12. **Los dias no laborables vienen de una peticion aparte.** El feed del Gantt no lleva festivos; se piden a `/non-working-days` en paralelo, con el rango visible, y solo se sombrean los de alcance global.
13. **El teclado mueve por unidad del eje.** Un dia en escala Dia, una semana ISO en escala Semana y un mes en escala Mes; `Shift` con las flechas redimensiona el extremo final con la misma unidad, y el rango sale siempre de `moveRange` y `resizeRange`, que recortan al otro extremo.
14. **Clic simple abre el detalle y doble clic en el hueco abre el alta.** El doble clic sobre una barra no crea nada. Tras un arrastre, el clic que sigue no abre el detalle.
15. **El alta necesita un proyecto en contexto**: el del filtro (ruta o `?project=`) o el del grupo de la fila cuando se agrupa por proyecto. Sin un solo proyecto no hay alta, y el subtitulo de la vista lo dice. Con el proyecto fijo, tampoco hay alta sin permiso de escritura.
16. **Las fechas se precargan con el dia del doble clic**; si ese dia no es laborable, con la semana laborable de esa semana, para que el alta nunca falle por rango sin dias laborables.
17. **Los miembros del proyecto se piden al abrir el alta** y se cachean en la vista por proyecto: una peticion por proyecto, no por alta.


### Que no entra

- **Dependencias y ruta critica**: es G4. El feed deja el hueco (`dependencies` sigue vacio) pero el motor no dibuja flechas.
- **Virtualizacion de filas**: se anade solo si se mide un retraso real con muchas barras; no por preventismo.
- **Arrastre tactil**: la primera entrega es de escritorio. En movil el diagrama se desplaza y se consulta, pero no se arrastra.
- **Multi-seleccion y edicion en lote**: no entran. El colapso de grupos si entra, y esta en la §61.
- **El backend**: no cambia. `backend/services/gantt.py` sigue igual, con su feed y su color guardado.

## 54. Capacidad libre y modo provisional

La matriz dice si alguien esta sobrecargado. No dice cuanto le queda libre, ni que pasa si se confirma un proyecto que todavia no esta firmado. Eso es lo que aporta el modo provisional.

### Que entra

- `projects.is_provisional`: un proyecto no firmado todavia. Lo marca el gerente en el formulario del proyecto. El estado del proyecto ("planning", "active") es su ciclo de vida y no dice nada de si esta firmado: son dos cosas distintas.
- El informe de capacidad separa la carga **confirmada** de la **provisional**: la celda lleva `hours` (la confirmada, la que cuenta) y `hours_provisional`, y el desglose por proyecto lleva `provisional` para poder distinguirlo en la vista.
- **Lo provisional no sobrecarga**: `is_overloaded` se calcula con la carga confirmada, porque un trabajo sin firmar no agota a nadie. El total de la persona lleva `total_hours` (confirmada) y `total_hours_provisional`.
- **La capacidad libre** se lee en el detalle de celda: lo que queda de la capacidad de
  esa persona en esa semana. La celda de la matriz no la enseña.
- Un interruptor **"Contar lo provisional"** en los filtros de la matriz, que cambia la lectura: sin el, solo cuenta lo firmado; con el, la celda se lee con todo lo planificado, que es la pregunta "¿y si se confirma?".

### Decisiones tomadas

1. **Lo provisional se marca a nivel de proyecto**, no de tarea: la pregunta es "¿puedo aceptar este proyecto?", y asi se marca el equipo entero de una vez.
2. **El reparto de horas no se descuadra**: las centimas de una tarea se reparten igual que antes y cada parte va a su acumulador (confirmada o provisional); la suma de las dos es la carga total de la tarea.
3. **La capacidad libre la calcula el frontend**, con la misma cadena que el ratio y el estado de carga (`utils/load.js`), a partir de la capacidad y la carga que ya llegan en la celda. El backend no manda un campo mas para eso.
4. **El interruptor vive en la URL**, como el resto del estado de vista: `?provisional=1`.
5. **La carga provisional se pinta en contorno** (borde discontinuo), no con un color nuevo: el patron de contorno ya existe en la app para el arrastre de la matriz.

### Que no entra

- **La simulacion "¿que pasa si acepto este proyecto?"**: es una vista de escenario con su propio informe, y va aparte.
- **Otros ejes de provisionalidad** (una tarea suelta, una persona a media jornada): el flag es de proyecto y ya.
- **Colores nuevos**: lo provisional se distingue por el contorno, no por un tono mas de la escala de carga.

## 55. Horas reales: el plan y lo registrado

La aplicacion sabe lo planificado. No sabe lo hecho. Toda la categoria (Float, Runn, Resource Guru, OpenProject, Leantime) compara las dos cosas, y es la funcion que CorePlanner no tenia.

### Que entra

- **La imputacion**: `time_entries` con la tarea, la persona, el dia, las horas y una nota opcional. Las horas se guardan en centimas enteras dentro del motor, nunca en coma flotante.
- **Quien imputa, lo hace sobre si mismo**: una persona crea y modifica sus propias imputaciones, y necesita ser miembro del proyecto de la tarea. Los permisos de lectura los tienen los que ven la tarea. En esta entrega nadie imputa por otra persona.
- **El informe de capacidad lleva el real por celda**: `hours_actual` con las horas registradas de esa persona en esa semana, para los mismos proyectos que el plan de la celda (plan y real tienen que ser comparables).
- **La ausencia de datos no es un cero**: si nadie ha imputado, `hours_actual` es `null`. Un cero afirmaria algo que el dato no sostiene; la interfaz lo presenta como "sin imputar", y a quien no imputa no se le penaliza.
- **Donde se registra**: en el detalle de la tarea, que es donde la persona ya esta mirando la tarea que acaba de hacer.
- **Donde se lee**: en el desglose de celda, junto al plan: las horas registradas de esa persona en esa semana y la diferencia con lo planificado.

### Decisiones tomadas

1. **La comparacion es semanal**: la capacidad y el plan son tasas semanales, asi que el real comparable es el de la semana (la misma logica que usa Leantime). Los datos se guardan de cualquier fecha, pero la lectura util es la de la semana en curso.
2. **El real se cuenta con el mismo alcance que el plan**: si la celda esta filtrada por proyecto, el real es el de ese proyecto. Un real mas amplio que el plan no se podria comparar.
3. **La diferencia la calcula el frontend**, restando las dos horas que llegan; el backend manda las dos y no un tercer numero derivado.
4. **El dato es un hecho, no una opinion**: se registra con la fecha en que se trabajo, no con la semana a la que se atribuye.

### Que no entra

- **Imputar por otra persona**: lo puede pedir quien dirige el equipo, pero es otro increment.
- **Una rejilla de partes de trabajo** (timesheet): la entrada minima es la tarea y el dia.
- **Facturacion, coste yWidget**: el coste por hora no es de este producto.
- **Comparar el real con el plan en la celda de la matriz**: la celda ya es densa; la lectura va en el desglose.
- **Corregir el plan a posteriori**: si el real se desvía, el plan se corrige en la tarea, como hasta ahora.

## 56. La politica de capacidad

La celda se pone roja cuando alguien supera su capacidad: eso informa, pero no gobierna. Con la politica, la celda lleva ademas una regla con dos umbrales: uno de aviso y otro que exige aprobacion.

### Que entra

- `capacity_policies`: el ambito (una persona o un departamento), el umbral de aviso y el umbral que exige aprobacion, y si esta activa. Es configuracion de la empresa, no de un proyecto: la define el gerente.
- El motor puro `backend/services/capacity_policy.py`: evalua las politicas sobre las celdas y devuelve el veredicto de cada persona y semana.
- El informe de capacidad lleva por celda el veredicto (`policy_verdict`) y la politica que se aplico.
- Una pestana nueva **"Politica de capacidad"** en la pantalla de Configuracion, con la lista de politicas y su alta y edicion.
- La celda de la matriz lleva una marca del veredicto y el detalle de celda explica el porque.

### Decisiones tomadas

1. **El ambito es la persona o el departamento**, no el proyecto: la celda de la matriz es persona x semana, y una politica de proyecto no se podria evaluar en esa celda sin inventarle una capacidad al proyecto.
2. **El limite de referencia es la capacidad de esa persona en esa semana**, el mismo numero que ya usa la sobrecarga. La politica dice "avisa al 80 % y exige aprobacion al 100 %" sobre ese numero; no hay importes absolutos.
3. **Sin politica aplicable no hay veredicto**: la celda se comporta como hasta ahora.
4. **La mas especifica gana**: la politica de la persona manda sobre la del departamento.
5. **La comparacion es de enteros**: `carga * 100 >= capacidad * porcentaje`. Ni coma flotante ni Decimal de mas.
6. **El veredicto es ortogonal al estado de carga**: una celda al 85 % esta en "carga media" y en "aviso" a la vez. El fondo de la celda no cambia (el color es el del estado); el veredicto anade una marca discreta y el detalle explica el motivo.
7. **El umbral duro no es una alerta**: abre un incidente que alguien tiene que resolver, y se abre en la misma transaccion que el cambio que lo provoco. El informe solo lee.

### Que no entra

- **El ambito de proyecto**, por lo dicho en el punto 1.
- **Umbrales como importe absoluto**: el limite es la capacidad.
- **Un color nuevo**: la marca del veredicto es discreta y no altera el fondo.
- **Avisos por correo o notificaciones**: no hay sistema de avisos en la aplicacion.
- **Reprogramar el plan al rechazar una aprobacion**: la reprogramacion se propone, nunca se aplica sola.

## 57. Los incidentes de capacidad

El umbral que exige aprobacion no es una alerta: es una obligacion. Cada vez que una persona lo supera, se abre un incidente que alguien tiene que resolver.

### Que entra

- `capacity_incidents`: la politica que se incumple, la persona, la semana, el estado (`pendiente`, `aprobada`, `rechazada`), la nota, cuando se abrio, cuando se resolvio y quien lo resolvio.
- **El incidente se abre en la misma transaccion que el cambio que lo provoco** (el alta, el cambio de fechas, la reasignacion o el borrado de una tarea). Si la mutacion falla, no hay incidente. El informe de capacidad no abre nada: solo lee el veredicto.
- **Uno por politica, persona y semana**: si ya hay un incidente para esa combinacion, no se abre otro. Uno resuelto **no se reabre**: fue un hecho que hubo que aprobar, no un estado que se recalcula.
- **Quien resuelve** es el jefe del departamento de la persona o el gerente. **Quien ve** el incidente: el gerente ve todos, el jefe de departamento los de su departamento y el tecnico solo los suyos.
- El incidente lleva **el estado actual** de la carga y la capacidad de esa semana, no el del momento en que se abrio: quien decide, decide viendo como esta ahora.
- Los incidentes llevan su propio rastro (estado, nota, quien y cuando): la bitacora de proyecto exige un proyecto y un incidente es de la empresa.
- En el **panel global** hay un bloque **"Necesitan aprobacion"** con la lista de los pendientes y la accion de aprobar o rechazar.

### Decisiones tomadas

1. **El aviso no abre nada**: solo el umbral que exige aprobacion abre incidente. Un aviso es un dato; una aprobacion es unadecision que alguien tiene que tomar.
2. **La carga que cuenta es la confirmada**: la provisional no abre incidentes, porque un trabajo sin firmar no se aprueba.
3. **Borrar una tarea no cierra el incidente**: el hecho occurred. Quien lo resuelve ve el estado actual y decide.
4. **No hay aviso por correo ni notificacion**: la aplicacion no tiene sistema de avisos, y no se introduce uno para esto.

### Que no entra

- **Reprogramar el plan al rechazar**: la reprogramacion se propone, nunca se aplica sola.
- **Historial de incidentes resueltos en el panel**: la consulta devuelve los pendientes; los resueltos se ven en la ficha del incidente.
- **Notificar a la persona cuya carga se rechaza**: no hay canal de aviso.

## 58. El servidor MCP

Un agente puede consultar la capacidad del equipo sin saber nada del dominio. El servidor MCP es la puerta: expone un catalogo de tools y responde preguntas que hoy solo se responden mirando la matriz.

### Que entra

- `backend/mcp_server/`: el servidor MCP por stdio, el cliente de la API y el catalogo de tools. El nombre lleva el sufijo `_server` a proposito: un paquete llamado `mcp` dentro de `backend/` ensombreceria el SDK `mcp` en cuanto `backend/` este en el `sys.path`.
- **El servidor es un cliente de la propia API**: usa un token Bearer y no toca la base de datos. Asi la autorizacion por proyecto y las reglas de visibilidad son **exactamente las de la API**: el agente ve lo que ve la persona de su token, y nada mas. No hay una segunda superficie de permisos que mantener.
- El token (`COREPLANNER_MCP_TOKEN`) y la URL de la API (`COREPLANNER_API_URL`) vienen del entorno. El token no se escribe en ningun fichero; si falta, el arranque falla con un mensaje claro.
- **Las tools de solo lectura**: `whoami` (quien es el token), `projects` (los proyectos visibles), `capacity_matrix` (la capacidad del equipo por persona y semana), `overloaded_people` (quien esta sobrecargado y cuanto), `project_capacity` (la capacidad de un proyecto), `actual_hours` (las horas reales registradas) y `tasks` (las tareas de un proyecto).
- Las tools devuelven un **resumen legible**, no el JSON crudo: el agente no necesita cada campo, y el informe entero le costaria contexto sin decirselo.
- **El catalogo es un contrato**: un test fija la lista exacta de tools. Anadir, renombrar o quitar una tool rompe el test a proposito.
- Los errores llegan al agente como un mensaje legible (un 403 dice "no tienes permiso"), sin traza.

### Decisiones tomadas

1. **Cliente de la API, no acceso directo a datos**: duplicar los permisos del backend en el servidor MCP seria una fuente de errores silenciosos, y el error se paga en la peor parte: el agente ve cosas que no deberia.
2. **Solo lectura primero**. Las tools de escritura (crear o mover una tarea) necesitaran una bandera explicita, porque un agente que escribe tiene que poder pararse.
3. **El SDK oficial como extra opcional**: la instalacion base no cambia y la CI sigue igual. El protocolo se actualiza con el.
4. **El token va en el entorno**: el servidor es una pieza mas del despliegue, no un fichero de secretos en el repositorio.
5. **El resumen antes que el volcado**: las tools dan la respuesta, no la materia prima.

### Que no entra

- **Tools de escritura**: van con su propia bandera y su propio contrato.
- **Enviar notificaciones o push**: el protocolo no lo pide y la aplicacion no tiene avisos.
- **Estado entre llamadas**: cada tool es una consulta independiente; no hay sesion ni memoria.
- **Servir el MCP por HTTP**: el transporte es stdio, que es lo que usan los clientes de escritorio.

## 59. Dependencias entre tareas

Hoy las tareas no saben nada unas de otras: el diagrama es una vista de barras y el plan se puede contradecir sin que nadie lo note. Con las dependencias, el diagrama dice que una tarea espera a otra, y la aplicacion avisa cuando el plan no lo respeta.

### Que entra

- `task_dependencies`: la tarea **dependiente**, la tarea **requisito** y el tipo del vinculo.
- **Dos tipos**: `precedes` (el requisito tiene que terminar antes de que empiece la dependiente; es la unica que afecta a la planificacion) y `relates` (vinculo sin efecto de orden, para dibujar una linea discontinua).
- Las dependencias son **dentro del mismo proyecto**: al crear un vinculo, las dos tareas tienen que ser del mismo.
- Un modulo puro, `backend/services/task_dependencies.py`, con cinco operaciones: la deteccion de ciclos, las violaciones de orden, el orden topologico (con `graphlib.TopologicalSorter` de la biblioteca estandar), la **cascada propuesta** y la **ruta critica**.
- La API: alta y borrado de vinculos, los requisitos y las dependientes de una tarea, y la consulta de la cascada propuesta.
- El feed del diagrama lleva los vinculos y, por tarea, si viola alguna dependencia: el Gantt los necesita para dibujar las flechas y marcar los choques.
- **En el diagrama** se dibuja una flecha por vinculo `precedes`, del final de la barra del requisito al inicio de la dependiente; los `relates` van discontinuos y sin punta. Una barra que viola el orden lleva un distintivo y lo dice en su `aria-label`.
- **Al arrastrar una barra**, antes de guardar se consulta la cascada propuesta. Si arrastra otras tareas, se abre un dialogo con la propuesta y **nada se guardado hasta que se decida**: aceptarla guarda la tarea arrastrada y las propuestas, o se guarda solo la arrastrada. Si la consulta falla, se guarda la arrastrada y se avisa.
- **En el detalle de la tarea** hay una seccion "Dependencias": los requisitos (con su tipo y un boton para quitar el vinculo) y las dependientes. Anadir un vinculo es un formulario con el selector de las tareas del proyecto (menos la propia) y el tipo. El 422 de un ciclo se muestra en el banner de la seccion, no se traga. Sin permiso de escritura, la seccion se lee pero no se edita.

### Decisiones tomadas

1. **Dos tipos, no seis**: los inversos de OpenProject (`follows`, `blocked`) son la misma arista vista del otro lado, y guardarlos duplica la informacion. Se guarda la arista en un sentido y la interfaz ofrece el otro.
2. **El ciclo se rechaza al crear el vinculo** (422), no se detecta despues: un grafo con ciclos no tiene orden topologico, y dejar que se formara dejaria el diagrama en un estado que nadie puede explicar.
3. **La violation**: la dependiente empieza antes de que el requisito termine. **El mismo dia no es violacion**: las fechas son inclusivas, asi que una tarea puede empezar el dia que termina la anterior.
4. **La cascada es una propuesta, nunca se aplica sola**: mover el Gantt de alguien sin avisar es la forma mas rapida de perder su confianza. La aplicacion propone y la persona acepta.
5. **La ruta critica es la cadena mas larga medida en dias de calendario**, con un desempate determinista. Es la lectura util de un grafo de dependencias; no un reloj de horas, porque aqui no hay horas por dia.
6. **Solo `precedes` cierra ciclos**: un vinculo `relates` no restringe nada, asi que no puede crear un ciclo.

### Que no entra

- **Dependencias entre proyectos**: el diagrama es por proyecto y la planificacion se decide dentro de el.
- **El reloj**: la duracion de una tarea son sus dias de calendario, no sus horas.
- **La reprogramacion automatica**: la cascada se propone.
- **Dependencias blandas** ("si puedes", "dependencia fuerte"): el tipo ya dice si el vinculo manda o no.

## 60. La exportacion a calendario (.ics)

El calendario del proyecto se puede bajar como un fichero `.ics` para importarlo en Google Calendar, Outlook o similar. Es la ultima pieza de la v1.

### Que entra

- Un formateador puro, `backend/services/ical.py`, que escribe el calendario segun RFC 5545.
- El endpoint `GET /api/projects/{id}/calendar.ics`, con `text/calendar` y descarga como fichero adjunto.
- Un boton **"Exportar .ics"** en el diagrama del proyecto, que baja el fichero. En la vista global (sin proyecto) el boton no aparece: la exportacion es por proyecto.

### Decisiones tomadas

1. **`DTEND` es exclusivo**: se escribe la fecha del ultimo dia de la tarea MAS UN DIA. Sin esa regla, el calendario muestra cada tarea un dia menos de lo que dura.
2. **El plegado cuenta octetos, no caracteres**: una linea no pasa de 75 bytes UTF-8, y el espacio de continuacion cuenta para el limite. Un titulo con acentos o con un emoji ocupa mas de un byte por caracter, asi que contar caracteres dejaria lineas demasiado largas.
3. **El `UID` es estable por tarea**: reimportar el fichero actualiza el evento en vez de duplicarlo.
4. **El fin de linea es CRLF**, como manda el formato.
5. **El texto se escapa**: barra invertida, punto y coma, coma y saltos de linea.
6. **La descarga lleva la cabecera de autorizacion**: el boton no puede ser un enlace, porque el navegador no manda el token. El frontend pide el calendario y lo baja como un fichero.
7. **Las tareas sin fechas no se exportan**: no hay fecha que poner en un calendario. Se quedan fuera, sin mas.

### Que no entra

- **Suscripciones**: el calendario se descarga, no se publica. Un `.ics` por URL con token seria un endpoint sin proteger.
- **Alarmas y recordatorios**: losCalendarios los ponen.
- **Tareas recurrentes**: no hay recurrencia en el modelo.
- **Cambios en el calendario sobre el estado**: el `.ics` es una foto; las horas y las dependencias no viajan en el formato.

## 61. El Gantt como componente de planificacion: lectura, resumen y colapso

El diagrama de Gantt deja de ser una lista de barras y se lee como un
componente de planificacion. Esta seccion fija lo que entra, con que reglas y
que queda fuera. No cambia el feed ni el modelo de tareas.

### Que entra

- **Zoom continuo**: los pixeles por dia suben hasta llenar el panel y, con un
  factor de detalle, dan mas detalle. Ctrl+rueda sobre el diagrama hace zoom (sin
  Ctrl la rueda desplaza) y el dia que esta bajo el puntero se queda donde
  estaba. El factor es estado local, como la escala: no va en la URL.
- **Panel de nombres redimensionable**, con un asa entre 160 y 480 px. El
  diagrama se recoloca solo, porque el ancho del panel es lo que fija la escala.
- **Modo ampliado** a pantalla completa, que se sale con `Escape`.
- **"Hoy"**: ademas de mover el rango, centra la columna de hoy.
- **Cruz de fecha**: al mover el raton, una linea vertical marca la columna y
  la cabecera lleva la fecha de ese dia.
- **Globo de la tarea**: al pasar por encima de una barra, sus datos (inicio,
  fin, duracion, avance y dependencias).
- **Barra de resumen del grupo**, de la primera a la ultima fecha de sus
  tareas, de solo lectura, que se sigue viendo con el grupo colapsado.
- **Colapsar grupos**: la cabecera de grupo es un boton con `aria-expanded` y
  el estado vive en la URL (`?collapsed=`), con claves por identificador.
- **Columnas elegibles** en el panel de nombres (persona, inicio, fin,
  duracion, horas, estado) y **ordenacion por cabecera** (`?cols=`, `?sort=`).
- **Fila resaltada**: la fila bajo el puntero se marca a la vez en la columna de
  nombres y en el diagrama, y la fila de la barra enfocada, con su propio tinte.
- **Vocabulario visual**: el diagrama usa el sistema de diseno de la aplicacion
  (sus colores salen de clases, no de hexadecimales sueltos) y los selectores
  segmentados y los campos de filtro son componentes comunes.
- **Ruta critica**: el feed del diagrama marca las tareas de la ruta critica de
  cada proyecto (la cadena mas larga en dias de calendario, con la funcion pura
  que ya existe). El diagrama las destaca con un interruptor (`?critical=1`):
  un marco en la barra y mas trazo en las flechas de la cadena, distinguido por
  forma y no solo por color.
- **Menu contextual**: con el clic derecho, o con `Mayus+F10` sobre la barra
  enfocada, sale un menu con las operaciones que ya existen: abrir el detalle,
  ir al tablero del proyecto, reasignar, cambiar el estado y copiar las
  fechas; en la cabecera de un grupo, colapsarlo o desplegarlo; en el hueco de
  una fila, crear una tarea ahi. Sin permiso de escritura, de la barra solo
  salen las dos primeras.

### Decisiones tomadas

1. **El factor de zoom puede bajar de 1 y subir hasta 8**: por debajo de 1 el
   rango se queda corto y aparece hueco a la derecha (que es lo que se ve al
   alejar); por encima, el panel se desplaza en horizontal. El boton "Ajustar al
   ancho" vuelve al 1, que es el estado en que el rango llena el panel. Para ver
   mas sitio, el rango se mueve con los botones, no con el zoom.
2. **El estado de lectura va en la URL y el de vista no**: columnas, orden y
   grupos colapsados son decisiones de como se lee el grafico y se comparten con
   un enlace. El factor de zoom y el ancho del panel son de la sesion.
3. **El resumen del grupo es de solo lectura**: mover un grupo entero es
   reprogramacion, y eso es la cascada propuesta, no un gesto de arrastre.
4. **La ordenacion es dentro del grupo**: el orden de los grupos es el del
   agrupamiento, no el que el usuario ordene.
5. **Las columnas no recalculan nada**: las horas son las del feed y la duracion
   son los dias inclusivos entre las fechas del feed. El frontend no suma.
6. **Un grupo colapsado no muestra sus flechas**: una dependencia cuyo extremo
   este en un grupo colapsado no se dibuja. El resumen del grupo sigue viéndose,
   que es la informacion que de verdad resume ese trabajo.

### Que no entra

- **Multi-seleccion y edicion en lote**: siguen fuera.
- **Eliminar una tarea desde el menu contextual**: es destructivo (borra sus
  comentarios y su checklist) y ya vive en el detalle de la tarea.
- **Editar el resumen de un grupo arrastrandolo**: es reprogramacion.
- **Columnas a medida**: las seis son fijas.
- **Deshacer y rehacer** de los gestos del diagrama: no hay historial de acciones
   en la aplicacion.

## 62. Los estados de tarea son de cada proyecto

Los estados de tarea dejan de ser una lista global fija. Cada proyecto define
los suyos: clave, etiqueta, color y avance. Un proyecto que trabaja con
"Revision" o "En espera" los tiene, y el tablero, el diagrama y el resumen los
usan. Los cuatro de siempre siguen existiendo, con el mismo nombre y el mismo
avance, para que a nadie le cambie el tablero sin querer.

### Que entra

- `task_statuses`: clave, etiqueta, color, avance (0-100) y orden en el tablero.
  La pareja proyecto y clave es unica.
- **Los cuatro por defecto** se siembran en todos los proyectos, nuevos o ya
  existentes:

  | Clave | Etiqueta | Color | Avance |
  | --- | --- | --- | --- |
  | `backlog` | Backlog | `#57606a` | 0 |
  | `in_progress` | En Desarrollo | `#1f6feb` | 50 |
  | `testing` | Pruebas (FAT/SAT) | `#bf8700` | 75 |
  | `done` | Completado | `#1a7f37` | 100 |

- La tabla `tasks` pierde la comprobacion que restringia el estado a esos cuatro
  valores: el estado es una clave del proyecto, no una lista cerrada.
- **La clave la genera el servidor** a partir de la etiqueta y no se puede
  cambiar: es lo que la tarea referencia.
- **El tablero** se dibuja con los estados del proyecto, en su orden. Una tarea
  con una clave que el proyecto ya no tiene no cae en ninguna columna.
- **El diagrama de Gantt** pinta el avance de la barra con el avance del estado
  de SU proyecto, no con una tabla global.
- **El resumen de proyectos** cuenta como completadas las tareas cuyo estado
  tiene avance 100 en su proyecto. No hay una clave "hecha" con categoria
  especial.
- **Una tarea nueva nace en el primer estado por orden** (hoy `backlog`).
- **Al mover una tarea**, la clave de destino tiene que existir en el
  proyecto: si no, 422.
- La API: listar (de un proyecto y de todos los proyectos visibles), crear,
  editar etiqueta, color y avance, reordenar, y borrar.
- **Borrar un estado en uso** exige indicar a que estado pasan sus tareas. Sin
  ese destino, la respuesta es 409 con el numero de tareas que lo usan. Las
  tareas se reasignan en la misma transaccion que el borrado, y la columna
  destino queda recompuesta (0..n-1, sin huecos ni repeticiones). El ultimo
  estado del proyecto no se puede borrar.
- En la vista de configuracion del proyecto, el gerente gestiona la lista:
  anadir, editar, reordenar y borrar, con el numero de tareas de cada estado a
  la vista.

### Decisiones tomadas

1. **Los cuatro por defecto son el contrato**: se siembran en todos los
   proyectos y su avance no se deja de tener. Un proyecto anade los que
   necesite encima, no los sustituye.
2. **La clave es inmutable y la pone el servidor**: es lo que referencia la
   tarea. Renombrarla seria una migracion de datos en cada tarea del proyecto,
   asi que la etiqueta es lo que se edita.
3. **El avance es un dato, no un tipo**: no hay estados terminales ni de
   transicion. "Completada" es la que tenga avance 100, y el diagrama usa ese
   mismo numero para pintar la barra.
4. **El color sale de la paleta cerrada de dieciocho**, la misma que el color
   de identidad de proyecto y de departamento. Es un color semantico de estado:
   no se confunde con la identidad porque vive en su propia columna y nunca
   pinta un proyecto. Sin color, la interfaz usa el suyo por defecto.
5. **La siembra va en el alta del proyecto**, no en una funcion que se pueda
   olvidar: asi todo proyecto, venga de donde venga, tiene sus estados. La
   migracion rellena los que ya existian y no se repite.
6. **Borrar es una reasignacion, no un borrado en seco**: un estado con tareas
   no puede quedar huerfano. El numero de tareas sale a la vista antes de
   borrar, como el uso de una competencia.
7. **El estado no va a la bitacora**: cambiar la configuracion de los estados no
   es un movimiento de trabajo. Queda pendiente.
8. **Los estados los configura el gerente de empresa**: los endpoints de
   escritura usan `require_manager()`, el mismo permiso que crear y editar el
   proyecto; no hay permiso por proyecto para esa configuracion.

### Que no entra

- **Copiar los estados de otro proyecto** o partir de una plantilla.
- **Transiciones obligatorias**: que no se pueda pasar de "Revision" a
  "Completado" sin pasar por "Pruebas".
- **Colores libres**: la paleta es cerrada, como en el resto de la aplicacion.
- **Renombrar la clave** de un estado.
- **Historial de los cambios** en la configuracion de los estados.

## 60. Motor de calendario propio

El calendario deja de ser un par de componentes que pintan una tabla y pasa a ser un motor propio, con la misma arquitectura que el del Gantt (§53): modulos puros para el reparto y la geometria, componentes que pintan y miden, y una vista que decide. La rejilla gana el juego de interacciones del Gantt: mover, redimensionar, teclado, menu contextual, globo y alta en un dia concreto. El feed del backend no cambia de contrato.

### Que entra

- `frontend/src/utils/calendarLayout.js` (nuevo): el reparto de la rejilla. `buildWeekLayout` reparte las tareas de una semana en filas por persona y en carriles; `celdasDeCarril` convierte un carril en las celdas de la fila. Funciones puras: no tocan el DOM ni el estado.
- `frontend/src/utils/calendarGeometry.js` (nuevo): el hit-test sobre una geometria ya medida. `hitTestDia` devuelve la semana, la columna y la fecha que caen bajo el puntero; `columnaDesdeX` la columna; `esLaborable` y `diaLaborable` dejan el destino en dia laborable.
- `frontend/src/utils/calendarMetrics.js` (nuevo): las medidas fijas de la rejilla.
- `frontend/src/composables/useCalendarioDrag.js` (nuevo): el gesto de mover y redimensionar, sobre el esqueleto comun `useArrastre`.
- `frontend/src/composables/useCalendarioEstado.js` (nuevo): el estado de la vista (mes, semana, dia) y su ida y vuelta con la URL.
- `frontend/src/components/calendar/`: la tabla con un `<tbody>` por semana (`CalendarGrid`), las filas de una semana (`CalendarWeek`), la cabecera de dias (`CalendarDayHeader`), la barra (`CalendarBar`) y el globo de la tarea (`CalendarTooltip`).
- `WeekLanes.vue` y `WeekGrid.vue` se sustituyen: no quedan alias ni envoltorios.

### Decisiones tomadas

1. **El motor es HTML, no SVG.** La rejilla es una tabla: una fila por persona y una columna por dia, con celdas que se fusionan (`colspan`) para que una tarea ocupe los dias que ocupa. El Gantt dibuja barras sobre una linea de tiempo; el calendario no tiene eje ni escala.
2. **La geometria se mide en el componente y se decide en un modulo puro.** La tabla mide su caja, el ancho de la columna de nombres, el ancho de columna de dia y el rango vertical de cada semana; con esos numeros, `hitTestDia` decide que dia cae bajo el puntero. La vista no consulta el DOM por selector. La medicion se hace al empezar el gesto y se fija durante el gesto: el desplazamiento del mes no puede cambiar la geometria a mitad de arrastre.
3. **El fin de semana se ve y no lleva barras.** La semana tiene siete columnas; sabado y domingo salen atenuados. El motor de capacidad solo reparte horas entre dias laborables, de modo que las barras se recortan a ellos: una tarea que empieza un sabado entra el lunes y una que acaba un domingo sale el viernes.
4. **El destino de un arrastre cae siempre en dia laborable**: un sabado se resuelve al viernes y un domingo al lunes. La barra nunca se queda en un dia que el motor de capacidad no cuenta.
5. **Mover conserva los dias laborables y redimensionar recorta al otro extremo.** La duracion se cuenta en dias laborables, no en dias naturales: el fin de semana no se come dias. El PATCH es el mismo (`dateChangePayload`). Las flechas del teclado y los items del menu mueven y alargan tambien un dia laborable.
6. **El arrastre se ve como el del Gantt**: una pilora con la franja del color del proyecto, la etiqueta de la tarea y el rango; la barra arrastrada baja al 60 %; el rango nuevo se sombrea en la fila de la persona de la tarea, no en la columna entera; y el globo se esconde mientras dura el gesto.
7. **Las asas solo aparecen donde se ve el extremo.** Una tarea que empieza antes de la semana no se redimensiona por el inicio desde esa semana: el asa se reserva al segmento que contiene el extremo real.
8. **El permiso es por barra**, igual que en el Gantt: sin permiso de escritura en el proyecto de la tarea no hay arrastre, no hay asas y el teclado no mueve nada; el clic sigue abriendo el detalle.
9. **El teclado tiene un solo camino**: las flechas mueven la barra un dia laborable, `Mayus` con las flechas alarga o acorta, `Intro` abre el detalle y las flechas arriba y abajo cambian de barra. Una sola barra tiene el foco (`tabindex` 0) y su `aria-label` describe la tarea y si es de solo lectura.
10. **El menu contextual depende del contexto**: el de la barra abre el detalle y mueve o redimensiona un dia; el del hueco abre el dia y ofrece el alta, que solo aparece si hay proyecto en contexto y permiso de escritura. `Mayus+F10` o la tecla `Menu` abren el de la barra enfocada.
11. **El globo es decorativo**: repite lo que ya dice la etiqueta accesible de la barra, asi que no captura el puntero ni se anuncia.
12. **El alta necesita un proyecto en contexto** y permiso de escritura: doble clic en un hueco, o el item del menu. El dia queda puesto en el formulario.
13. **El estado de la vista vive en la URL** (`view`, `month`, `day`) y lo lleva un composable. Los valores por defecto no se escriben, los parametros invalidos se ignoran y los filtros de proyecto y departamento no se tocan.
14. **El guardado se confirma con un aviso flotante** y el fallo sale en el banner de la vista: un fallo, un aviso. Ningun error cierra la sesion.
15. **El motor no calcula horas ni capacidad.** Solo coloca la tarea en las columnas que ocupa.
16. **La vista ocupa el alto disponible y no hay scroll de pagina.** La raiz de la vista es una columna flex (`h-full min-h-0`): la cabecera y los filtros no encogen y la rejilla se queda con lo que sobra, desplazandose dentro de su marco. Es el mismo contrato que el Gantt: un solo scroll vertical.
17. **El modo ampliado** saca la vista del armazon (`fixed inset-0`) y la pone en la ventana entera. `Escape` sale, salvo que haya un dialogo abierto o un arrastre en curso: en esos casos el Escape es del dialogo o del gesto.
18. **Cada vista se pinta sola.** La rejilla mensual, la semanal y la de dia son excluyentes: la vista de dia no aparece debajo del mes.

### Que no entra

- **La rejilla horaria o la vista de agenda**: el feed trae fechas, no horas por dia.
- **El desglose de horas del dia**: lo reparte el motor de capacidad y no viaja en el feed.
- **El calendario por persona**: el color de la tarea ya dice quien la lleva.
- **Arrastre tactil**: la primera entrega es de escritorio.
- **El backend**: no cambia. El calendario sigue leyendo el feed del Gantt y los dias no laborables.

## 63. Marca configurable de la organizacion

El nombre y la marca de la aplicacion son de la empresa, no del producto: el gerente los sustituye desde Configuracion > Marca, sin recompilar. Por defecto se ve "CorePlanner" y una marca grafica abstracta; el distintivo "CP" se retira del producto por ambiguedad.

### Que entra

- `OrganizationBranding` (nuevo): una fila unica de la marca, con `id` siempre 1. Guarde el nombre de la aplicacion, el fichero del logo, el fichero del logo de la pantalla de acceso y el mensaje de acceso. Un campo a `NULL` significa "usa el valor por defecto".
- `GET /api/branding`: **la unica ruta publica que expone datos de la organizacion**, porque la pantalla de acceso la necesita antes de autenticar. Devuelve exactamente cuatro campos (`app_name`, `logo_url`, `login_logo_url`, `login_message`) y nada mas: cualquier otro dato de la organizacion que se colara ahi seria publico. (El catalogo de competencias y los dias no laborables tambien se leen sin token, pero no dicen quien es quien ni dan acceso a nada.)
- `PATCH /api/branding`, `POST /api/branding/logo` y `DELETE /api/branding/logo`: del gerente. El PATCH es parcial (lo ausente no se toca; el vacio y el null explicito limpian). El logo va en `slot=app` o `slot=login`.
- `backend/services/branding.py`: la validacion pura. El tipo se decide por los **primeros bytes** del fichero, nunca por la extension ni por el `Content-Type` que envia el cliente: los dos los puede falsificar quien sube. Sin Pillow y sin dependencias nuevas: las dimensiones se leen de la cabecera.
- Limites del logo: **512 KB** y **1024 x 1024 px**. El SVG solo tiene limite de peso, y se rechazan los que declaran `<!DOCTYPE` o `<!ENTITY`.
- `backend/uploads/branding/`, fuera del control de versiones: escritura atomica, nombre fijo por ranura (`logo.<ext>`, `login.<ext>`) y sin ficheros huerfanos al cambiar de extension. La URL lleva el `mtime` como cache-busting.
- `frontend/src/stores/branding.js`: la marca del cliente. Se carga sin token y sin bloquear el primer pintado; si la peticion falla, se conservan los valores por defecto.
- `frontend/src/components/settings/BrandingPanel.vue` y la pestana "Marca" de Configuracion (solo del gerente): nombre, logo de la aplicacion, logo y mensaje de la pantalla de acceso.
- `frontend/public/favicon.svg`: la marca por defecto, un glifo abstracto de carga por semana, sin letras.

### Decisiones tomadas

1. **El tipo del fichero se decide por los bytes, no por lo que dice el cliente.** La extension y el `Content-Type` los puede escribir cualquiera: un ejecutable renombrado a `.png` con `Content-Type: image/png` se rechaza. El motivo del rechazo va en el `detail` del 422, en espanol.
2. **La marca se decide en un solo sitio y en un solo orden**: logo propio, si no badge con la inicial del nombre, si no la marca por defecto. Los tres sitios (lateral, pantalla de acceso y pestana del navegador) aplican la misma regla.
3. **El GET publico expone cuatro campos y nada mas.** Es la unica ruta sin token que expone datos de la organizacion: ampliar su respuesta es ampliar lo que se ve sin entrar.
4. **La pantalla de acceso tiene su propio logo y su propio mensaje.** El logo de acceso cae al de la aplicacion cuando no hay uno propio. Los colores, fondos y plantillas del login quedan fuera: la personalizacion es de la marca, no del tema.
5. **Los ficheros servidos desde `/uploads` llevan `Content-Security-Policy: sandbox` y `nosniff`.** Un SVG servido desde el propio origen podria ejecutar scripts si se abriera directamente: con la cabecera, no.
6. **El nombre y el mensaje se limpian con el vacio explicito.** El vacio y el `null` explicito borran el texto; lo ausente no toca nada.

### Que no entra

- **Multi-organizacion**: la marca es de la empresa, y hay una sola fila.
- **Colores, tipografias o fondos propios del login**: es una personalizacion del tema, no de la marca.
- **Registro en la bitacora de actividad**: la marca no se audita.
