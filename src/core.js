/* Pure, dependency-free calculations. MIT. */
(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.AdsAudit = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';
  const fields = {
    campaign: ['campaign name','campaign','название кампании','кампания','название рекламной кампании','ad name','название объявления','ad set name','название группы объявлений'],
    spend: ['amount spent','spend','расход','затраченная сумма','потраченная сумма','потрачено','сумма затрат','сумма расходов'],
    impressions: ['impressions','показы'],
    clicks: ['link clicks','clicks (link)','клики по ссылке','клики по ссылкам','переходы по ссылке'],
    results: ['results','leads','website leads','результаты','результат','лиды','лиды на сайте','потенциальные клиенты'],
    revenue: ['purchase conversion value','website purchases conversion value','conversion value','revenue','ценность конверсии покупок','ценность конверсий покупок','выручка'],
    currency: ['currency','account currency','валюта','валюта аккаунта'],
    event: ['result type','result indicator','тип результата','показатель результата','индикатор результата'],
    date: ['reporting starts','date','day','начало отчетного периода','начало отчетности','дата начала отчетности','дата','день'],
    endDate: ['reporting ends','конец отчетного периода','конец отчетности','окончание отчетности'],
    id: ['ad id','ad set id','campaign id','идентификатор объявления','id объявления','идентификатор группы объявлений','идентификатор кампании'],
    newContacts: ['new messaging contacts','new messaging connections','новые контакты по переписке','новые контакты в переписке'],
    delivery: ['delivery','ad delivery','показ рекламы','статус доставки']
  };
  function normalize(s) { return String(s ?? '').toLowerCase().replace(/\uFEFF/g,'').replace(/ё/g,'е').trim().replace(/\s+/g,' '); }
  function parseCSV(text, delimiter) {
    text = String(text).replace(/^\uFEFF/,'');
    const rows = []; let row = [], value = '', quoted = false;
    for (let i=0; i<text.length; i++) {
      const c=text[i];
      if (quoted) {
        if(c==='"' && text[i+1]==='"'){value+='"';i++;}
        else if(c==='"') quoted=false;
        else value+=c;
      } else if(c==='"' && value==='') quoted=true;
      else if(c===delimiter){row.push(value);value='';}
      else if(c==='\n'||c==='\r'){if(c==='\r'&&text[i+1]==='\n')i++;row.push(value);if(row.some(v=>v.trim()))rows.push(row);row=[];value='';}
      else value+=c;
    }
    if(quoted)throw new Error('Unclosed quoted CSV field');
    row.push(value);if(row.some(v=>v.trim()))rows.push(row);
    return rows;
  }
  function readCSV(text) {
    let best=null; for (const delimiter of [',',';','\t']) {
      let rows;try{rows=parseCSV(text,delimiter);}catch{continue;}
      if(rows.length<2 || rows[0].length<2)continue;
      const width=rows[0].length, consistency=rows.slice(1,31).filter(r=>r.length===width).length/Math.min(30,rows.length-1);
      const score=width*consistency; if(!best||score>best.score)best={rows,delimiter,score};
    }
    if(!best)throw new Error('Could not detect CSV delimiter or no data rows found.');
    const headers=best.rows[0].map(x=>x.trim());
    if(headers.some(x=>!x)||new Set(headers.map(normalize)).size!==headers.length)throw new Error('Empty or duplicate column headers.');
    if(best.rows.slice(1).some(r=>r.length!==headers.length))throw new Error('Inconsistent number of columns; check the CSV delimiter and quoted fields.');
    return {headers,rows:best.rows.slice(1),delimiter:best.delimiter};
  }
  function autoMap(headers) {
    const index=names=>headers.findIndex(h=>names.includes(normalize(h)));
    const map=Object.fromEntries(Object.entries(fields).map(([key,aliases])=>[key,headers.findIndex(h=>aliases.some(a=>normalize(h)===normalize(a)) || (key==='spend' && /^(amount spent|spend|затраченная сумма|потраченная сумма|потрачено|расход)\s*\([a-z]{3}\)$/i.test(h.trim()))) ]));
    const ad=index(['ad name','название объявления']), adSet=index(['ad set name','название группы объявлений']);
    if(ad>=0){map.campaign=ad;map.id=index(['ad id','идентификатор объявления','id объявления']);}
    else if(adSet>=0){map.campaign=adSet;map.id=index(['ad set id','идентификатор группы объявлений','id группы объявлений']);}
    else map.id=index(['campaign id','идентификатор кампании','id кампании']);
    return map;
  }
  function parseNum(value, format='dot') {
    const v = String(value??'').trim();
    if(!v || ['-','—','–','n/a','н/д','null'].includes(normalize(v)))return null;
    let s=v.replace(/[\s\u00a0\u202f]/g,'');
    if(format==='comma') {
      if(!/^[+-]?(?:\d{1,3}(?:\.\d{3})+|\d+)(?:,\d+)?$/.test(s))return NaN;
      s=s.replace(/\./g,'').replace(',','.');
    } else {
      if(!/^[+-]?(?:\d{1,3}(?:,\d{3})+|\d+)(?:\.\d+)?$/.test(s))return NaN;
      s=s.replace(/,/g,'');
    }
    return Number.isFinite(Number(s)) ? Number(s) : NaN;
  }
  const ratio=(n,d,f=1)=>n!==null&&d!==null&&d>0?n/d*f:null;
  function metrics(a) {
    return {...a,cpm:ratio(a.spend,a.impressions,1000),ctr:ratio(a.clicks,a.impressions,100),cpc:ratio(a.spend,a.clicks),
      costNew:ratio(a.spend,a.newContacts??null),cpr:ratio(a.spend,a.results),cvr:ratio(a.results,a.clicks,100),roas:ratio(a.revenue,a.spend)};
  }
  function spendCurrency(header) {
    return String(header || '').match(/\(([A-Za-z]{3})\)\s*$/)?.[1]?.toUpperCase() || '';
  }
  function analyze(table,map,opts={}) {
    const {format='dot',target=0,currency='USD',eventName='Leads',missingAsZero=false}=opts;
    for(const f of ['campaign','spend','impressions','results']) {
      if(!Number.isInteger(map[f])||map[f]<0||map[f]>=table.headers.length)throw new Error('Required column not mapped: '+f);
    }
    const selected=Object.values(map).filter(i=>Number.isInteger(i)&&i>=0);if(new Set(selected).size!==selected.length)throw new Error('A column cannot be mapped twice.');
    const a=[], warnings=[], seen=new Set(), currencies=new Set(), events=new Set(), dates=[];
    const headerCurrency=spendCurrency(table.headers[map.spend]);
    if(headerCurrency)currencies.add(headerCurrency);
    const excludedRows=[];
    const levelHeader=normalize(table.headers[map.campaign]);
    const separateRows=/^(ad name|название объявления|ad set name|название группы объявлений)$/.test(levelHeader);
    const labelCounts=new Map();
    if(separateRows)for(const row of table.rows){if(map.id>=0&&String(row[map.id]??'').trim())continue;const label=String(row[map.campaign]??'').trim();labelCounts.set(label,(labelCounts.get(label)||0)+1);}
    const clickColumn=map.clicks>=0;
    let missingClicks=0,zeroResults=0,newMissing=0;
    let duplicates=0, invalid=0, missing=0, totals=0;
    for(const [index,row] of table.rows.entries()){
      const get=(k)=>map[k]>=0?row[map[k]]:null;
      const campaign=String(get('campaign')??'').trim();
      if(!campaign||/^(total|grand total|итого|всего|итог|summary|total results|общий итог)$/i.test(campaign)){totals++;excludedRows.push([index+2,'total']);continue;}
      const fingerprint=JSON.stringify(row);
      if((!separateRows||String(get('id')??'').trim())&&seen.has(fingerprint)){duplicates++;excludedRows.push([index+2,'duplicate']);continue;}seen.add(fingerprint);
      const id=String(get('id')??'').trim();
      const delivery=String(get('delivery')??'').trim();
      const key=id?'id:'+id:separateRows?'row:'+index:'name:'+campaign;
      const display=separateRows&&(!id&&labelCounts.get(campaign)>1)?campaign+' (#'+(index+2)+')':id?campaign+' ['+id+']':campaign;
      const record={campaign:display,rawName:campaign,id,key,delivery,date:String(get('date')??'').trim(),endDate:String(get('endDate')??'').trim(),spend:0,impressions:0,clicks:null,results:0,revenue:null};
      let bad=false;
      for(const key of ['spend','impressions','clicks','results','revenue']){
        if((key==='revenue'&&!(map.revenue>=0))||(key==='clicks'&&!clickColumn))continue;
        const n=parseNum(get(key),format);
        if(Number.isNaN(n)||n<0){bad=true;break;}
        if(n===null){if(key==='results'&&missingAsZero){record[key]=0;zeroResults++;continue;}if(key==='clicks'){record[key]=null;missingClicks++;continue;}if(key==='revenue'){record[key]=null;continue;}missing++;bad=true;break;}
        record[key]=n;
      }
      if(bad){invalid++;excludedRows.push([index+2,'invalid']);continue;}
      record.newContacts=null;
      if(map.newContacts>=0){
        const nc=parseNum(get('newContacts'),format);
        if(nc!==null&&Number.isFinite(nc)&&nc>=0)record.newContacts=nc;
        else newMissing++;
      }
      const cur=String(get('currency')??'').trim().toUpperCase();if(cur)currencies.add(cur);
      const event=normalize(get('event'));if(event)events.add(event);
      for(const name of ['date','endDate']){const date=String(get(name)??'').trim();if(/^\d{4}-\d{2}-\d{2}$/.test(date))dates.push(date);}
      a.push(record);
    }
    if(currencies.size>1)throw new Error('Mixed currencies; export one currency per report.');
    if(events.size>1)throw new Error('Mixed result types; export one event type per report.');
    if(currencies.size===1 && !currencies.has(currency.toUpperCase()))throw new Error('Selected currency differs from CSV currency: '+[...currencies][0]);
    if(!a.length)throw new Error('No valid data rows. Check mapping, number format and missing values.');
    if(duplicates)warnings.push({code:'duplicate',count:duplicates});
    if(invalid)warnings.push({code:'invalid',count:invalid});
    if(totals)warnings.push({code:'total',count:totals});
    if(!clickColumn||missingClicks)warnings.push({code:'clicksMissing',count:missingClicks||undefined});
    if(newMissing)warnings.push({code:'newContactsMissing',count:newMissing});
    if(zeroResults)warnings.push({code:'blankResults',count:zeroResults});
    if(separateRows&&[...labelCounts.values()].some(v=>v>1))warnings.push({code:'ambiguousNames'});
    if(!currencies.size)warnings.push({code:'currency'});
    if(!events.size)warnings.push({code:'event'});
    if(map.revenue>=0&&a.some(r=>r.revenue===null))warnings.push({code:'revenue'});
    const blank=()=>({spend:0,impressions:0,clicks:clickColumn?0:null,results:0,revenue:map.revenue>=0?0:null,newContacts:null,newRows:0,rows:0});
    function add(dest,r){for(const k of ['spend','impressions','results'])dest[k]+=r[k];dest.clicks=dest.clicks===null||r.clicks===null?null:dest.clicks+r.clicks;dest.revenue=dest.revenue===null||r.revenue===null?null:dest.revenue+r.revenue;if(r.newContacts!==null){dest.newContacts=(dest.newContacts??0)+r.newContacts;dest.newRows++;}dest.rows++;}
    const dayCounts=new Map();
    for(const r of a){if(/^\d{4}-\d{2}-\d{2}$/.test(r.date)&&r.date===r.endDate)dayCounts.set(r.date,(dayCounts.get(r.date)||0)+1);}
    const dayMode=dayCounts.size>=2&&[...dayCounts.values()].reduce((x,y)=>x+y,0)===a.length;
    if(dayMode&&separateRows&&a.some(r=>!r.id)){const at=warnings.findIndex(w=>w.code==='ambiguousNames');if(at>=0)warnings.splice(at,1);warnings.push({code:'dailyNameGrouping'});}
    const groupKey=r=>dayMode&&separateRows&&!r.id?JSON.stringify(['name_delivery',r.rawName,r.delivery]):r.key;
    const groupLabel=r=>dayMode&&separateRows&&!r.id?r.rawName+' ['+(r.delivery||'unknown')+']':r.campaign;
    const sum=blank(), groups=new Map();
    for(const r of a){const k=groupKey(r);add(sum,r);if(!groups.has(k))groups.set(k,{...blank(),campaign:groupLabel(r),delivery:r.delivery,groupedByName:dayMode&&separateRows&&!r.id});const g=groups.get(k);if(g.delivery!==r.delivery)g.delivery='mixed';add(g,r);}
    const total=metrics(sum);const campaigns=[...groups].map(([,x])=>{
      const m=metrics(x);let status='observe';
      if(!m.groupedByName&&target>0&&m.spend>=target*2&&m.results===0)status='review';
      else if(!m.groupedByName&&target>0&&m.results>=3&&m.cpr>target*1.25)status='review';
      else if(!m.groupedByName&&!invalid&&(!m.delivery||m.delivery==='active')&&target>0&&m.results>=5&&m.cpr!==null&&m.cpr<=target)status='candidate';
      return {...m,status};
    }).sort((x,y)=>y.spend-x.spend);
    const deliveryGroups=new Map();for(const r of a){if(!r.delivery)continue;if(!deliveryGroups.has(r.delivery))deliveryGroups.set(r.delivery,blank());add(deliveryGroups.get(r.delivery),r);}const byDelivery=[...deliveryGroups].map(([delivery,v])=>({delivery,...metrics(v)}));
    let trend=null;
    if(dayMode){
      const last=[...dayCounts.keys()].sort().at(-1), lastMs=Date.parse(last+'T00:00:00Z'), offset=n=>new Date(lastMs-n*86400000).toISOString().slice(0,10);
      const needed=Array.from({length:14},(_,i)=>offset(i));
      if(!invalid&&needed.every(d=>dayCounts.has(d))){
        const prev=blank(),cur=blank(), byGroup=new Map();
        const periodFor=d=>d>=offset(6)&&d<=last?'current':d>=offset(13)&&d<=offset(7)?'previous':null;
        for(const r of a){const per=periodFor(r.date);if(!per)continue;add(per==='current'?cur:prev,r);const key=groupKey(r);if(!byGroup.has(key))byGroup.set(key,{name:groupLabel(r),delivery:r.delivery,groupedByName:dayMode&&separateRows&&!r.id,previous:blank(),current:blank()});add(byGroup.get(key)[per],r);}
        const delta=(x,y)=>Number.isFinite(x)&&Number.isFinite(y)&&y>0?(x-y)/y*100:null;
        const compare=(previous,current)=>({previous:metrics(previous),current:metrics(current),spendDelta:delta(current.spend,previous.spend),resultDelta:delta(current.results,previous.results),costDelta:delta(ratio(current.spend,current.results),ratio(previous.spend,previous.results))});
        const objects=[...byGroup.values()].filter(x=>x.previous.spend+x.current.spend>0).map(g=>({...g,...compare(g.previous,g.current)})).sort((x,y)=>y.current.spend+y.previous.spend-x.current.spend-x.previous.spend);
        trend={previousPeriod:[offset(13),offset(7)],currentPeriod:[offset(6),last],...compare(prev,cur),objects};
      }else warnings.push({code:'insufficientDaily'});
    }
    return {total,campaigns,byDelivery,trend,dayMode,warnings,excludedRows,rows:a.length,excluded:table.rows.length-a.length,currency,eventName,period:dates.length?[dates.sort()[0],dates.at(-1)]:null,target};
  }
  function toCSV(rows) {
    // Neutralize formula-like text; numbers remain numeric.
    return rows.map(row=>row.map(v=>{if(v===null||v===undefined)return '';let s=String(v);if(typeof v==='string'&&/^[=+\-@\t\r]/.test(s))s="'"+s;return /[",\n\r]/.test(s)?'"'+s.replace(/"/g,'""')+'"':s;}).join(',')).join('\r\n');
  }
  return {spendCurrency,fields,readCSV,parseCSV,autoMap,parseNum,metrics,analyze,toCSV};
});
