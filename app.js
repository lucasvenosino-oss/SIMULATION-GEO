const $=id=>document.getElementById(id);
const ids=['method','area','heat','heatPower','savings','ecs','loop','ecsPower','loopPower','cool','coolPower','useHeat','useEcs','useCool','tempHeat','tempEcs','sizing','pacPower','capture','ratioPower','ratioEnergy','depth','drillCost','electricity','fuel','refEfficiency','pacCost','refCost','maintenance'];
const labels={method:'Méthode',area:'Surface chauffée (m²)',heat:'Chauffage (MWh/an)',heatPower:'Puissance chauffage (kW)',ecs:'ECS charge (MWh/an)',loop:'ECS bouclage (MWh/an)',cool:'Froid (MWh/an)',coolPower:'Puissance froid (kW)',pac:'Puissance PAC (kW)',extract:'Puissance prélevée sous-sol (kW)',inject:'Puissance injectée sous-sol (kW)',length:'Linéaire sondes (ml)',count:'Nombre de sondes',investment:'Investissement géothermie (k€)',payback:'TR brut (ans)',saving:'Économie exploitation (€/an)'};
let scenarios=[],current=null,last=null;
function read(){let o={name:$('scenarioName').value||'Scénario',};ids.forEach(id=>o[id]=$(id).value);return o}
function num(o,k){return Math.max(0,Number(o[k])||0)}
function calc(o){
 const heat=num(o,'heat')*(1-num(o,'savings')/100), ecs=num(o,'ecs'),loop=num(o,'loop'),cool=num(o,'cool');
 const hp=num(o,'heatPower')*(1-num(o,'savings')/100), ep=num(o,'ecsPower'),lp=num(o,'loopPower'),cp=num(o,'coolPower');
 const h=Number(o.useHeat)===1, e=Number(o.useEcs), c=Number(o.useCool);
 const t=num(o,'tempHeat')||45, te=num(o,'tempEcs')||60;
 const copH=Math.max(1.2,Math.round(.58*(t+2+273.15)/(t-4+4)*10)/10);
 const copE=Math.max(1.2,Math.round(.54*(te+2+273.15)/(te-4+4)*10)/10);
 const eer=c===2?20:(c===1?Math.max(1.5,Math.round((.58*(27+2+273.15)/(27-7+4)-1)*10)/10):0);
 const hLoad=(h?hp:0)+(e===1?ep:e===2?ep+lp:0);
 const sizing=num(o,'sizing')===1?Math.max(hLoad,c===1?cp:0):num(o,'pacPower');
 const pac=Math.max(0,sizing);
 const ratio=hLoad>0?Math.min(1,Math.max(0,1.757*Math.pow(pac/hLoad,3)-4.469*Math.pow(pac/hLoad,2)+3.721*(pac/hLoad)-.0129)):0;
 const coverageHeat=(h?heat:0)+(e===1?ecs:e===2?ecs+loop:0);
 const deliveredHeat=num(o,'sizing')===1?coverageHeat*ratio:coverageHeat*ratio;
 const elHeat=(h?heat*ratio/copH:0)+(e===1?ecs*ratio/copE:e===2?(ecs+loop)*ratio/copE:0);
 const auxHeat=elHeat*.10, deliveredCool=c===1?cool:0,elCool=c===1?cool/Math.max(1,eer):0,auxCool=elCool*.1;
 const extract=(h?Math.min(pac,hp)*(copH-1)/copH:0)+(e===1?Math.min(Math.max(0,pac-(h?hp:0)),ep)*(copE-1)/copE:e===2?Math.min(Math.max(0,pac-(h?hp:0)),ep+lp)*(copE-1)/copE:0);
 const inject=c===1?Math.min(pac,cp)*(eer+1)/eer:(c===2?cp:0);
 const annualExtract=(h?heat*(copH-1)/copH:0)+(e===1?ecs*(copE-1)/copE:e===2?(ecs+loop)*(copE-1)/copE:0);
 const annualInject=c===1?cool*(eer+1)/eer:(c===2?cool:0);
 const capture=o.capture;
 const ratioP=num(o,'ratioPower')||50,ratioE=num(o,'ratioEnergy')||100;
 const length=capture==='sondes'?Math.ceil(Math.max(extract*1000/ratioP,annualExtract*1000/ratioE)/10)*10:0;
 const depth=num(o,'depth')||150,count=length?Math.ceil(length/depth):0,actualLength=count*depth;
 const drill=actualLength*num(o,'drillCost')/1000;
 const geoInvest=drill+num(o,'pacCost');
 const refEfficiency=Math.min(1,Math.max(.01,Number(o.refEfficiency)||.95));
 const refHeat=(heat+(e?ecs+ (e===2?loop:0):0))/refEfficiency;
 const electricity=(elHeat+auxHeat+elCool+auxCool)*num(o,'electricity');
 const reference=refHeat*num(o,'fuel')+(c===1?cool/2.5*num(o,'electricity'):0);
 const geoOpex=electricity+num(o,'maintenance'),saving=reference-geoOpex;
 const refInvest=((hp+(e?ep+ (e===2?lp:0):0))*num(o,'refCost')/1000);
 const extra=geoInvest-refInvest;
 const payback=saving>0?extra*1000/saving:null;
 const flowHot=extract/(1.163*5),flowCold=inject/(1.163*5);
 return {heat,ecs,loop,cool,hp,ep,lp,cp,copH,copE,eer,pac,ratio,deliveredHeat,elHeat,auxHeat,deliveredCool,elCool,auxCool,extract,inject,annualExtract,annualInject,length,count,actualLength,drill,geoInvest,refHeat,electricity,reference,geoOpex,saving,refInvest,extra,payback,flowHot,flowCold};
}
function fmt(v,d=1){return Number.isFinite(v)?v.toLocaleString('fr-FR',{maximumFractionDigits:d,minimumFractionDigits:0}):'—'}
function euro(v){return fmt(v,0)+' €'}
function row(k,v){return `<div class="metric"><span>${k}</span><b>${v}</b></div>`}
function render(o,r){
 last={o,r};$('resultSubtitle').textContent=o.name+' · calcul actualisé';
 $('kpis').innerHTML=[['Puissance PAC',fmt(r.pac)+' kW'],['Linéaire sondes',o.capture==='sondes'?fmt(r.actualLength,0)+' ml':'—'],['Investissement géothermie',fmt(r.geoInvest)+' k€'],['Économie annuelle',euro(r.saving)]].map(x=>`<div class="kpi"><small>${x[0]}</small><strong>${x[1]}</strong></div>`).join('');
 $('energyTable').innerHTML=row('Besoins chauffage',fmt(r.heat)+' MWh/an')+row('Besoins ECS charge + bouclage',fmt(r.ecs+r.loop)+' MWh/an')+row('Besoins froid',fmt(r.cool)+' MWh/an')+row('COP chauffage estimé',fmt(r.copH,2))+row('COP ECS estimé',fmt(r.copE,2))+row('Électricité PAC chaud + auxiliaires',fmt(r.elHeat+r.auxHeat)+' MWh/an')+row('Électricité froid + auxiliaires',fmt(r.elCool+r.auxCool)+' MWh/an')+row('Couverture chauffage géothermie',fmt(r.ratio*100)+' %');
 $('captureTable').innerHTML=o.capture==='sondes'?row('Puissance prélevée sous-sol',fmt(r.extract)+' kW')+row('Puissance injectée sous-sol',fmt(r.inject)+' kW')+row('Chaleur annuelle prélevée',fmt(r.annualExtract)+' MWh/an')+row('Linéaire calculé',fmt(r.length,0)+' ml')+row('Nombre de sondes',fmt(r.count,0)) +row('Profondeur unitaire',fmt(num(o,'depth'),0)+' m')+row('Linéaire installé',fmt(r.actualLength,0)+' ml')+row('Coût estimé forage',fmt(r.drill)+' k€'):row('Débit mode chaud (ΔT=5°C)',fmt(r.flowHot)+' m³/h')+row('Débit mode froid (ΔT=5°C)',fmt(r.flowCold)+' m³/h')+row('Puissance prélevée',fmt(r.extract)+' kW')+row('Puissance injectée',fmt(r.inject)+' kW')+'<p class="hint">Le débit est indicatif ; la productivité et la réinjection doivent être validées par une étude hydrogéologique.</p>';
 $('economicTable').innerHTML=row('Investissement géothermie',fmt(r.geoInvest)+' k€ HT')+row('Investissement référence estimé',fmt(r.refInvest)+' k€ HT')+row('Surinvestissement',fmt(r.extra)+' k€ HT')+row('Coût exploitation géothermie',euro(r.geoOpex)+'/an')+row('Coût exploitation référence',euro(r.reference)+'/an')+row('Économie annuelle',euro(r.saving)+'/an')+row('Temps de retour brut simplifié',r.payback===null?'Non calculable':fmt(r.payback)+' ans');
 const warnings=[];
 if(Number(o.method)===2)warnings.push('Méthode factures sélectionnée : les besoins doivent être saisis en valeurs utiles déjà retraitées (rendement, DJU et ECS non recalculés automatiquement dans cette version).');
 if(Number(o.method)===3)warnings.push('Méthode ratios sélectionnée : renseignez les besoins estimés dans les champs ci-dessus ; les tables complètes de ratios BDD de l’Excel ne sont pas encore embarquées.');
 if(o.capture==='sondes')warnings.push('Les ratios W/ml et kWh/ml/an sont des entrées modifiables ; ils doivent être justifiés par le contexte géologique, climatique et un éventuel TRT.');
 if(o.capture==='nappe')warnings.push('La matrice fournit un débit sur ΔT=5°C ; disponibilité de la ressource, rabattement, chimie et autorisations ne sont pas modélisés.');
 warnings.push('Les COP, la courbe de couverture PAC et le bilan économique sont des estimations simplifiées. Vérifier les résultats avec les formules complètes de la matrice V9 avant décision.');
 if(r.saving<=0)warnings.push('L’économie annuelle calculée est nulle ou négative : le temps de retour n’est pas calculable.');
 $('warnings').innerHTML=warnings.map(w=>`<li class="warn">${w}</li>`).join('');
}
function compute(){const o=read(),r=calc(o);render(o,r);return {o,r}}
function fill(o){$('scenarioName').value=o.name||'Scénario';ids.forEach(id=>{if(o[id]!==undefined)$(id).value=o[id]})}
function store(){const x=compute();const idx=scenarios.findIndex(s=>s.id===current);const s={id:current||Date.now(),name:x.o.name,o:x.o,r:x.r};if(idx>=0)scenarios[idx]=s;else{scenarios.push(s);current=s.id}renderScenarios();return s}
function renderScenarios(){$('scenarioList').innerHTML=scenarios.length?scenarios.map(s=>`<div class="scenario"><div><b>${s.name}</b><br><small>${fmt(s.r.pac)} kW PAC · ${fmt(s.r.geoInvest)} k€ · ${s.r.payback===null?'TR —':fmt(s.r.payback)+' ans'}</small></div><div><button class="ghost" onclick="loadScenario(${s.id})">Charger</button><button class="ghost" onclick="deleteScenario(${s.id})">Supprimer</button></div></div>`).join(''):'<p>Aucun scénario enregistré. Utilisez « Enregistrer le scénario » ou « Nouvelle simulation ».</p>';
 $('comparison').innerHTML=scenarios.length?`<div class="card" style="margin-top:15px;overflow:auto"><table><thead><tr><th>Indicateur</th>${scenarios.map(s=>`<th>${s.name}</th>`).join('')}</tr></thead><tbody>${[['Puissance PAC (kW)','pac'],['Investissement (k€)','geoInvest'],['Économie annuelle (€)','saving'],['Temps de retour (ans)','payback'],['Linéaire sondes (ml)','actualLength']].map(([l,k])=>`<tr><th>${l}</th>${scenarios.map(s=>`<td>${s.r[k]===null?'—':fmt(s.r[k])}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`:''}
window.loadScenario=id=>{let s=scenarios.find(x=>x.id===id);if(!s)return;current=id;fill(s.o);compute();tab('inputs')};
window.deleteScenario=id=>{scenarios=scenarios.filter(x=>x.id!==id);if(current===id)current=null;renderScenarios()};
function tab(id){document.querySelectorAll('.panel').forEach(p=>p.classList.toggle('active',p.id===id));document.querySelectorAll('.tab').forEach(b=>b.classList.toggle('active',b.dataset.tab===id));if(id==='results')compute();if(id==='compare')renderScenarios()}
document.querySelectorAll('.tab').forEach(b=>b.addEventListener('click',()=>tab(b.dataset.tab)));
$('newScenario').onclick=()=>{current=null;fill({name:`Scénario ${scenarios.length+1}`,method:1,area:1000,heat:100,heatPower:100,savings:0,ecs:0,loop:0,ecsPower:0,loopPower:0,cool:0,coolPower:0,useHeat:1,useEcs:0,useCool:0,tempHeat:45,tempEcs:60,sizing:1,pacPower:80,capture:'sondes',ratioPower:50,ratioEnergy:100,depth:150,drillCost:130,electricity:150,fuel:70,refEfficiency:.95,pacCost:0,refCost:200,maintenance:0});compute();tab('inputs')};
$('save').onclick=()=>{store();tab('compare')};$('reset').onclick=()=>{if(confirm('Réinitialiser les hypothèses ?'))$('newScenario').click()};
ids.forEach(id=>$(id).addEventListener('input',()=>{current=null;compute()}));
$('method').onchange=()=>{$('methodHint').textContent=({'1':'Saisir les besoins utiles et puissances connus du projet.','2':'Saisir les besoins utiles issus du retraitement des factures. Le calcul automatique des DJU et rendements de générateur reste à compléter.','3':'Saisir une estimation des besoins ; les ratios de la base Excel ne sont pas encore intégrés.'})[$('method').value];compute()};
function csv(rows){const data=rows.map(row=>row.map(v=>'"'+String(v??'').replaceAll('"','""')+'"').join(';')).join('\n');const a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['\ufeff'+data],{type:'text/csv;charset=utf-8'}));a.download='geosim-resultats.csv';a.click();URL.revokeObjectURL(a.href)}
$('export').onclick=()=>{if(!last)compute();let {o,r}=last;csv([['Indicateur','Valeur'],...Object.entries(labels).map(([k,l])=>[l,r[k]??o[k]??''])])};
$('compareExport').onclick=()=>csv([['Scénario','PAC kW','Investissement k€','Economie €/an','TR ans'],...scenarios.map(s=>[s.name,s.r.pac,s.r.geoInvest,s.r.saving,s.r.payback])]);
compute();