// node capture.cjs out size fps stage frames(a-b) or seconds(a,b,c): frames at i/fps through the skill's __papercraft hook, from a loopback server
const http=require('http'),fs=require('fs'),path=require('path');const {chromium}=require('playwright');
const [,,out,size,fps,stage,list]=process.argv;const root=path.join(__dirname,'film');const [w,h]=size.split('x').map(Number);
const seen=new Set();const types={'.js':'text/javascript','.html':'text/html'};
(async()=>{fs.mkdirSync(out,{recursive:true});
const srv=http.createServer((q,r)=>{const f=path.normalize(path.join(root,decodeURIComponent(q.url.split('?')[0])));if(!f.startsWith(root)||!fs.existsSync(f)){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':types[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(r)}).listen(0,'127.0.0.1');
await new Promise(r=>srv.on('listening',r));
const b=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const p=await b.newPage({viewport:{width:w,height:h}});p.on('console',m=>{if(!/GPU stall|willReadFreq/.test(m.text())){const s=m.text().slice(0,300);if(!seen.has(s)){seen.add(s);console.log('>',s)}}});p.on('pageerror',e=>{console.log('ERR',e.stack.slice(0,800));process.exit(1)});
await p.route('**/*',r=>r.request().url().startsWith('http://127.0.0.1')?r.continue():r.abort());
let t0=Date.now();await p.goto(`http://127.0.0.1:${srv.address().port}/index.html?capture&stage=${stage}&size=${w}x${h}${process.env.X||""}`);
await p.waitForFunction(()=>window.__papercraft?.ready,null,{timeout:400000});console.log('built',(Date.now()-t0)/1000,'pieces',await p.evaluate(()=>__papercraft.pieces));
// list: "a-b" frame range or comma separated seconds
let frames=/^\d+-\d+$/.test(list)?(()=>{const [a,z]=list.split('-').map(Number);return Array.from({length:z-a},(_,i)=>a+i)})():list.split(',').map(s=>Math.round(+s*fps));
await p.evaluate(()=>{const r=__papercraft;r.restart()});let at=0;t0=Date.now();
for(const f of frames){const n=f-at;
 const data=await p.evaluate(([n,fps])=>{const q=__papercraft;if(n>0)q.step(n/fps,60);else q.step(1e-9);return document.querySelector('canvas').toDataURL('image/png')},[n,+fps]);at=f;
 fs.writeFileSync(path.join(out,`f${String(f).padStart(4,'0')}.png`),Buffer.from(data.split(',')[1],'base64'));}
console.log('frames',frames.length,'avg s',(Date.now()-t0)/1000/frames.length);await b.close();srv.close()})();
