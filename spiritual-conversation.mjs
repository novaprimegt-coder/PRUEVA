/* Conversation logic is entirely local. Context is held in memory only and reset
   on account change, reload or manual erasure. No LLM or external service. */
import {BOOKS,TOPICS,STORIES,norm,identify,lookup,ref,crisis} from './spiritual-core.mjs?v=1.2.3';
import {spiritualConfession} from './spiritual-confession.mjs?v=1.2.3';
const initial=()=>({topic:'general',situation:'',focus:'',pending:'',turn:0,lastText:'',lastVerse:'',lastStory:'',lastQuestion:'',mentions:[]});
export const newConversation=initial;
const clean=s=>norm(s).replace(/[¿?¡!.,;:]/g,' ').replace(/\s+/g,' ').trim();
const match=(s,r)=>r.test(s);
const specific={
 betrayal:{verse:'PSA 34:18',title:'Cuando alguien cercano te falla',story:'David expresó el dolor de haber sido herido por alguien a quien consideraba cercano. José también fue traicionado por sus hermanos y necesitó tiempo antes de volver a encontrarse con ellos.',source:'Salmos 55:12–14; Génesis 37; 45',step:'No tomes una decisión por presión. Date tiempo para entender lo que ocurrió y establece límites.'},
 falseTrust:{verse:'PRO 4:23',title:'Cuidar tu corazón',story:'Proverbios aconseja guardar el corazón, porque de él mana la vida. Esta enseñanza invita a cuidar lo que permites que influya en tus decisiones.',source:'Proverbios 4:20–27',step:'Prioriza tu tranquilidad y seguridad antes de responder.'},
 forgiveness:{verse:'EPH 4:32',title:'La misericordia no borra la verdad',story:'José, al reunirse con sus hermanos, habló de lo que le habían hecho. Pudo dejar la venganza sin negar el pasado.',source:'Génesis 45:1–15; 50:15–21',step:'Puedes perdonar sin recuperar inmediatamente la confianza ni continuar una relación.'},
 income:{verse:'PRO 21:5',title:'Planear antes de gastar',story:'José propuso guardar alimento durante los años de abundancia. Cuando llegó la escasez, las reservas permitieron afrontar la crisis.',source:'Génesis 41:25–57',step:'Anota tus ingresos, costos y obligaciones; después elige una mejora que puedas medir.'},
 debt:{verse:'LUK 14:28',title:'Calcula antes de comprometerte',story:'Jesús habló de quien quiere construir una torre y primero calcula si puede terminarla. La enseñanza trata del costo del discipulado, y su imagen ilustra el valor de prever compromisos.',source:'Lucas 14:25–33',step:'Ordena tus obligaciones por fecha de vencimiento y evita comprometer más dinero sin conocer tu margen.'},
 sales:{verse:'NEH 2:18',title:'Antes de construir, observa',story:'Nehemías recorrió los muros derribados de Jerusalén antes de organizar su reconstrucción. Su primera acción fue conocer el problema.',source:'Nehemías 2:11–18',step:'Mide ventas y costos reales antes de aumentar gastos.'},
 discipline:{verse:'NEH 6:3',title:'Proteger el propósito',story:'Nehemías rechazó distracciones mientras reconstruía el muro. Mantuvo la atención en la obra que había decidido completar.',source:'Nehemías 6:1–9',step:'Elige una tarea importante y dedica un bloque corto de tiempo sin interrupciones.'}
};
function itemFrom(bible,s){if(!s)return null;const v=bible.map.get(s.verse);if(!v?.text)return null;return {...s,verse:v}}
function fromStory(bible,t,index=0){const s=STORIES[t]?.[index];return s?itemFrom(bible,{...s,verse:s.key}):null}
function refs(bible,keys){return keys.map(k=>bible.map.get(k)).filter(v=>v?.text)}
function explicitCitation(bible,raw){
 const s=norm(raw).replace(/^(?:lee|dime|muestrame|explica|explicame|que dice|busca|quiero leer)\s+/,'').replace(/[¿?¡!]/g,'').trim();
 const aliases={'salmo':'salmos','proverbio':'proverbios','eclesiastés':'eclesiastes'};
 for(const [a,b] of Object.entries(aliases))if(s.startsWith(a+' '))return lookup(bible,b+s.slice(a.length)).filter(v=>v.text);
 for(const [code,name] of Object.entries(BOOKS)){
  for(const title of [norm(code),norm(name)])if(s.startsWith(title+' ')&&/^\d+(?::\d+(?:-\d+)?)?$/.test(s.slice(title.length).trim()))return lookup(bible,s).filter(v=>v.text);
 }
 return null;
}
const important=(s)=>/\b(engano|enganaron|engana|enganado|infidelidad|infiel|traicion|mentira|mintio|oculto|cuernos)\w*\b/.test(s);
const partner=s=>/\b(pareja|novi[oa]|espos[oa]|marido|mujer|relacion|expareja|exnovi[oa])\b/.test(s);
const feelings=s=>/\b(triste|duele|dolor|lloro|llorar|destrozad[oa]|mal|furios[oa]|enojad[oa]|rabia|impotencia|me siento|ansiedad)\b/.test(s);
const action=s=>/\b(que hago|que debo hacer|que me recomiendas|que hacer|como actuo|como puedo|ayudame|y ahora|entonces|que sigue)\b/.test(s);
const ambiguous=s=>/^(?:me\s+)?(ensanaron|ensano|ensenaron|enseno)(?:\s+.*)?$/.test(s);
const shortFollow=s=>/^(si|no|no se|quizas|tal vez|y|entonces|como|que|eso|asi es|correcto|exacto|ahora|ayer|hoy|hace poco|hace tiempo|hace dias|hace meses)\b/.test(s)||s.split(' ').length<=4;
const ifHarm=s=>/\b(me pega|me golpea|me amenaza|me maltrata|me obliga|violencia|me va a matar|tengo miedo de el|tengo miedo de ella|me encierra|me controla)\b/.test(s);
const ready=(ctx,{text,keys=[],item=null,question='',topic=ctx.topic,situation=ctx.situation,focus=ctx.focus,pending='',step='',clarify=false,passages=null,forceStory=false})=>{
 const verses=passages||refs(ctx.bible,keys.length?keys:item?[item.verse.key]:[]);
 // Avoid repeating a passage or story just because the next message is short.
 const distinct=passages?verses:verses.filter(v=>v.key!==ctx.lastVerse);
 if(item&&item.title===ctx.lastStory&&!forceStory)item=null;
 const next={topic,situation,focus,pending,turn:ctx.turn+1,lastText:ctx.input,lastVerse:(distinct.at(-1)?.key||ctx.lastVerse),lastStory:item?.title||ctx.lastStory,lastQuestion:question,mentions:[...ctx.mentions,topic].slice(-8)};
 return {text,verses:distinct,item,step,question,topic,clarify,context:next};
};
export function respondConversation(bible,raw,previous=initial()){
 const ctx={...initial(),...previous,bible,input:String(raw)};const s=clean(raw);
 const R=o=>ready(ctx,o),I=k=>itemFrom(bible,specific[k]);
 if(!s)return R({text:'¿Qué te gustaría conversar?',clarify:true});
 // Safety takes priority and does not append unrelated spiritual advice.
 if(crisis(raw)||ifHarm(s)||/\b(me quiero matar|quiero morirme|me voy a matar|voy a suicidarme|quiero matarla|quiero matarlo|voy a matarla|voy a matarlo|quiero hacerle dano)\b/.test(s))return R({text:'Siento mucho que estés pasando por esto. Tu seguridad es lo primero. Si hay peligro inmediato, llama a los servicios de emergencia de tu localidad y busca a una persona de confianza que pueda acompañarte. No tienes que enfrentar esto sin apoyo.',topic:'general',situation:'seguridad',pending:'seguridad',question:'¿Estás a salvo en este momento?'});
 const citation=explicitCitation(bible,raw);
 if(citation!==null)return R(citation.length?{text:'Este es el pasaje en la Reina-Valera 1909.',passages:citation,focus:'cita',pending:''}:{text:'No encontré esa cita exacta. ¿Puedes comprobar el capítulo y el versículo?',clarify:true});
 if(/^(?:y )?(?:el )?(?:siguiente|versiculo siguiente|verso siguiente|que dice despues)$/.test(s)&&ctx.lastVerse){
  const v=bible.map.get(ctx.lastVerse),idx=bible.all.findIndex(x=>x.key===v?.key);const next=bible.all.slice(idx+1).find(x=>x.text&&x.book===v?.book);
  return next?R({text:'El siguiente versículo dice:',passages:[next],focus:'cita'}):R({text:'No hay otro versículo en este libro.'});
 }
 if(/^(muchas )?(gracias|te agradezco|mil gracias|ok|okay|va|entendido|perfecto|esta bien|bien gracias)(?:\s+gracias)?$/.test(s))return R({text:'Con gusto. Aquí estaré si quieres continuar.',pending:ctx.pending});
 if(/^(?:otro tema|cambiemos de tema|cambiar de tema|hablemos de otra cosa)$/.test(s))return R({text:'Claro, cambiemos de tema. ¿Qué quieres conversar ahora?',topic:'general',situation:'',focus:'',pending:'inicio'});
 if(/^(hola|buenos dias|buenas tardes|buenas noches|buen dia|que tal)$/.test(s))return R({text:'Hola. ¿Qué estás viviendo hoy? Podemos conversar con calma.',pending:'inicio'});
 if(ambiguous(s))return R({text:'Quiero entenderte bien. ¿Te refieres a que alguien te engañó, o a que te enseñaron algo?',pending:'aclarar_engano',clarify:true});
 if(ctx.pending==='seguridad'&&shortFollow(s)&&!partner(s)&&!important(s)){
  if(/^(no|aun no)/.test(s))return R({text:'Busca un lugar seguro y pide ayuda inmediata a una persona de confianza o a emergencias. Si puedes, aléjate de quien te amenaza.',pending:'seguridad',question:'¿Hay alguien cerca a quien puedas acudir?'});
  return R({text:'Me alegra que estés a salvo. Si la situación continúa siendo difícil, no la afrontes sin apoyo. Puedes contarme qué te preocupa.',pending:''});
 }
 const confession=spiritualConfession(bible,raw,ctx);if(confession)return R(confession);
 const isStory=/\b(historia|relato|ejemplo biblico|personaje biblico)\b/.test(s)&&/\b(cuenta|dame|quiero|muestra|otra|historia|relato)\b/.test(s);
 if(isStory){
  let t=identify(raw);if(t==='general')t=ctx.topic;
  if(t==='general')return R({text:'¿Sobre qué te gustaría leer una historia bíblica: una dificultad, el trabajo, una relación, el miedo o la fe?',pending:'tema_historia',clarify:true});
  let chosen=ctx.situation==='traicion'&&t==='relaciones'?I('betrayal'):fromStory(bible,t,0);
  if(ctx.lastStory===chosen?.title&&/\b(otra|distinta|diferente)\b/.test(s))chosen=STORIES[t]?.map((_,i)=>fromStory(bible,t,i)).find(x=>x?.title!==ctx.lastStory)||chosen;
  return R({text:'Te comparto una historia relacionada con lo que estamos hablando.',item:chosen,passages:chosen?[chosen.verse]:[],forceStory:true,topic:t,step:chosen?.step,question:''});
 }
 let topic=identify(raw);
 // Explicit relationship betrayal must take precedence over broad relationship codes.
 const betrayal=important(s)&&partner(s)||/\b(infidelidad|infiel|cuernos)\b/.test(s)&&ctx.topic==='relaciones'||important(s)&&ctx.topic==='relaciones';
 if(betrayal){
  const first=ctx.situation!=='traicion';
  if(first)return R({text:'Siento que tu pareja te haya engañado. Cuando alguien en quien confías te falla, puede doler profundamente y dejarte con muchas dudas. No tienes que decidir ahora si continuar o terminar la relación.',keys:['PSA 34:18'],item:I('betrayal'),topic:'relaciones',situation:'traicion',focus:'descubrimiento',pending:'tipo_traicion',question:'¿Fue una infidelidad o una mentira que descubiste?'});
  if(/(?:no (?:fue|hubo|es) (?:una )?infidelidad|no me fue infiel|no fue infiel)/.test(s))return R({text:'Gracias por aclararlo: no fue una infidelidad. Una mentira también puede quebrar la confianza. ¿Qué fue lo que te ocultó o qué ocurrió?',topic:'relaciones',situation:'traicion',focus:'mentira',pending:'hechos'});
  if(/infidel|cuernos/.test(s))return R({text:'Entiendo, fue una infidelidad. Eso ayuda a entender por qué tu confianza se quebró. Tienes derecho a sentirte herido y a poner límites. No estás obligado a recuperar la confianza de inmediato.',topic:'relaciones',situation:'traicion',focus:'infidelidad',pending:'decision',question:'¿Quieres hablar de lo que sientes o de qué hacer con la relación?'});
  return R({text:'Entiendo que hubo un engaño. Lo importante ahora es saber qué pasó realmente y qué necesitas tú, sin actuar solo desde el dolor.',topic:'relaciones',situation:'traicion',focus:'hechos',pending:'decision',question:'¿Ya pudiste hablar con tu pareja sobre lo ocurrido?'});
 }
 if(important(s)&&!partner(s)&&topic!=='negocio'&&ctx.situation!=='traicion')return R({text:'Siento que te hayan engañado. Para acompañarte mejor, necesito entender qué ocurrió.',pending:'quien_engano',question:'¿Fue tu pareja, alguien de tu familia, un amigo o en un negocio?',clarify:true});
 if(ctx.pending==='quien_engano'&&partner(s))return R({text:'Entiendo, fue tu pareja. Que una persona tan cercana te falle puede herir mucho. No tienes que resolver todo hoy.',item:I('betrayal'),topic:'relaciones',situation:'traicion',focus:'descubrimiento',pending:'tipo_traicion',question:'¿Fue una infidelidad o una mentira?'});
 if(ctx.situation==='traicion'&&(topic==='general'||topic==='relaciones'||topic==='duelo'||topic==='ansiedad')&&!/\b(otro tema|cambiar de tema)\b/.test(s)){
  const base={topic:'relaciones',situation:'traicion',focus:ctx.focus};
  if(/perdon|reconcili|volver con/.test(s))return R({...base,text:'Perdonar y reconciliarse son decisiones diferentes. La Biblia enseña la misericordia, pero perdonar no te obliga a seguir con alguien que te hizo daño ni a recuperar la confianza sin cambios reales.',keys:['EPH 4:32'],focus:'perdon',pending:'limites',question:'¿Tu pareja reconoce lo que ocurrió y está dispuesta a asumir responsabilidad?'});
  if(/dejar|terminar|separar|seguir con|continuar|dar otra oportunidad/.test(s)&&!feelings(s))return R({...base,text:'No tienes que tomar esa decisión en caliente. Para valorar si quieres continuar, observa si existe honestidad, responsabilidad y respeto por tus límites. Si no hay condiciones de seguridad y confianza, también es válido alejarte.',keys:['PRO 4:23'],focus:'decision',pending:'limites',question:'¿Qué necesitarías para sentirte respetado y seguro?'});
  if(action(s)||/^(no se|que hacer|que puedo hacer)$/.test(s))return R({...base,text:'Por ahora, procura no responder desde la rabia. Puedes darte espacio, hablar con alguien de confianza y, si es seguro, conversar después con tu pareja sobre lo que ocurrió.',keys:['PRO 4:23'],step:'Define un límite para hoy: tomar distancia, descansar o pedir tiempo antes de hablar.',focus:'accion',pending:'decision',question:'¿Te gustaría hablar primero de cómo afrontar el dolor o de cómo conversar con tu pareja?'});
  if(/mensajes|chat|vi con|encontre|descubri|lo vi|la vi|captura/.test(s))return R({...base,text:'Encontrar algo así puede ser un golpe fuerte. Procura distinguir lo que viste de lo que todavía no sabes; no hace falta exponerte a una discusión mientras estás alterado.',focus:'hechos',pending:'conversaron',question:'¿Ya hablaron de esos mensajes o acabas de descubrirlos?'});
  if(feelings(s))return R({...base,text:'Es comprensible que te sientas así después del engaño. No tienes que estar bien de inmediato ni demostrar fortaleza ante nadie. Date permiso para sentir y buscar compañía de alguien que te escuche sin juzgarte.',keys:['PSA 147:3'],focus:'emociones',pending:'emociones',question:'¿Qué es lo que más te duele: la pérdida de confianza o lo que temes que ocurra ahora?'});
  if(/^(si|no|ya|todavia|aun|hace|ayer|hoy|no se|quizas)\b/.test(s))return R({...base,text:ctx.pending==='conversaron'?'La conversación puede ser difícil; lo importante es que puedas expresarte con calma y decidir qué necesitas.':ctx.pending==='tipo_traicion'?'No quiero asumir detalles del engaño. Podemos hablar de lo ocurrido o de cómo te sientes.':'Entiendo. No hay prisa por resolver esta situación.',pending:'decision',question:'¿Prefieres hablar de qué hacer ahora o de cómo te está afectando?'});
  return R({...base,text:'Sigo contigo en lo que me contaste del engaño. Quiero comprender este detalle antes de responderte con una reflexión al azar.',pending:'detalle',question:'¿Cómo se relaciona esto con lo que pasó con tu pareja?',clarify:true});
 }
 // Financial conversations: recognize follow-ups and distinguish sales, income and debt.
 if(topic==='negocio'||ctx.topic==='negocio'&&(shortFollow(s)||action(s)||/\b(cantidad|costo|quetzal|pesos|semanal|mensual|al dia|quincena)\b/.test(s))){
  const base={topic:'negocio',situation:'finanzas'};
  if(/\b(deuda|debo|prestamo|cuota|pago|atraso|vencer)\w*\b/.test(s)||ctx.focus==='deudas'&&/\d/.test(s)){
   if(/\d/.test(s))return R({...base,text:'Gracias por darme una cantidad. Para valorar el impacto, necesitamos distinguir el pago que vence de lo que realmente te queda disponible después de tus gastos básicos.',focus:'deudas',pending:'frecuencia',question:'¿Esa cantidad la pagas cada semana o cada mes?'});
   return R({...base,text:'Las deudas pueden causar mucha presión. Antes de buscar más ingresos o asumir otro compromiso, conviene ordenar lo que debes y saber cuál pago vence primero.',item:I('debt'),focus:'deudas',pending:'monto',question:'¿Cuánto necesitas cubrir y con qué frecuencia?'});
  }
  if(/\b(venta|vender|cliente|negocio|producto|emprend|coco|publicidad)\w*\b/.test(s)||ctx.focus==='ventas'&&action(s))return R({...base,text:'Si quieres mejorar las ventas, primero comprueba qué productos se mueven y cuánto te deja cada uno después de costos. No necesitas invertir más sin conocer ese margen.',item:I('sales'),focus:'ventas',pending:'ventas',question:'¿Qué estás vendiendo y qué ganancia aproximada te deja cada unidad?'});
  if(ctx.focus==='deudas'&&action(s))return R({...base,text:'Empieza por anotar cada deuda, su próximo vencimiento y el importe que puedes pagar sin dejar de cubrir lo esencial. Si no puedes cubrir una obligación, conviene hablar con el acreedor antes de asumir nuevos compromisos.',step:'Separa la siguiente cuota de los gastos que puedes aplazar.',focus:'deudas',pending:'monto',question:'¿Cuánto vence primero y cuándo?'});
  if(ctx.focus==='ingresos'&&action(s))return R({...base,text:'Empecemos por algo medible: apunta lo que ganas hoy, tus gastos necesarios y el dinero que te queda. Después identifica si puedes aumentar ventas, mejorar tu trabajo o reducir un gasto sin afectar tus necesidades básicas.',step:'Haz la cuenta por semana y separa el dinero de reposición antes de reinvertir.',focus:'ingresos',pending:'fuente',question:'¿Tus ingresos vienen de un empleo o de un negocio propio?'});
  if(/\b(ingreso|ganar|ganancia|sueldo|salario|dinero|economi|empleo|trabajo)\w*\b/.test(s))return R({...base,text:'Mejorar tus ingresos requiere distinguir las oportunidades reales de las promesas fáciles. Podemos comenzar por revisar de dónde viene tu dinero y cuánto te queda después de tus gastos.',item:I('income'),focus:'ingresos',pending:'fuente',question:'¿Quieres aumentar los ingresos de tu trabajo, de un negocio o buscar una nueva fuente?'});
  if(/\b(semanal|semana|mensual|mes)\b/.test(s)&&ctx.pending==='frecuencia')return R({...base,text:'Entiendo la frecuencia. Ahora conviene compararla con el dinero disponible en ese mismo período, sin mezclar ingresos brutos y ganancia neta.',focus:'deudas',pending:'disponible',question:'¿Cuánto te queda disponible después de tus gastos necesarios?'});
  return R({...base,text:'Sigamos con tu situación económica. Para darte una reflexión útil, prefiero entender exactamente qué quieres mejorar.',focus:ctx.focus,pending:'detalle',question:'¿Te preocupa más conseguir ingresos, cubrir tus deudas o hacer crecer el negocio?',clarify:true});
 }
 if(topic==='general'){
  if(feelings(s)&&ctx.topic!=='general')return R({text:'Entiendo que esto te está afectando. Cuéntame un poco más sobre cómo te sientes; no hace falta resolverlo todo ahora.',topic:ctx.topic,situation:ctx.situation,pending:'emociones',question:'¿Qué es lo que más te pesa en este momento?'});
  if(ctx.topic!=='general'&&action(s))return R({text:'Podemos buscar un paso concreto, teniendo en cuenta lo que me contaste.',topic:ctx.topic,situation:ctx.situation,step:STORIES[ctx.topic]?.[0]?.step||'Define una acción pequeña y realista para hoy.',pending:'detalle',question:'¿Qué parte de esa situación puedes afrontar hoy?'});
  return R({text:ctx.turn?'No quiero interpretar mal lo que me dices.':'Estoy aquí para escucharte.',clarify:true,pending:'detalle',question:'¿Puedes contarme un poco más sobre lo que ocurrió o qué necesitas?'});
 }
 if(topic===ctx.topic&&ctx.situation===topic){
  return R({text:feelings(s)?'Entiendo que esto pesa. Podemos ir paso a paso y hablar de lo que más te afecta.':'Sigamos con lo que me estás contando.',topic,situation:topic,step:action(s)?STORIES[topic]?.[0]?.step:'',question:'¿Qué es lo que necesitas en este momento?',pending:'detalle'});
 }
 const templates={
  relaciones:{text:'Las relaciones pueden ser difíciles cuando falta comunicación o confianza. Antes de sacar conclusiones, quiero entender qué está ocurriendo.',question:'¿Es un problema de confianza, comunicación o convivencia?'},
  ansiedad:{text:'Siento que estés pasando por tanta preocupación. No tienes que resolver todo de una vez. Podemos distinguir aquello que puedes controlar de lo que requiere tiempo o ayuda.',question:'¿Qué está causando esa preocupación ahora mismo?'},
  duelo:{text:'Siento que estés atravesando un momento doloroso. No tienes que fingir que estás bien. Puedes hablar de ello aquí y buscar compañía de alguien de confianza.',question:'¿Quieres contarme qué pasó?'},
  disciplina:{text:'Para mejorar tu constancia, no necesitas cambiar toda tu vida hoy. Es más útil elegir una acción alcanzable y repetirla, sin castigarte por descansar.',question:'¿Qué hábito o responsabilidad te cuesta mantener?'},
  fe:{text:'La fe también tiene espacio para las dudas y los momentos de incertidumbre. Podemos buscar una enseñanza bíblica que responda a lo que estás viviendo.',question:'¿Qué pregunta sobre tu fe te gustaría explorar?'},
  salud:{text:'Cuidar de tu cuerpo y descansar también son importantes. Una reflexión espiritual puede acompañarte, sin sustituir atención médica o psicológica.',question:'¿Qué es lo que te preocupa de tu salud o descanso?'}
 };
 const a=templates[topic]||{text:'¿Qué te gustaría conversar?',question:''};
 return R({...a,topic,situation:topic,pending:'detalle',item:fromStory(bible,topic,0)});
}
