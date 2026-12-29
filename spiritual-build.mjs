import { readFile, writeFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { gunzipSync } from 'node:zlib';
import { readBible } from './spiritual-core.mjs';
const SHA='9d7aff52765d9e67b5d11ff667b6953319af39454ea32c53d6743401720594aa';
// Source: https://ebible.org/Scriptures/spaRV1909_vpl.zip · public domain.
export async function integrateSpiritual(source,dest){
 const chunks=[];
 for(let i=0;i<14;i++)chunks.push(await readFile(new URL('bible-data/rv1909.gz.part-'+String(i).padStart(2,'0'),source)));
 const raw=gunzipSync(Buffer.concat(chunks),{maxOutputLength:6000000});
 if(createHash('sha256').update(raw).digest('hex')!==SHA)throw Error('El texto de RVR1909 no coincide con la edición verificada');
 const bible=readBible(raw.toString('utf8'));await writeFile(new URL('rv1909.txt',dest),raw);
 const html=new URL('index.html',dest),original=await readFile(html,'utf8');
 if(!original.includes('</body>'))throw Error('Entrada no válida');
 await writeFile(html,original.replace('</body>','<link rel="stylesheet" href="./spiritual-guide.css?v=1.2.1"><script type="module" src="./spiritual-guide.mjs?v=1.2.1"></script>\n</body>'));
 const path=new URL('offline-manifest.json',dest),manifest=JSON.parse(await readFile(path,'utf8'));if(!manifest.includes('rv1909.txt'))manifest.push('rv1909.txt');await writeFile(path,JSON.stringify(manifest,null,2)+'\n');
 console.log('Guía espiritual: '+bible.all.length+' registros de 66 libros verificados');
}
