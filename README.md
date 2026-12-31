# TaskFlow Personal 1.3.3

Esta rama contiene la edición personal de TaskFlow 12.36. El origen es `novaprimegt-coder/TaskFlow_Sistem` en la revisión `8c505059a390c4b2734d2dec1b4d626143dbfe7a`. La rama principal de PRUEVA mantiene la demostración anterior.

## Uso

Abre la dirección protegida del proyecto de Vercel. Si Vercel solicita acceso, usa la cuenta propietaria del proyecto. En TaskFlow abre el perfil y entra con tu cuenta habitual para recuperar tus datos. El uso local sin conexión requiere una primera carga completa en ese dispositivo. En dispositivos compartidos, ten presente que el navegador conserva los datos locales.

La copia usa el mismo proyecto Firebase `taskflow-b0ece`, la misma autenticación y el mismo espacio por usuario. Los cambios sincronizados, los reinicios y la eliminación de la cuenta afectan también al sistema original. Las preferencias de esta edición solo modifican los datos de uso personal. Los campos exclusivos de la aplicación original se conservan al guardar las preferencias.

## Funciones

- Hábitos, tareas, cursos, categorías, búsqueda y rutinas sin cuotas por plan.
- Progreso, rangos, recompensas, las cinco rutinas originales y el presupuesto 50/30/20.
- Historial financiero y de canjes sin recortes automáticos en esta edición.
- Importación y exportación de rutinas JSON, sonidos, perfil y recuperación de cuenta.

Se retiraron los anuncios, la segmentación publicitaria, los planes de pago, el procesamiento de compras, las comunidades, las cuentas comerciales y la venta de rutinas. Se mantienen las reglas de progreso, las validaciones de formato y las protecciones de cuenta. La capacidad depende del dispositivo, Firebase y Vercel.

## Ejecución

Con Node.js ejecuta `node build.mjs` desde esta carpeta. El directorio `dist` contiene la aplicación y su entrada `index.html`. Sírvelo por HTTPS o en localhost. El proceso comprueba los recursos locales y la integridad de los archivos de audio. La caché sin conexión solo incluye recursos estáticos de la copia.

Este repositorio es público. La protección de acceso corresponde al proyecto de Vercel. Mantén habilitada la autenticación de Vercel en todos los despliegues. No guardes credenciales administrativas, sesiones, datos personales ni archivos de configuración privados en el repositorio.

## Guía espiritual · 1.1.0

Módulo exclusivo de la rama personal. La reflexión inicial aparece una vez por cuenta y navegador después de autenticar en Firebase; en Ajustes se puede habilitar la reflexión al primer acceso de cada día. El chat se abre desde Acciones rápidas → Guía espiritual. Utiliza un motor local de orientación temática (no IA generativa), citas exactas y búsqueda en toda la Biblia. Las conversaciones son temporales y no se transmiten al servidor; recordar temas generales en este dispositivo es opcional y se pueden borrar. No requiere suscripciones ni claves nuevas.

Texto: Santa Biblia, Reina-Valera 1909, dominio público, [eBible.org](https://ebible.org/details.php?id=spaRV1909), archivo spaRV1909_vpl.txt; 66 libros y 31.102 registros (incluidos 18 marcadores vacíos de versificación de la edición fuente). El texto comprimido se distribuye en partes y el proceso de compilación verifica su SHA-256 y lo integra como recurso local, sin consultas externas durante el uso.

## Planificación personal · 1.3.3

Inicio → Mi tiempo disponible: registra descanso, compromisos recurrentes, fechas puntuales o actividades en días alternos. Se descuenta la unión de intervalos (sin duplicar los solapamientos), incluyendo las categorías de hábitos programadas, y se muestran los espacios libres minuto a minuto. Las rutinas internas sin horario y las tareas sin duración deben contabilizarse como compromisos si ocupan tiempo. Las categorías de hábitos admiten hora de inicio y duración editable; el final se calcula automáticamente, incluso al cruzar medianoche. Las tareas pueden tener hora de entrega; pendientes a uno o dos días se señalan en verde y el día de entrega en rojo. No cambia el mecanismo existente de puntuación o penalización. Los datos se conservan con los mecanismos de guardado/sincronización existentes, en campos exclusivos de esta edición; la interfaz de la aplicación original no se modifica. Las políticas no se muestran en el clon. La guía espiritual mantiene su funcionamiento y adopta la paleta de TaskFlow.

Los compromisos pueden tener fechas de vigencia, prioridad y confirmación manual por fecha. Un bloque prioritario pausa únicamente los tramos superpuestos de otros compromisos y categorías en la planificación; el descanso, historial, puntuación y penalizaciones no se modifican. Se puede elegir una fecha de inicio del cálculo de hábitos para planificar etapas sin eliminar categorías.

Importación voluntaria mediante JSON local con formato taskflow-personal-schedule-v1: valida los horarios, añade bloques sin duplicarlos, permite ajustes de descanso por día y requiere guardar el borrador explícitamente. No se incorporan datos personales al código ni se alteran las categorías o tareas.

La tarjeta grande de disponibilidad se retiró del inicio; el horario sigue en el menú. La fuente preparada para el propietario se obtiene con autenticación individual desde una variable sensible del proyecto privado y se aplica una sola vez, preservando una copia del horario anterior. No hay datos personales en el repositorio.
