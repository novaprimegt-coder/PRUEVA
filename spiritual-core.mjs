/* Reina-Valera 1909 · motor local, sin servicios externos ni IA generativa. */
export const BOOKS = Object.fromEntries('GEN:Génesis|EXO:Éxodo|LEV:Levítico|NUM:Números|DEU:Deuteronomio|JOS:Josué|JDG:Jueces|RUT:Rut|1SA:1 Samuel|2SA:2 Samuel|1KI:1 Reyes|2KI:2 Reyes|1CH:1 Crónicas|2CH:2 Crónicas|EZR:Esdras|NEH:Nehemías|EST:Ester|JOB:Job|PSA:Salmos|PRO:Proverbios|ECC:Eclesiastés|SOL:Cantares|ISA:Isaías|JER:Jeremías|LAM:Lamentaciones|EZE:Ezequiel|DAN:Daniel|HOS:Oseas|JOE:Joel|AMO:Amós|OBA:Abdías|JON:Jonás|MIC:Miqueas|NAH:Nahúm|HAB:Habacuc|ZEP:Sofonías|HAG:Hageo|ZEC:Zacarías|MAL:Malaquías|MAT:Mateo|MAR:Marcos|LUK:Lucas|JOH:Juan|ACT:Hechos|ROM:Romanos|1CO:1 Corintios|2CO:2 Corintios|GAL:Gálatas|EPH:Efesios|PHI:Filipenses|COL:Colosenses|1TH:1 Tesalonicenses|2TH:2 Tesalonicenses|1TI:1 Timoteo|2TI:2 Timoteo|TIT:Tito|PHM:Filemón|HEB:Hebreos|JAM:Santiago|1PE:1 Pedro|2PE:2 Pedro|1JO:1 Juan|2JO:2 Juan|3JO:3 Juan|JUD:Judas|REV:Apocalipsis'.split('|').map(s=>s.split(':',2)));
export const norm=s=>String(s).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim();
export function readBible(raw){
 const all=raw.trim().split(/\r?\n/).map(line=>{const m=line.match(/^([A-Z0-9]+) (\d+):(\d+) (.*)$/);if(!m||!BOOKS[m[1]])throw Error('Versículo no válido');return {key:m[1]+' '+m[2]+':'+m[3],book:m[1],chapter:+m[2],verse:+m[3],text:m[4],search:norm(m[4])}});
 const map=new Map(all.map(v=>[v.key,v]));
 if(all.length!==31102||map.size!==31102||new Set(all.map(v=>v.book)).size!==66)throw Error('Biblia incompleta');
 return {all,map};
}
export const ref=v=>BOOKS[v.book]+' '+v.chapter+':'+v.verse;
const topic=(label,words,refs,advice,question)=>({label,words:words.split('|'),refs:refs.split('|'),advice,question});
export const TOPICS={
 negocio:topic('Trabajo y negocio','negocio|venta|coco|cliente|empresa|trabajo|emprend|deuda|dinero|pago|salario|sueldo|ingreso|ganancia|ganar|finanz|econom|pobreza|prestamo|comprar|ahorro|inversion|empleo|factura|gasto|capital|rentab|presupuesto|mercado','PRO 21:5|PRO 16:3|LUK 14:28|PRO 22:7|PRO 10:4|COL 3:23','La prudencia y la diligencia importan: revisa tus recursos, tus responsabilidades y el próximo paso que puedes dar. La fe no garantiza ingresos ni elimina el riesgo.','¿Qué decisión concreta está pesando más: las ventas, las deudas o el trabajo?'),
 relaciones:topic('Relaciones','pareja|relacion|novia|novio|espos|matrimonio|familia|amigo|discusion|pelea|perdon|separacion|amor|traicion|conflicto|reconcili|ruptura|divorcio','JAM 1:19|EPH 4:32|PRO 15:1|ROM 12:18|1CO 13:4|COL 3:13','Procura escuchar antes de responder y actuar con respeto. Perdonar no significa tolerar maltrato ni renunciar a límites seguros.','¿Qué es lo que más te preocupa de esa relación?'),
 ansiedad:topic('Paz y preocupación','ansiedad|miedo|temor|preocupa|estres|angustia|nervio|panico|insomnio','PHI 4:6|PHI 4:7|PSA 56:3|MAT 6:34|1PE 5:7|ISA 41:10','No tienes que resolver todo a la vez. Haz una pausa, identifica lo que puedes controlar y busca apoyo si la preocupación te supera.','¿Hay un problema específico que puedas afrontar hoy?'),
 duelo:topic('Consuelo y tristeza','triste|duelo|luto|murio|muerte|perdi|perdida|solo|soledad|lloro|deprim|dolor|desanim','PSA 34:18|MAT 5:4|PSA 147:3|2CO 1:3|2CO 1:4|JOH 14:27','El dolor merece tiempo y compañía. No necesitas aparentar fortaleza; pedir ayuda y expresar lo que sientes también puede ser un acto de valentía.','¿Quieres hablar de lo que te está haciendo sentir así?'),
 disciplina:topic('Disciplina y perseverancia','disciplina|pereza|procrast|rutina|habito|meta|estudio|rendirse|fracaso|motiv|constancia|esfuerzo|concentr|objetivo|desorden|persever','GAL 6:9|PRO 24:16|HEB 12:1|2TI 1:7|PRO 6:6|PHI 3:14','Concéntrate en un paso alcanzable y repítelo. La constancia no exige castigarte por descansar ni por cometer errores.','¿Qué pequeño paso puedes completar hoy?'),
 fe:topic('Fe y valentía','dios|fe|orar|oracion|pecado|espiritual|duda|creer|david|goliat|valentia|esperanza','1SA 17:47|JOS 1:9|PSA 46:1|ROM 15:13|JAM 1:5|PSA 27:1','La historia de David invita a perseverar con confianza y prudencia frente a las dificultades. No promete que cualquier resultado que deseemos vaya a ocurrir.','¿Qué situación te gustaría afrontar con más confianza?'),
 salud:topic('Salud y descanso','salud|enfermed|enfermo|sintoma|medico|hospital|dormir|sueño|fatiga|cansancio|agotamiento|descans','MAT 11:28|MAR 6:31|PSA 23:4|PSA 121:2','El descanso y el cuidado importan. La reflexión espiritual puede acompañarte, pero no sustituye atención médica ni tratamiento.','¿Qué apoyo o cuidado necesitas en este momento?'),
 general:topic('Esperanza y sabiduría','','PSA 119:105|PRO 3:5|JAM 1:5|PSA 37:5|ROM 15:13|JOS 1:9','Tómate un momento para reflexionar y elegir una acción sensata. No tienes que encontrar todas las respuestas de inmediato.','¿Podrías contarme un poco más sobre lo que estás viviendo?')
};
export function identify(message){
 const s=norm(message),tokens=s.split(/[^a-z0-9]+/).filter(Boolean);
 let best='general',max=0;
 for(const [id,t] of Object.entries(TOPICS)){
  let score=0;
  for(const w of t.words.filter(Boolean)){const k=norm(w);if(tokens.some(token=>k.length<=3?token===k:token.startsWith(k)))score+=id==='fe'?1:3}
  if(id==='negocio'&&/mejorar.*ingres|ganar.*dinero|salir.*deuda|no.*empleo|vender.*mas|aumentar.*venta|finanzas|salario|ingresos/.test(s))score+=10;
  if(id==='relaciones'&&/mi pareja|mi relacion|mi familia|no me escucha/.test(s))score+=8;
  if(id==='ansiedad'&&/no puedo dormir|tengo miedo|me preocupa/.test(s))score+=7;
  if(id==='duelo'&&/falleci|perdi a|se murio|extrano a|me siento solo/.test(s))score+=8;
  if(score>max){best=id;max=score}
 }
 return best;
}
export function picks(bible,topicId,turn=0){
 const t=TOPICS[topicId]||TOPICS.general;return [t.refs[turn%t.refs.length],t.refs[(turn+1)%t.refs.length]].map(k=>bible.map.get(k)).filter(v=>v?.text);
}
export function lookup(bible,input){
 const q=norm(input);for(const [code,name] of Object.entries(BOOKS)){
  for(const title of [norm(name),norm(code)]){
   if(!q.startsWith(title+' '))continue;
   const m=q.slice(title.length).trim().match(/^(\d+)(?::(\d+)(?:-(\d+))?)?$/);
   if(m)return bible.all.filter(v=>v.book===code&&v.chapter===+m[1]&&(!m[2]||v.verse>=+m[2]&&v.verse<=+(m[3]||m[2])));
  }
 }
 const words=q.split(/[^a-z0-9]+/).filter(w=>w.length>=4&&!['quiero','donde','sobre','dice','como','para','esta','tengo'].includes(w));
 if(!words.length)return [];
 return bible.all.map(v=>({v,score:words.reduce((s,w)=>s+(v.search.includes(w)?1:0),0)})).filter(x=>x.score>0).sort((a,b)=>b.score-a.score).slice(0,20).map(x=>x.v);
}
export function crisis(message){return /suicid|matarme|quitarme la vida|no quiero vivir|hacerme dano|autolesion|me va a matar|me golpea|abuso fisico/.test(norm(message))}

