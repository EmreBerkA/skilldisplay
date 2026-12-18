// mcp-call.mjs <outDir> <tool> '<json args>' : start the claude-video-vision server (built from the clone) over stdio,
// call one tool, save text parts to <outDir>/<tool>-N.txt and image parts as JPEGs.
import { writeFileSync, mkdirSync, readdirSync } from 'fs';
const SDK = process.env.CVV + '/mcp-server/node_modules/@modelcontextprotocol/sdk/dist/esm';
const { Client } = await import(SDK + '/client/index.js');
const { StdioClientTransport } = await import(SDK + '/client/stdio.js');
const [out, tool, json] = process.argv.slice(2);
mkdirSync(out, { recursive: true });
const transport = new StdioClientTransport({
  command: 'node', args: [process.env.CVV + '/mcp-server/dist/index.js'],
  env: { PATH: process.env.PATH, HOME: process.env.FAKEHOME, TMPDIR: process.env.FAKETMP },
  stderr: 'inherit',
});
const client = new Client({ name: 'preview-client', version: '0.0.1' });
await client.connect(transport);
if (tool === 'list') { const t = await client.listTools(); console.log(t.tools.map(x => x.name).join(', ')); await client.close(); process.exit(0); }
const t0 = Date.now();
const res = await client.callTool({ name: tool, arguments: JSON.parse(json || '{}') }, undefined, { timeout: 600000 });
const n = readdirSync(out).filter(f => f.startsWith(tool + '-')).length;
let k = 0, texts = [];
for (const part of res.content) {
  if (part.type === 'text') texts.push(part.text);
  if (part.type === 'image') { writeFileSync(`${out}/${tool}-${n}-img${String(k).padStart(3, '0')}.jpg`, Buffer.from(part.data, 'base64')); k++; }
}
writeFileSync(`${out}/${tool}-${n}.txt`, texts.join('\n----\n'));
console.log(`${tool}: ${texts.length} text parts, ${k} images, ${Date.now() - t0} ms, isError=${!!res.isError}`);
await client.close();
