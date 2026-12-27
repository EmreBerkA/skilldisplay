import {createRequire} from 'module';import fs from 'fs';const sharp=createRequire('/root/S/site/')('sharp');
const o='/root/S/site/public/light/',p='/root/S/film/pk/',J=JSON.parse(fs.readFileSync(p+'l.json'));let tot=0;
const W={forest:'.10,.02,.30,.02,.04,.30,.50,.5'}; 
await Promise.all(['forest','mouth','bench'].map(async s=>{const w=J[s].w,sw=Math.round(w*(s=='mouth'?.45:.5));J[s].sw=sw;
 for(const k of'abct'){for(const m of[0,1]){let i=sharp(p+s+'-'+k+'.png');if(m)i=i.resize(k=='t'?sw>>1:sw);
  const f=`${o}${s}-${k}${m?'-s':''}.avif`;await i.avif({quality:s=='forest'?62:68,chromaSubsampling:'4:4:4',effort:4}).toFile(f);const z=fs.statSync(f).size;if(!m)tot+=z;console.log(f.split('/').pop(),z>>10)}}
 if(fs.existsSync(p+s+'-still.png')){await sharp(p+s+'-still.png').webp({quality:74}).toFile(o+s+'.webp');await sharp(p+s+'-still.png').resize(sw).webp({quality:70}).toFile(o+s+'-s.webp')}}));
fs.writeFileSync('/root/S/site/src/data/lights.json',JSON.stringify(J));console.log('total KB',tot>>10)
