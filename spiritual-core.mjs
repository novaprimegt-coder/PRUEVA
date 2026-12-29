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
 negocio:topic('Trabajo y negocio','negocio|venta|coco|cliente|empresa|trabajo|emprend|deuda|dinero|pago|salario|finanz|econom|pobreza|prestamo|comprar','PRO 21:5|PRO 16:3|LUK 14:28|PRO 22:7|PRO 10:4|COL 3:23','La prudencia y la diligencia importan: revisa tus recursos, tus responsabilidades y el próximo paso que puedes dar. La fe no garantiza ingresos ni elimina el riesgo.','¿Qué decisión concreta está pesando más: las ventas, las deudas o el trabajo?'),
 relaciones:topic('Relaciones','pareja|relacion|novia|novio|espos|matrimonio|familia|amigo|discusion|pelea|perdon|separacion|amor|traicion','JAM 1:19|EPH 4:32|PRO 15:1|ROM 12:18|1CO 13:4|COL 3:13','Procura escuchar antes de responder y actuar con respeto. Perdonar no significa tolerar maltrato ni renunciar a límites seguros.','¿Qué es lo que más te preocupa de esa relación?'),
 ansiedad:topic('Paz y preocupación','ansiedad|miedo|temor|preocupa|estres|angustia|nervio|panico|insomnio','PHI 4:6|PHI 4:7|PSA 56:3|MAT 6:34|1PE 5:7|ISA 41:10','No tienes que resolver todo a la vez. Haz una pausa, identifica lo que puedes controlar y busca apoyo si la preocupación te supera.','¿Hay un problema específico que puedas afrontar hoy?'),
 duelo:topic('Consuelo y tristeza','triste|duelo|luto|murio|muerte|perdi|perdida|solo|soledad|lloro|deprim|dolor|desanim','PSA 34:18|MAT 5:4|PSA 147:3|2CO 1:3|2CO 1:4|JOH 14:27','El dolor merece tiempo y compañía. No necesitas aparentar fortaleza; pedir ayuda y expresar lo que sientes también puede ser un acto de valentía.','¿Quieres hablar de lo que te está haciendo sentir así?'),
 disciplina:topic('Disciplina y perseverancia','disciplina|pereza|procrast|rutina|habito|meta|estudio|cansancio|rendirse|fracaso|motiv|constancia|esfuerzo','GAL 6:9|PRO 24:16|HEB 12:1|2TI 1:7|PRO 6:6|PHI 3:14','Concéntrate en un paso alcanzable y repítelo. La constancia no exige castigarte por descansar ni por cometer errores.','¿Qué pequeño paso puedes completar hoy?'),
 fe:topic('Fe y valentía','dios|fe|orar|oracion|pecado|espiritual|duda|creer|david|goliat|valentia|esperanza','1SA 17:47|JOS 1:9|PSA 46:1|ROM 15:13|JAM 1:5|PSA 27:1','La historia de David invita a perseverar con confianza y prudencia frente a las dificultades. No promete que cualquier resultado que deseemos vaya a ocurrir.','¿Qué situación te gustaría afrontar con más confianza?'),
 salud:topic('Salud y descanso','salud|enfermed|enfermo|sintoma|medico|hospital|dormir|sueño|fatiga','MAT 11:28|MAR 6:31|PSA 23:4|PSA 121:2','El descanso y el cuidado importan. La reflexión espiritual puede acompañarte, pero no sustituye atención médica ni tratamiento.','¿Qué apoyo o cuidado necesitas en este momento?'),
 general:topic('Esperanza y sabiduría','','PSA 119:105|PRO 3:5|JAM 1:5|PSA 37:5|ROM 15:13|JOS 1:9','Tómate un momento para reflexionar y elegir una acción sensata. No tienes que encontrar todas las respuestas de inmediato.','¿Podrías contarme un poco más sobre lo que estás viviendo?')
};
export function identify(message){
 const s=norm(message);let best='general',max=0;
 for(const [id,t] of Object.entries(TOPICS)){const n=t.words.filter(w=>w&&s.includes(norm(w))).length;if(n>max){best=id;max=n}}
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