// Cada reflexión vincula una cita real a una historia bíblica relacionada.
// El relato es una síntesis explicativa, no una cita bíblica.
const story=(key,title,story,source,step)=>({key,title,story,source,step});
export const STORIES={
 general:[
  story('1SA 17:47','La valentía de avanzar','El ejército de Israel llevaba días ante Goliat. David, que había llegado para llevar provisiones a sus hermanos, escuchó su desafío. Rechazó una armadura que no sabía usar, recogió cinco piedras y salió a su encuentro con la honda que conocía. La victoria no nació de parecer más fuerte que su adversario, sino de enfrentar la situación con los recursos que tenía y su confianza en Dios.','1 Samuel 17:17–50','Identifica el desafío que tienes delante y da un paso concreto con lo que ya tienes.'),
  story('JOS 1:9','Un comienzo incierto','Moisés había muerto, y Josué heredó una tarea enorme: guiar al pueblo de Israel hacia una tierra desconocida. Dios le pidió fortaleza y obediencia. Josué no esperó a que la incertidumbre desapareciera; impartió instrucciones para preparar la marcha.','Josué 1:1–11','No necesitas tener todas las respuestas para actuar con responsabilidad hoy.'),
  story('GEN 50:20','Tu historia continúa','Los hermanos de José lo vendieron y su vida dio un giro doloroso. En Egipto pasó por una acusación injusta y varios años de dificultad antes de interpretar los sueños de Faraón. Cuando sus hermanos llegaron a buscar alimento, José pudo ayudarlos. Aquel daño no fue el final de su historia.','Génesis 37; 39–45; 50:15–21','No conviertas una etapa difícil en una sentencia sobre todo tu futuro.'),
  story('EST 4:14','El valor de tu oportunidad','Ester conoció el peligro que amenazaba a su pueblo. Mardoqueo le recordó que su posición podía servir para intervenir. Ella pidió ayuno, sopesó el riesgo y se presentó ante el rey. No fue una decisión impulsiva, sino un acto de preparación y valor.','Ester 4:10–17; 5:1–3','Pregúntate qué oportunidad tienes y cómo utilizarla con prudencia.')
 ],
 negocio:[
  story('GEN 41:35','Construye para los tiempos difíciles','Faraón soñó con siete vacas robustas devoradas por siete vacas flacas. José explicó que habría abundancia seguida de hambre y propuso guardar una parte de las cosechas. Durante los años buenos, Egipto hizo reservas; cuando la escasez llegó, tuvo alimento para distribuir. José no improvisó cuando apareció la crisis: se preparó antes.','Génesis 41:25–57','Anota lo que ingresas, lo que gastas y lo que puedes reservar. La administración prudente empieza por conocer tus números.'),
  story('NEH 2:18','Construir empieza por mirar bien','Nehemías recibió noticias de Jerusalén: sus muros estaban destruidos y sus puertas quemadas. Llegó a la ciudad, recorrió las ruinas de noche y examinó el daño antes de contar su plan. Después reunió a la gente y repartió el trabajo. La reconstrucción comenzó con un diagnóstico honesto.','Nehemías 1:1–4; 2:11–18; 3','Antes de invertir más, comprueba qué funciona, cuánto cuesta y qué puedes mejorar.'),
  story('LUK 14:28','Cuenta el costo antes de empezar','Jesús utilizó la imagen de un hombre que quería construir una torre. Antes de poner los cimientos, debía sentarse a calcular si tenía suficiente para terminar. Si no lo hacía, podía dejar la obra inconclusa. La enseñanza del pasaje trata del costo del discipulado, y su imagen también recuerda la importancia de prever compromisos.','Lucas 14:25–33','Haz un presupuesto realista antes de comprometer dinero; considera también días de poca venta.'),
  story('ACT 16:14','El trabajo también abre encuentros','Lidia comerciaba con púrpura y vivía en Filipos cuando escuchó la predicación de Pablo junto a otras mujeres. Abrió su casa a los viajeros y usó los recursos que tenía para acogerlos. Su actividad comercial no era ajena a su vida de fe: sus decisiones mostraban cómo ponía sus recursos al servicio de los demás.','Hechos 16:11–15, 40','Piensa qué necesidad real puedes resolver para tus clientes con honestidad y un buen servicio.'),
  story('PRO 10:4','Pequeños actos de diligencia','Rut y Noemí regresaron a Belén en tiempos de cosecha. Rut pidió permiso para recoger espigas detrás de los segadores y trabajó durante el día para llevar alimento a casa. Su esfuerzo no le garantizó un futuro fácil, pero fue una acción concreta ante una necesidad real.','Rut 2:1–18','Elige una acción medible para hoy: conseguir un cliente, comparar costos o mejorar tu producto.')
 ],
 relaciones:[
  story('GEN 50:21','Responder sin devolver el daño','Cuando murió Jacob, los hermanos de José temieron una represalia por haberlo vendido. Se presentaron ante él y le pidieron perdón. José lloró, les habló al corazón y prometió sostener a sus familias. Su respuesta no borró lo ocurrido, pero rompió el ciclo de la venganza.','Génesis 50:15–21','Puedes buscar paz sin negar el daño ni renunciar a límites seguros.'),
  story('RUT 1:16','Acompañar aun en la incertidumbre','Noemí había perdido a su esposo y a sus hijos. Decidió volver a Belén y pidió a sus nueras que regresaran con sus familias. Rut eligió quedarse a su lado. Su lealtad no terminó en palabras: en Belén salió a trabajar para que ambas pudieran comer.','Rut 1:8–18; 2:2–18','La lealtad se construye con cuidado mutuo, no con obligación ni control.'),
  story('JAM 1:19','Primero escuchar','Abigail supo que David venía indignado por la respuesta de Nabal. Preparó provisiones y acudió a encontrarse con David. Le habló con respeto y argumentos concretos, y David desistió de la violencia que había decidido ejercer. Su intervención muestra el poder de una respuesta reflexiva.','1 Samuel 25:14–35','Si la conversación es segura, escucha, expresa lo que necesitas y evita responder desde el impulso.'),
  story('LUK 15:20','La dignidad de regresar','El hijo menor se alejó de su casa y terminó en necesidad. Reflexionó sobre sus decisiones y volvió dispuesto a reconocer su falta. Su padre lo vio de lejos y salió a recibirlo. La parábola pone en el centro la misericordia y la posibilidad de un nuevo comienzo.','Lucas 15:11–24','Si es necesario, reconoce tu parte y busca una conversación sincera.')
 ],
 ansiedad:[
  story('MAR 4:39','Cuando el viento no da tregua','Una tarde Jesús y sus discípulos cruzaban el lago cuando el viento levantó olas que llenaban la barca. Jesús dormía, y los discípulos, angustiados, lo despertaron. Él reprendió el viento y el mar quedó en calma. El relato reconoce el temor humano incluso entre quienes estaban junto a Jesús.','Marcos 4:35–41','Detente, respira, identifica una cosa que sí puedes controlar y busca compañía si la necesitas.'),
  story('PSA 56:3','No esconder el miedo','David huyó de Saúl y llegó a Gat, una ciudad donde también corría peligro. Al recordar esa situación en el Salmo 56, expresó su temor y su decisión de confiar en Dios. Su oración no ocultó lo que sentía.','1 Samuel 21:10–15; Salmos 56','Ponle nombre a tu preocupación; no tienes que fingir que todo está bien.'),
  story('1KI 19:7','Un día a la vez','Elías salió al desierto, agotado y desanimado. Se acostó debajo de un árbol y recibió agua y alimento. Antes de continuar su largo camino, necesitó descansar y recuperar fuerzas.','1 Reyes 19:1–8','Cuando todo abruma, atiende primero las necesidades inmediatas y pide apoyo.'),
  story('MAT 6:34','La carga de hoy','En el Sermón del Monte, Jesús habló de los lirios y las aves para enseñar a sus oyentes a no vivir dominados por el afán del mañana. No dijo que dejaran de trabajar; les enseñó a poner las preocupaciones en su lugar.','Mateo 6:25–34','Separa lo que puedes hacer hoy de aquello que aún no está en tus manos.')
 ],
 duelo:[
  story('JOH 11:35','El amor también llora','Marta y María habían perdido a Lázaro. Cuando Jesús llegó, María se acercó llorando. Jesús vio el dolor de ella y de quienes la acompañaban, se conmovió y lloró. Antes del desenlace del relato, hubo un momento en que compartió su sufrimiento.','Juan 11:17–36','Tu tristeza no mide tu fe. Date permiso para sentirla y recibir compañía.'),
  story('PSA 34:18','No caminar solo','Noemí regresó a Belén tras perder a su esposo e hijos. Se presentó ante su pueblo profundamente afligida. Rut permaneció con ella, salió a trabajar y compartió lo que consiguió. La compañía no deshizo el pasado, pero ayudó a sobrellevarlo.','Rut 1:19–22; 2:17–23','Habla con alguien de confianza; no necesitas atravesar esta etapa sin apoyo.'),
  story('2CO 1:4','Consuelo que se comparte','Pablo escribió a los corintios sobre las tribulaciones que había enfrentado. Reconoció que había llegado a sentirse sobrepasado y describió a Dios como fuente de consuelo, para que también pudiera consolar a otros.','2 Corintios 1:3–11','Busca un espacio seguro para expresar tu dolor y recibir ayuda.'),
  story('ROM 12:15','Estar presente','Cuando Job perdió su bienestar y sufrió intensamente, tres amigos llegaron para acompañarlo. Al verlo, lloraron y se sentaron con él durante siete días sin hablar, porque su dolor era grande. Antes de dar explicaciones, su presencia fue una forma de compañía.','Job 2:11–13','A veces necesitas compañía más que soluciones inmediatas.')
 ],
 disciplina:[
  story('NEH 6:3','Protege tu propósito','Mientras Nehemías reconstruía el muro, sus adversarios intentaron distraerlo con invitaciones. Cuatro veces insistieron y él respondió que estaba ocupado en una gran obra. No dejó de atender su responsabilidad por cada nueva interrupción.','Nehemías 6:1–9','Elige la tarea más importante de hoy y protege un bloque de tiempo para ella.'),
  story('GAL 6:9','Avanzar aunque no se vea el fruto','Pablo y Bernabé recorrieron ciudades, encontraron oposición y volvieron a fortalecer a comunidades que habían conocido. No terminaron su misión al primer obstáculo. Regresaron, animaron a otros y siguieron adelante.','Hechos 14:19–23','Mide tu progreso por las acciones que repites, no solo por resultados inmediatos.'),
  story('DAN 6:10','Un hábito que sobrevivió al cambio','Daniel supo que se había firmado un decreto que prohibía orar a otro que no fuera el rey. Aun así, volvió a su casa y conservó su práctica habitual de oración. La constancia había sido parte de su vida antes de la crisis.','Daniel 6:6–16','Construye una rutina pequeña y sostenible antes de necesitarla en momentos difíciles.'),
  story('PRO 6:6','Haz lo que puedes hoy','El libro de Proverbios invita al perezoso a observar a la hormiga, que prepara su alimento en el tiempo oportuno. La enseñanza utiliza algo pequeño y cotidiano para mostrar el valor de actuar sin esperar una orden permanente.','Proverbios 6:6–11','Empieza por una tarea de diez minutos y evita castigarte por necesitar descanso.')
 ],
 fe:[
  story('1SA 17:47','La fe frente al gigante','David escuchó el desafío de Goliat y vio el miedo del ejército. Antes de salir al valle, recordó cómo había protegido a sus ovejas. Rechazó la armadura de Saúl y utilizó una honda. La confianza que expresó no era una fórmula para el éxito: era su manera de afrontar aquel desafío.','1 Samuel 17:32–50','Da un paso valiente, con preparación y sin confundir confianza con imprudencia.'),
  story('JOS 1:9','Cuando comienza una nueva etapa','Después de Moisés, Josué recibió la responsabilidad de dirigir a Israel. Dios le recordó que debía esforzarse y seguir sus enseñanzas. Josué preparó al pueblo para avanzar.','Josué 1:1–11','Afronta las nuevas responsabilidades con un plan y una actitud de aprendizaje.'),
  story('DAN 3:18','Convicción sin exigir un resultado','Sadrac, Mesac y Abed-nego se negaron a adorar la estatua del rey. Dijeron que Dios podía librarlos del horno, pero que incluso si no lo hacía, no cambiarían su convicción. Su respuesta muestra una confianza que no depende de obtener exactamente lo que se desea.','Daniel 3:13–18','Mantén tus principios incluso cuando no puedas controlar el resultado.'),
  story('JAM 1:5','La sabiduría antes de decidir','Al comenzar su reinado, Salomón reconoció que no sabía dirigir a un pueblo tan numeroso. En lugar de pedir larga vida o riquezas, solicitó entendimiento para juzgar bien. Su petición muestra humildad ante una responsabilidad grande.','1 Reyes 3:5–12','Antes de decidir, busca información, consejo y tiempo para reflexionar.')
 ],
 salud:[
  story('MAR 6:31','El descanso tiene su lugar','Los discípulos volvieron y contaron a Jesús lo que habían hecho. Llegaba y salía tanta gente que ni siquiera tenían tiempo para comer. Jesús los invitó a apartarse a un lugar tranquilo y descansar. El relato reconoce que el cuerpo necesita cuidado incluso en tareas importantes.','Marcos 6:30–32','Reserva tiempo para descansar y comer; si algo te preocupa de tu salud, consulta a un profesional.'),
  story('1KI 19:7','Recuperar fuerzas antes de continuar','Elías huyó al desierto y se acostó bajo un árbol. Allí recibió alimento y agua, descansó y volvió a comer antes de seguir su camino. La recuperación no fue un obstáculo a su misión, sino parte de lo que necesitaba para continuar.','1 Reyes 19:1–8','Atiende las necesidades básicas antes de exigirte más.'),
  story('LUK 10:34','Cuidar con acciones concretas','En la parábola del buen samaritano, un viajero encontró a un hombre herido al borde del camino. Se acercó, atendió sus heridas y lo llevó a un mesón. Su compasión tomó la forma de cuidado, tiempo y recursos.','Lucas 10:30–37','Busca atención adecuada y acepta ayuda cuando la necesitas.')
 ]
};
const INTRO={
 negocio:'Tu situación merece un plan concreto, no solo palabras de ánimo.',
 relaciones:'Lo que ocurre en una relación puede pesar mucho. La Biblia ofrece ejemplos de respeto, paciencia y cuidado, sin justificar el maltrato.',
 ansiedad:'Lo que sientes merece atención. La reflexión bíblica puede darte un momento de calma mientras buscas acciones concretas y apoyo.',
 duelo:'Siento que estés atravesando una etapa dolorosa. La Biblia también recoge momentos de pérdida y tristeza.',
 disciplina:'Construir constancia no consiste en exigirte perfección, sino en aprender a volver a lo importante.',
 fe:'La fe puede ayudarte a vivir la incertidumbre sin depender de resultados garantizados.',
 salud:'El cuidado del cuerpo y el descanso también tienen un lugar en la vida espiritual.',
 general:'Podemos comenzar por identificar lo que más te preocupa.'
};
export function contextualReply(bible,input,topicId,turn=0){
 const t=TOPICS[topicId]?topicId:'general',s=norm(input);
 let selection=turn;let intro=INTRO[t],question=TOPICS[t].question;
 if(t==='negocio'){
  if(/ingreso|ganar|ganancia|sueldo|salario|dinero|economi/.test(s)){selection=turn%STORIES.negocio.length;intro='Si quieres mejorar tus ingresos, empieza distinguiendo lo que puedes controlar: tus costos, las ventas y la forma en que administras lo que ganas. La fe puede motivar una actuación honesta y prudente, pero no garantiza riqueza.';question='¿Buscas aumentar tus ventas, encontrar otro ingreso o reducir deudas?'}
  else if(/deuda|prestamo|pago|factura/.test(s)){selection=0;intro='Cuando hay deudas, conviene reconocer cuánto vence y cuándo. Evita aumentar tus compromisos a ciegas; empieza por lo que necesitas cubrir primero.';question='¿Cuál es la obligación que más presión te causa ahora?'}
  else if(/venta|cliente|producto|negocio|emprend/.test(s)){selection=1+(turn%4);intro='Para mejorar un negocio, vale la pena observar qué necesitan tus clientes y comprobar tus costos antes de invertir más.';question='¿Tu principal dificultad es conseguir clientes, vender más o mantener una ganancia?'}
 }
 if(t==='general')return {topic:t,intro,question,item:null};
 const item=reflection(bible,t,selection);
 return {topic:t,intro,question,item};
}
export function reflection(bible,topicId,seed){
 const pool=STORIES[topicId]||STORIES.general;
 const chosen=pool[((seed%pool.length)+pool.length)%pool.length];
 const verse=bible.map.get(chosen.key);
 if(!verse?.text)throw Error('La cita de reflexión no está disponible');
 return {...chosen,verse};
}
