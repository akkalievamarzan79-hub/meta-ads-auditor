'use strict';
const $=id=>document.getElementById(id), core=window.AdsAudit;
const tr={
ru:{subtitle:'Локальный аудит рекламы',privacy:'● Данные остаются на устройстве',tool:'АНАЛИЗ КАМПАНИЙ',heading:'Где реклама теряет эффективность?',intro:'Загрузите отчёт Meta Ads и получите диагностику затрат, кликов и целевых результатов.',demo:'Открыть демо',data:'Источник данных',upload:'Загрузить CSV',drop:'Выберите файл или перетащите сюда',exportNote:'Экспортируйте один уровень данных без итоговых строк: кампании, группы объявлений или объявления. Не смешивайте валюты, события и пересекающиеся периоды.',currency:'Валюта',eventName:'Целевой результат',target:'Целевая стоимость результата',format:'Формат чисел',blankZero:'Считать пустой результат нулём (только если это подтверждено)',mapping:'Сопоставление столбцов',run:'Рассчитать аудит',empty:'Загрузите данные для анализа',emptyDesc:'Можно начать с демонстрационного отчёта. Он содержит вымышленные данные.',overview:'Сводка эффективности',download:'CSV отчёт',prompt:'Промпт для ИИ',quality:'Проверка качества данных',spendChart:'Расход по кампаниям',campaigns:'Кампании',sort:'Сортировка',sortSpend:'По расходу',sortCpr:'По стоимости результата',sortResults:'По результатам',campaign:'Кампания',spend:'Расход',impressions:'Показы',clicks:'Клики по ссылке',results:'Результаты',revenue:'Выручка (атрибутированная)',event:'Тип результата',date:'Начало периода',endDate:'Конец периода',cpr:'Цена результата',status:'Статус',actions:'План проверки',rules:'Рекомендации основаны на прозрачных правилах, а не на модели ИИ. Не изменяйте бюджеты без проверки периода, атрибуции, качества лидов и этапа обучения.',promptTitle:'Промпт для анализа в ChatGPT',promptPrivacy:'Названия кампаний заменены номерами. Отправка в ИИ только вручную; инструмент не передаёт данные автоматически.',copy:'Копировать',affiliation:'Независимый проект. Не связан с Meta или OpenAI.',noColumn:'Не сопоставлено',demoBadge:'ДЕМО · ВЫМЫШЛЕННЫЕ ДАННЫЕ',realBadge:'ЗАГРУЖЕННЫЙ ОТЧЁТ',rows:'строк',excluded:'исключено',targetNote:'Цель',review:'Проверить',candidate:'Кандидат на масштабирование',observe:'Наблюдать',more:'Показаны 10 крупнейших по расходу',noFile:'Сначала загрузите CSV или откройте демо.',fileLarge:'Максимальный размер файла 20 МБ.',badCurrency:'Введите трёхбуквенный код валюты (KZT, USD, EUR).',badTarget:'Целевая стоимость должна быть числом от 0.',invalidData:'Не удалось рассчитать: ',copied:'Скопировано.',manualCopy:'Выделите текст и скопируйте вручную.',notAvailable:'н/д',missingTarget:'Не задана стоимость результата: установите целевой KPI для оценки.',noFlags:'Сейчас нет кампаний, соответствующих порогам правил. Продолжайте наблюдать.',reviewZero:'Расход ≥ 2 целевых стоимостей при нуле результатов. Проверьте трекинг, посадочную страницу, оффер и качество трафика.',reviewHigh:'Получено минимум 3 результата, стоимость более чем на 25% выше целевой. Проверьте CTR, CPC, конверсию и качество лидов.',scale:'Минимум 5 результатов при стоимости не выше целевой. Проверьте устойчивость, качество и прибыльность перед масштабированием.',duplicate:'Точные дубли строк исключены. Проверьте, не были ли это отдельные законные строки.',invalid:'Строки с некорректными или отсутствующими обязательными числами исключены. Сводка неполная.',total:'Строки без названия кампании или с итоговой меткой исключены.',currencyWarning:'Валюта не подтверждена столбцом отчёта; используется выбранная вручную.',eventWarning:'Тип результата не подтверждён столбцом отчёта; убедитесь, что событие одинаково.',revenueWarning:'Выручка отсутствует в части строк; ROAS соответствующих агрегатов не рассчитан.'},
en:{subtitle:'Local advertising audit',privacy:'● Data stays on this device',tool:'CAMPAIGN ANALYSIS',heading:'Where is advertising losing efficiency?',intro:'Upload a Meta Ads report to diagnose spend, clicks and business results.',demo:'Open demo',data:'Data source',upload:'Upload CSV',drop:'Choose a file or drop it here',exportNote:'Export one reporting level, without totals: campaigns, ad sets, or ads. Do not mix currencies, result types or overlapping periods.',currency:'Currency',eventName:'Result event',target:'Target cost per result',format:'Number format',blankZero:'Treat blank results as zero (only when verified)',mapping:'Column mapping',run:'Run audit',empty:'Upload data to get started',emptyDesc:'Try the demo report first. It contains fictional data.',overview:'Performance overview',download:'CSV report',prompt:'AI prompt',quality:'Data quality checks',spendChart:'Campaign spend',campaigns:'Campaigns',sort:'Sort',sortSpend:'By spend',sortCpr:'By cost per result',sortResults:'By results',campaign:'Campaign',spend:'Spend',impressions:'Impressions',clicks:'Link clicks',results:'Results',revenue:'Attributed revenue',event:'Result type',date:'Start date',endDate:'End date',cpr:'Cost per result',status:'Status',actions:'Review plan',rules:'Recommendations use transparent rules, not an AI model. Check time period, attribution, lead quality and learning status before changing budgets.',promptTitle:'Prompt for analysis in ChatGPT',promptPrivacy:'Campaign names are replaced with IDs. Share with AI manually; the tool never transmits data automatically.',copy:'Copy',affiliation:'Independent project. Not affiliated with Meta or OpenAI.',noColumn:'Unmapped',demoBadge:'DEMO · FICTIONAL DATA',realBadge:'IMPORTED REPORT',rows:'rows',excluded:'excluded',targetNote:'Target',review:'Review',candidate:'Scale candidate',observe:'Observe',more:'Top 10 campaigns by spend',noFile:'Upload CSV or open the demo first.',fileLarge:'Maximum file size is 20 MB.',badCurrency:'Enter a 3-letter currency code (KZT, USD, EUR).',badTarget:'Target must be a number ≥ 0.',invalidData:'Unable to calculate: ',copied:'Copied.',manualCopy:'Select the text and copy it manually.',notAvailable:'n/a',missingTarget:'Set a target cost per result to enable rule-based evaluation.',noFlags:'No campaigns meet the review or scale rules. Continue monitoring.',reviewZero:'Spend ≥ 2× target with zero results. Check tracking, landing page, offer and traffic quality.',reviewHigh:'At least 3 results, with cost more than 25% above target. Check CTR, CPC, conversion and lead quality.',scale:'At least 5 results with cost at or below target. Check stability, quality and profitability before scaling.',duplicate:'Exact duplicate rows excluded. Verify they were not legitimate distinct rows.',invalid:'Rows with invalid or missing required numbers were excluded; totals are incomplete.',total:'Blank or summary campaign rows excluded.',currencyWarning:'Currency not verified from CSV; manual selection is used.',eventWarning:'Result type not verified from CSV; check that all rows use the same event.',revenueWarning:'Revenue missing for some rows; affected aggregate ROAS is unavailable.'}
};
Object.assign(tr.ru,{overview:'Обзор кампаний',settings:'Настройки',budget:'Распределение расходов',spendChart:'Сравнение кампаний',demoBadge:'Демоданные',realBadge:'Ваш отчёт',privacy:'Расчёты в браузере',candidate:'В пределах цели',target:'Целевая цена (0 отключает оценку)',more:'Показаны первые 10 по выбранной метрике',indexes:'Номера записей с учётом заголовка',noTarget:'Цель не задана',share:'расходов',above:'сверх цели',below:'ниже цели',at:'в пределах цели',reviewShare:'на проверку',few:'Без оценки',qualityHint:'Проверьте исключённые строки перед сравнением.'});
Object.assign(tr.en,{overview:'Campaign overview',settings:'Settings',budget:'Spend breakdown',spendChart:'Campaign comparison',demoBadge:'Demo data',realBadge:'Your report',privacy:'Calculated in your browser',candidate:'Within target',target:'Target cost (0 disables flags)',more:'Top 10 by selected metric',indexes:'Record numbers including header',noTarget:'No target set',share:'of spend',above:'over target',below:'below target',at:'on target',reviewShare:'to review',few:'Unrated',qualityHint:'Check excluded rows before comparing campaigns.'});
let lang='ru',table=null,map={},audit=null,isDemo=false;
const t=k=>tr[lang][k]??k;
const fmt=(n,d=2)=>n===null||n===undefined?t('notAvailable'):Intl.NumberFormat(lang==='ru'?'ru-RU':'en-US',{maximumFractionDigits:d}).format(n);
const rowLabel=n=>lang==='ru'?n+' '+({one:'строка',few:'строки',many:'строк'}[new Intl.PluralRules('ru').select(n)]||'строк'):n+(n===1?' row':' rows');
const money=n=>n===null||n===undefined?t('notAvailable'):fmt(n,2)+' '+({KZT:'₸',USD:'USD',EUR:'€'}[audit.currency]||audit.currency);
function el(tag,text,cls){const e=document.createElement(tag);if(text!==undefined)e.textContent=text;if(cls)e.className=cls;return e;}
function clear(node){node.replaceChildren();}
function showError(msg){
  const ru=[['Mixed currencies','Валюта в заголовке или строках не совпадает. Оставьте одну валюту.'],['Selected currency','Выбранная валюта отличается от валюты отчёта.'],['Mixed result','Найдены разные типы результатов. Выберите одно событие в выгрузке.'],['Required column','Сопоставьте обязательные столбцы со звёздочкой.'],['A column','Каждый столбец можно выбрать только один раз.'],['No valid','Проверьте формат чисел, столбцы и пропуски. Нет подходящих строк.'],['Could not detect','Нужен CSV с заголовком и минимум одной строкой данных.'],['Empty or duplicate','В файле есть пустые или повторяющиеся заголовки.'],['Inconsistent number','Количество столбцов в строках различается. Проверьте CSV.']];
  const match=ru.find(([k])=>msg.includes(k));if(lang==='ru'&&match)msg=match[1];
  if(!$('options').open)$('options').showModal();
  $('error').textContent=msg;$('error').hidden=false;$('error').scrollIntoView({block:'nearest'});}
