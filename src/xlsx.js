/* Offline XLSX input for ordinary single-sheet Meta exports. No third-party libraries. */
(function(root){
'use strict';
const MAX_XML=48*1024*1024, MAX_CELLS=250000;
function fail(message){throw new Error(message);}
function xml(bytes){
 const source=new TextDecoder('utf-8',{fatal:true}).decode(bytes);
 if(/<!DOCTYPE|<!ENTITY/i.test(source))fail('Unsupported XML document declaration');
 const d=new DOMParser().parseFromString(source,'application/xml');
 if(d.getElementsByTagNameNS('*','parsererror').length)fail('Invalid workbook XML');
 return d;
}
const nodes=(parent,name)=>[...parent.getElementsByTagNameNS('*',name)];
function zip(bytes){
 const dv=new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength);
 const u16=p=>dv.getUint16(p,true),u32=p=>dv.getUint32(p,true);
 let end=-1;
 for(let i=bytes.length-22;i>=Math.max(0,bytes.length-65557);i--)if(u32(i)===0x06054b50&&i+22+u16(i+20)===bytes.length){end=i;break;}
 if(end<0||u16(end+4)||u16(end+6))fail('Unsupported ZIP workbook');
 const count=u16(end+10), size=u32(end+12), offset=u32(end+16);
 if(count>2000||offset+size>end)fail('Unsupported ZIP directory');
 const entries=new Map();let p=offset;
 for(let i=0;i<count;i++){
  if(p+46>end||u32(p)!==0x02014b50)fail('Invalid ZIP directory');
  const flags=u16(p+8), method=u16(p+10), compressed=u32(p+20), uncompressed=u32(p+24);
  const nl=u16(p+28), xl=u16(p+30), cl=u16(p+32), start=u32(p+42);
  if(p+46+nl+xl+cl>end)fail('Invalid ZIP entry');
  const name=new TextDecoder().decode(bytes.subarray(p+46,p+46+nl));
  if(entries.has(name))fail('Duplicate workbook entry');
  entries.set(name,{flags,method,compressed,uncompressed,start});p+=46+nl+xl+cl;
 }
 return {has:name=>entries.has(name),async get(name){
  const e=entries.get(name);if(!e)fail('Workbook entry not found: '+name);
  if(e.flags&1||e.uncompressed>MAX_XML||e.compressed>MAX_XML||e.start+30>bytes.length||u32(e.start)!==0x04034b50)fail('Unsupported or oversized workbook entry');
  const start=e.start+30+u16(e.start+26)+u16(e.start+28);
  if(start+e.compressed>bytes.length)fail('Truncated workbook entry');
  const data=bytes.subarray(start,start+e.compressed);
  if(e.method===0){if(data.length!==e.uncompressed)fail('Invalid workbook entry size');return data;}
  if(e.method!==8)fail('Unsupported ZIP compression');
  const reader=new Blob([data]).stream().pipeThrough(new DecompressionStream('deflate-raw')).getReader();
  const chunks=[];let length=0;
  try{while(true){const {value,done}=await reader.read();if(done)break;length+=value.length;if(length>MAX_XML||length>e.uncompressed)fail('Workbook exceeds safe decompression limit');chunks.push(value);}}finally{await reader.cancel().catch(()=>{});}
  if(length!==e.uncompressed)fail('Invalid workbook entry size');
  const out=new Uint8Array(length);let at=0;for(const c of chunks){out.set(c,at);at+=c.length;}return out;
 }};
}
function pathFor(target){
 if(!target||target.includes('\\')||target.includes(':')||target.includes('?')||target.includes('#'))fail('Unsupported sheet link');
 const parts=(target.startsWith('/')?target.slice(1):'xl/'+target).split('/'), out=[];
 for(const part of parts){if(!part||part==='.')continue;if(part==='..'){if(!out.length)fail('Invalid sheet path');out.pop();}else out.push(part);}
 return out.join('/');
}
function col(ref){
 const m=/^([A-Z]{1,3})([1-9][0-9]*)$/.exec(ref||'');if(!m)fail('Invalid cell coordinates');
 let n=0;for(const c of m[1])n=n*26+c.charCodeAt(0)-64;
 if(n>300)fail('Workbook exceeds 300-column limit');return n-1;
}
async function read(buffer){
 const z=zip(new Uint8Array(buffer));
 const wb=xml(await z.get('xl/workbook.xml')), sheets=nodes(wb,'sheet');
 if(sheets.length!==1)fail('XLSX must contain exactly one worksheet; export one report sheet or use CSV.');
 const rid=sheets[0].getAttributeNS('http://schemas.openxmlformats.org/officeDocument/2006/relationships','id')||sheets[0].getAttribute('r:id');
 const rel=xml(await z.get('xl/_rels/workbook.xml.rels'));
 const item=nodes(rel,'Relationship').find(e=>e.getAttribute('Id')===rid&&/\/worksheet$/.test(e.getAttribute('Type')||'')&&e.getAttribute('TargetMode')!=='External');
 if(!item)fail('Worksheet relationship unavailable');
 const shared=z.has('xl/sharedStrings.xml')?nodes(xml(await z.get('xl/sharedStrings.xml')),'si').map(si=>nodes(si,'t').map(t=>t.textContent).join('')):[];
 const sheet=xml(await z.get(pathFor(item.getAttribute('Target'))));
 let rows=[],cells=0,width=0;
 for(const row of nodes(sheet,'row')){
  const values=[];
  for(const cell of nodes(row,'c')){
   if(++cells>MAX_CELLS)fail('Workbook exceeds cell limit');
   const c=col(cell.getAttribute('r')),type=cell.getAttribute('t')||'', v=nodes(cell,'v')[0]?.textContent??'';
   if(type==='e')fail('Worksheet contains Excel errors; fix or export values first');
   if(nodes(cell,'f').length)fail('Worksheet contains formulas; export Meta report values only');
   if(type==='s'&&(!/^\d+$/.test(v)||Number(v)>=shared.length))fail('Invalid shared string');
   values[c]=type==='inlineStr'?nodes(cell,'t').map(t=>t.textContent).join(''):type==='s'?shared[Number(v)]:v;
  }
  if(values.some(v=>String(v??'').trim())){width=Math.max(width,values.length);rows.push(values);}
 }
 if(rows.length<2||!width)fail('Workbook has no data rows');
 if(rows[0].length!==width)fail('Data extends beyond the header');
 const headers=Array.from({length:width},(_,i)=>String(rows[0][i]??'').trim());
 const normalized=headers.map(s=>s.toLowerCase().replace(/ё/g,'е').replace(/\s+/g,' '));
 if(headers.some(h=>!h)||new Set(normalized).size!==headers.length)fail('Empty or duplicate column headers');
 return {headers,rows:rows.slice(1).map(row=>Array.from({length:width},(_,i)=>String(row[i]??''))),delimiter:'xlsx'};
}
root.AdsAuditXlsx={read};
})(globalThis);
