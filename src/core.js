/* Pure, dependency-free calculations. MIT. */
(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.AdsAudit = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';
  const fields = {
    campaign: ['campaign name','campaign','название кампании','кампания','название рекламной кампании'],
    spend: ['amount spent','spend','расход','затраченная сумма','потрачено','сумма затрат','сумма расходов'],
    impressions: ['impressions','показы'],
    clicks: ['link clicks','clicks (link)','клики по ссылке','клики по ссылкам','переходы по ссылке'],
    results: ['results','leads','website leads','результаты','лиды','лиды на сайте','потенциальные клиенты'],
    revenue: ['purchase conversion value','website purchases conversion value','conversion value','revenue','ценность конверсии покупок','ценность конверсий покупок','выручка'],
    currency: ['currency','account currency','валюта','валюта аккаунта'],
    event: ['result type','result indicator','тип результата','показатель результата'],
    date: ['reporting starts','date','day','начало отчетного периода','начало отчетности','дата','день'],
    endDate: ['reporting ends','конец отчетного периода','конец отчетности']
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
    return Object.fromEntries(Object.entries(fields).map(([key,aliases])=>[key,headers.findIndex(h=>aliases.some(a=>normalize(h)===normalize(a)) || (key==='spend' && /^(amount spent|spend|затраченная сумма|потрачено|расход)\s*\([a-z]{3}\)$/i.test(h.trim()))) ]));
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
      cpr:ratio(a.spend,a.results),cvr:ratio(a.results,a.clicks,100),roas:ratio(a.revenue,a.spend)};
  }
  function spendCurrency(header) {
    return String(header || '').match(/\(([A-Za-z]{3})\)\s*$/)?.[1]?.toUpperCase() || '';
  }
  function analyze(table,map,opts={}) {
    const {format='dot',target=0,currency='USD',eventName='Leads',missingAsZero=false}=opts;
    for(const f of ['campaign','spend','impressions','clicks','results']) {
      if(!Number.isInteger(map[f])||map[f]<0||map[f]>=table.headers.length)throw new Error('Required column not mapped: '+f);
    }
    const selected=Object.values(map).filter(i=>Number.isInteger(i)&&i>=0);if(new Set(selected).size!==selected.length)throw new Error('A column cannot be mapped twice.');
    const a=[], warnings=[], seen=new Set(), currencies=new Set(), events=new Set(), dates=[];
    const headerCurrency=spendCurrency(table.headers[map.spend]);
    if(headerCurrency)currencies.add(headerCurrency);
    const excludedRows=[];
    let duplicates=0, invalid=0, missing=0, totals=0;
    for(const [index,row] of table.rows.entries()){
      const get=(k)=>map[k]>=0?row[map[k]]:null;
      const campaign=String(get('campaign')??'').trim();
      if(!campaign||/^(total|grand total|итого|всего|итог|summary|total results|общий итог)$/i.test(campaign)){totals++;excludedRows.push([index+2,'total']);continue;}
      const fingerprint=JSON.stringify(row);
      if(seen.has(fingerprint)){duplicates++;excludedRows.push([index+2,'duplicate']);continue;}seen.add(fingerprint);
      const record={campaign,spend:0,impressions:0,clicks:0,results:0,revenue:null};
      let bad=false;
      for(const key of ['spend','impressions','clicks','results','revenue']){
        if(key==='revenue'&&!(map.revenue>=0))continue;
        const n=parseNum(get(key),format);
        if(Number.isNaN(n)||n<0){bad=true;break;}
        if(n===null){if(key==='results'&&missingAsZero){record[key]=0;continue;}if(key==='revenue'){record[key]=null;continue;}missing++;bad=true;break;}
        record[key]=n;
      }
      if(bad){invalid++;excludedRows.push([index+2,'invalid']);continue;}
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
    if(!currencies.size)warnings.push({code:'currency'});
    if(!events.size)warnings.push({code:'event'});
    if(map.revenue>=0&&a.some(r=>r.revenue===null))warnings.push({code:'revenue'});
    const blank=()=>({spend:0,impressions:0,clicks:0,results:0,revenue:map.revenue>=0?0:null,rows:0});
    function add(dest,r){for(const k of ['spend','impressions','clicks','results'])dest[k]+=r[k];dest.revenue=dest.revenue===null||r.revenue===null?null:dest.revenue+r.revenue;dest.rows++;}
    const sum=blank(), groups=new Map();
    for(const r of a){add(sum,r);if(!groups.has(r.campaign))groups.set(r.campaign,blank());add(groups.get(r.campaign),r);}
    const total=metrics(sum);const campaigns=[...groups].map(([campaign,x])=>{
      const m=metrics(x);let status='observe';
      if(target>0&&m.spend>=target*2&&m.results===0)status='review';
      else if(target>0&&m.results>=3&&m.cpr>target*1.25)status='review';
      else if(!invalid&&target>0&&m.results>=5&&m.cpr!==null&&m.cpr<=target)status='candidate';
      return {campaign,...m,status};
    }).sort((x,y)=>y.spend-x.spend);
    return {total,campaigns,warnings,excludedRows,rows:a.length,excluded:table.rows.length-a.length,currency,eventName,period:dates.length?[dates.sort()[0],dates.at(-1)]:null,target};
  }
  function toCSV(rows) {
    // Neutralize formula-like text; numbers remain numeric.
    return rows.map(row=>row.map(v=>{if(v===null||v===undefined)return '';let s=String(v);if(typeof v==='string'&&/^[=+\-@\t\r]/.test(s))s="'"+s;return /[",\n\r]/.test(s)?'"'+s.replace(/"/g,'""')+'"':s;}).join(',')).join('\r\n');
  }
  return {spendCurrency,fields,readCSV,parseCSV,autoMap,parseNum,metrics,analyze,toCSV};
});