function applyLanguage(){document.documentElement.lang=lang;document.querySelectorAll('[data-i]').forEach(e=>e.textContent=t(e.dataset.i));$('lang').textContent=lang==='ru'?'EN':'RU';if(table)buildMapping();if(audit){if(audit.demo&&['Лиды','Leads'].includes(audit.eventName)){audit.eventName=lang==='ru'?'Лиды':'Leads';if(isDemo)$('eventName').value=audit.eventName;}render();}}
$('lang').addEventListener('click',()=>{lang=lang==='ru'?'en':'ru';applyLanguage();});
function setFile(text,name,demo=false){try{const parsed=core.readCSV(text);table=parsed;map=core.autoMap(parsed.headers);isDemo=demo;
if(!demo){
 const first=parsed.rows[0];
 $('target').value=''; $('missing').checked=false;
 $('currency').value=core.spendCurrency(parsed.headers[map.spend])||first[map.currency]||'KZT';
 $('format').value=/,\d{1,2}$/.test(first[map.spend]||'')?'comma':'dot';
 $('eventName').value=first[map.event]||parsed.headers[map.results]||t('results');
}
$('filename').textContent=name+' · '+rowLabel(table.rows.length);$('error').hidden=true;buildMapping();if(!demo){$('mapping').open=['campaign','spend','impressions','clicks','results'].some(k=>map[k]<0);if(!$('options').open)$('options').showModal();$('options').scrollTop=0;}}catch(e){showError(t('invalidData')+e.message);}}
async function loadFile(file){if(!file)return;if(file.size>20*1024*1024){showError(t('fileLarge'));return;}try{let buffer=await file.arrayBuffer();let encoding='utf-8';const b=new Uint8Array(buffer);if(b[0]===0xff&&b[1]===0xfe)encoding='utf-16le';if(b[0]===0xfe&&b[1]===0xff)encoding='utf-16be';setFile(new TextDecoder(encoding).decode(buffer),file.name);}catch(e){showError(t('invalidData')+e.message);}}
$('file').addEventListener('change',()=>loadFile($('file').files[0]));const drop=$('drop');drop.addEventListener('dragover',e=>{e.preventDefault();drop.classList.add('over');});drop.addEventListener('dragleave',()=>drop.classList.remove('over'));drop.addEventListener('drop',e=>{e.preventDefault();drop.classList.remove('over');loadFile(e.dataTransfer.files[0]);});
$('pick').onclick=()=>{$('file').value='';$('file').click();};
$('config').onclick=()=>$('options').showModal();
$('close').onclick=()=>$('options').close();
$('chartChoice').onchange=()=>renderBars();
const demoCSV='/* DEMO_CSV */';
$('demo').addEventListener('click',()=>{setFile(demoCSV,'demo.csv',true);$('currency').value='KZT';$('eventName').value=lang==='ru'?'Лиды':'Leads';$('target').value='1800';$('format').value='dot';$('missing').checked=false;$('mapping').open=false;run();});
function buildMapping(){clear($('mapFields'));for(const field of Object.keys(core.fields)){const label=el('label'), s=el('span',t(field)+(['campaign','spend','impressions','clicks','results'].includes(field)?' *':'')), select=el('select');const empty=el('option',t('noColumn'));empty.value=-1;select.append(empty);table.headers.forEach((h,i)=>{const o=el('option',h);o.value=i;select.append(o);});select.value=map[field]??-1;select.addEventListener('change',()=>{map[field]=Number(select.value);});label.append(s,select);$('mapFields').append(label);}}
function run(){try{if(!table)throw new Error(t('noFile'));let c=$('currency').value.trim().toUpperCase();if(!/^[A-Z]{3}$/.test(c))throw new Error(t('badCurrency'));if($('target').validity.badInput)throw new Error(t('badTarget'));const target=Number($('target').value||0);if(!Number.isFinite(target)||target<0)throw new Error(t('badTarget'));audit=core.analyze(table,map,{currency:c,target,format:$('format').value,eventName:$('eventName').value.trim()||t('results'),missingAsZero:$('missing').checked});audit.demo=isDemo;$('error').hidden=true;$('promptPanel').hidden=true;$('copyStatus').textContent='';$('demo').hidden=isDemo;if($('options').open)$('options').close();render();}catch(e){showError(t('invalidData')+e.message);}}
$('run').addEventListener('click',run);$('sort').addEventListener('change',()=>audit&&renderTable());
function render(){if(!audit)return;$('results').hidden=false;$('dataBadge').textContent=t(audit.demo?'demoBadge':'realBadge');$('scope').textContent=[audit.eventName,audit.currency,audit.period?.map(d=>new Date(d+'T12:00:00').toLocaleDateString(lang==='ru'?'ru-RU':'en-GB',{day:'numeric',month:'short',year:'numeric'})).join(' – '),rowLabel(audit.rows),audit.excluded?t('excluded')+': '+audit.excluded:null].filter(Boolean).join(' · ');renderKpis();renderQuality();renderBars();renderTable();renderActions();if(!$('promptPanel').hidden)$('promptText').value=makePrompt();}
function renderKpis(){
 clear($('kpis'));
 const a=audit.total;
 const delta=audit.target&&a.cpr!==null?(a.cpr/audit.target-1)*100:null;
 const detail=delta===null?audit.target?t('notAvailable'):t('noTarget'):Math.abs(delta)<.05?t('at'):fmt(Math.abs(delta),1)+'% '+t(delta>0?'above':'below');
 const entries=[
  [t('spend'),money(a.spend),'CPM · '+money(a.cpm)],
  [t('results'),fmt(a.results),audit.eventName],
  [t('cpr'),money(a.cpr),detail],
  ['CTR',a.ctr===null?t('notAvailable'):fmt(a.ctr)+'%','CPC · '+money(a.cpc)]
 ];
 entries.forEach(([label,value,note],i)=>{
  const box=el('div',undefined,'kpi');
  box.append(el('small',label),el('strong',value),el('span',note,i===2&&delta!==null?(delta>0?'high':'low'):''));
  $('kpis').append(box);
 });
 const list=['review','candidate','observe'].map(key=>({key,value:audit.campaigns.reduce((n,c)=>n+(c.status===key?c.spend:0),0)}));
 const pct=n=>a.spend?100*n/a.spend:0;
 const ring=el('div',undefined,'ring'), center=el('div'), legend=el('div',undefined,'legend');
 ring.style.setProperty('--red',pct(list[0].value)+'%');
 ring.style.setProperty('--green',pct(list[0].value+list[1].value)+'%');
 center.append(el('strong',a.spend&&audit.target?fmt(pct(list[0].value),1)+'%':fmt(audit.campaigns.length)),el('small',a.spend&&audit.target?t('reviewShare'):t('campaigns')));
 ring.append(center);
 for(const {key,value} of list){
  const entry=el('div',undefined,'entry '+key);
  entry.append(el('small',t(key)),el('b',money(value)));legend.append(entry);
 }
 $('summary').replaceChildren(ring,legend);
 const facts=[t('impressions')+' · '+fmt(a.impressions),t('clicks')+' · '+fmt(a.clicks),'ROAS · '+(a.roas===null?t('notAvailable'):fmt(a.roas)+'×')];
 if(audit.target)facts.push(t('targetNote')+' · '+money(audit.target));
 $('facts').replaceChildren(...facts.map(v=>el('span',v)));
}
function renderQuality(){
 clear($('warnings'));$('quality').hidden=!audit.warnings.length;
 for(const w of audit.warnings){
  const key={currency:'currencyWarning',event:'eventWarning',revenue:'revenueWarning'}[w.code]||w.code;
  const text=t(key)+(w.count?' ('+w.count+')':'');
  const item=el('li',text), records=audit.excludedRows.filter(row=>row[1]===w.code).map(row=>row[0]);
  if(records.length){const details=el('details');details.append(el('summary',t('indexes')),el('div',records.join(', ')));item.append(details);}
  $('warnings').append(item);
 }
}
function renderBars(){
 clear($('bars'));const key=$('chartChoice').value;
 const list=[...audit.campaigns].sort((a,b)=>(b[key]??-Infinity)-(a[key]??-Infinity)).slice(0,10);
 const max=Math.max(...list.map(a=>a[key]||0))||1;
 $('chartMeta').textContent=audit.campaigns.length>10?t('more'):'';
 for(const a of list){
  const row=el('div',undefined,'bar-row'), name=el('span',a.campaign,'bar-name'), track=el('div',undefined,'bar-track'), fill=el('div',undefined,'bar-fill');
  name.title=a.campaign;fill.style.width=(a[key]/max*100)+'%';track.append(fill);
  row.append(name,track,el('span',key==='results'?fmt(a[key]):money(a[key]),'bar-value'));$('bars').append(row);
 }
}
function renderTable(){clear($('campaignRows'));const key=$('sort').value;const list=[...audit.campaigns].sort((a,b)=>(b[key]??-Infinity)-(a[key]??-Infinity));for(const a of list){const row=el('tr');const cells=[a.campaign,money(a.spend),fmt(a.results),money(a.cpm),a.ctr===null?t('notAvailable'):fmt(a.ctr)+'%',money(a.cpc),money(a.cpr),a.roas===null?t('notAvailable'):fmt(a.roas)+'×'];for(const value of cells){const cell=el('td',value);cell.title=String(value);row.append(cell);}const td=el('td');td.append(el('span',t(a.status),'status '+a.status));row.append(td);$('campaignRows').append(row);}}
function renderActions(){clear($('recommendations'));if(!audit.target){$('recommendations').append(el('p',t('missingTarget'),'muted'));return;}const list=audit.campaigns.filter(a=>a.status!=='observe').sort((a,b)=>Number(b.status==='review')-Number(a.status==='review'));if(!list.length){$('recommendations').append(el('p',t('noFlags'),'muted'));return;}for(const a of list){const row=el('div',undefined,'recommendation'), badge=el('span',t(a.status),'status '+a.status), coverage=el('div');coverage.append(el('b',a.campaign),el('p',t(a.status==='candidate'?'scale':a.results===0?'reviewZero':'reviewHigh')));row.append(badge,coverage);$('recommendations').append(row);}}
function makePrompt(){const labels=['campaign','spend','impressions','link_clicks','results','cpm','ctr_percent','cpc','cost_per_result','roas','status'];const rows=audit.campaigns.map((a,i)=>['Campaign '+(i+1),a.spend,a.impressions,a.clicks,a.results,a.cpm,a.ctr,a.cpc,a.cpr,a.roas,a.status]);const tableText=core.toCSV([labels,...rows]);return (lang==='ru'?'Выступи как профессиональный аналитик Meta Ads. Проверь данные, объясни ограничения и предложи приоритетные гипотезы по воронке и тесты с критериями. Не объявляй причины установленными без доказательств, не выдумывай данные. Не советуй изменять бюджет только по одному показателю.':'Act as a Meta Ads performance analyst. Check data limitations, prioritize funnel hypotheses and tests with success criteria. Do not invent data or assert causality without evidence. Do not suggest budget changes based on one metric alone.')+'\n\n'+JSON.stringify({currency:audit.currency,resultEvent:audit.eventName,target:audit.target,period:audit.period,excludedRows:audit.excluded,qualityWarnings:audit.warnings.map(w=>w.code)},null,2)+'\n\n'+tableText;}
$('prompt').addEventListener('click',()=>{if(!audit)return;$('promptPanel').hidden=false;$('promptText').value=makePrompt();$('promptPanel').scrollIntoView({behavior:'smooth'});});$('copyPrompt').addEventListener('click',async()=>{try{await navigator.clipboard.writeText($('promptText').value);$('copyStatus').textContent=t('copied');}catch{$('promptText').select();$('copyStatus').textContent=t('manualCopy');}});
$('download').addEventListener('click',()=>{if(!audit)return;const fields=['campaign','spend','impressions','link_clicks','results','cpm','ctr_percent','cpc','cost_per_result','roas','status','currency','result_event','target_cost'];const rows=audit.campaigns.map(a=>[a.campaign,a.spend,a.impressions,a.clicks,a.results,a.cpm,a.ctr,a.cpc,a.cpr,a.roas,a.status,audit.currency,audit.eventName,audit.target]);const blob=new Blob(['\uFEFF'+core.toCSV([fields,...rows])],{type:'text/csv;charset=utf-8'});const url=URL.createObjectURL(blob),link=el('a');link.href=url;link.download=audit.demo?'demo-audit.csv':'meta-ads-audit.csv';link.click();setTimeout(()=>URL.revokeObjectURL(url),1000);});
applyLanguage();

$('demo').click();
