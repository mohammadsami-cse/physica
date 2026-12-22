const PE=require('../engine.js'), {LIST}=require('../formulas.js');
let pass=0, fail=0; const fails=[]; const rows=[];
function t(name,fn){ try{ fn(); pass++; }catch(e){ fail++; fails.push(name+': '+e.message); } }
const close=(a,b,tol=1e-6)=>Math.abs(a-b)<=tol*Math.max(1,Math.abs(b));
const defKnown=f=>{const k={}; for(const [s,v] of Object.entries(f.vars)) k[s]={value:v.def,unit:PE.Q[v.q].units[0][0]}; return k;};
const CONST_NAMES=Object.keys(PE.CONST);
for(const f of LIST){
  t(`#${f.id} variables declared`,()=>{ const {lhs,rhs}=PE.parse(f.eq); const vs=[...PE.varsOf({t:'+',a:lhs,b:rhs})];
    const decl=Object.keys(f.vars); vs.forEach(v=>{ if(!decl.includes(v)) throw new Error('undeclared '+v); }); decl.forEach(v=>{ if(!vs.includes(v)) throw new Error('unused '+v); if(CONST_NAMES.includes(v)) throw new Error('shadows constant '+v); }); });
  t(`#${f.id} dimensions`,()=>PE.checkDims(f));
  let base;
  t(`#${f.id} default solve`,()=>{ const k=defKnown(f); const r=PE.solve(f,k,f.find); base={...k,[f.find]:{value:r.value,unit:k[f.find].unit}};
    rows.push([f.id,f.name,f.find,f.vars[f.find].def,r.value]);
    if(!close(r.value,f.vars[f.find].def,5e-3)) throw new Error(`default ${f.vars[f.find].def} vs computed ${r.value}`); });
  if(!base) continue;
  for(const s of Object.keys(f.vars)){
    t(`#${f.id} round-trip ${s}`,()=>{ const k={...base}; const want=+k[s].value; k[s]={value:'',unit:k[s].unit};
      const r=PE.solve(f,k,s); const all=[r.value,...r.alternatives];
      if(!all.some(x=>close(x,want,1e-6))) throw new Error(`expected ${want}, got ${all.join(', ')}`); });
  }
}
// unit conversion tests
const U=[['temp','°C',100,373.15],['temp','°F',32,273.15],['pressure','atm',1,101325],['volume','L',10,0.01],['energy','eV',1,1.602176634e-19],['energy','kWh',1,3.6e6],['velocity','km/h',36,10],['length','ft',1,0.3048],['angle','°',180,Math.PI],['mass','lb',1,0.45359237],['capacitance','µF',1,1e-6],['time','h',1,3600]];
U.forEach(([q,u,x,si])=>{ t(`unit ${u}`,()=>{ if(!close(PE.toSI(q,u,x),si,1e-9)) throw new Error('to SI'); if(!close(PE.fromSI(q,u,si),x,1e-9)) throw new Error('from SI'); }); });
// error handling tests
const ideal=LIST.find(f=>f.name==='Ideal gas law');
const expectErr=(name,fn,re)=>t(name,()=>{ let ok=false; try{fn();}catch(e){ ok=re.test(e.message);} if(!ok) throw new Error('expected error '+re); });
expectErr('negative absolute temperature rejected',()=>PE.solve(ideal,{V:{value:10,unit:'L'},n:{value:1,unit:'mol'},Tk:{value:-5,unit:'K'}},'Pr'),/greater than zero/);
expectErr('missing value reported',()=>PE.solve(ideal,{V:{value:10,unit:'L'},n:{value:'',unit:'mol'},Tk:{value:300,unit:'K'}},'Pr'),/Enter a value/);
expectErr('bad character rejected',()=>PE.parse('x = 2 $ 3'),/Unexpected character/);
expectErr('unknown function rejected',()=>PE.parse('y = foo(2)'),/Unknown function/);
expectErr('unbalanced bracket rejected',()=>PE.parse('y = (2 + 3'),/Expected/);
expectErr('dimension error detected',()=>PE.checkDims({eq:'a = b + c2',vars:{a:{q:'length'},b:{q:'length'},c2:{q:'time'}}}),/Adding/);
t('calculator expression',()=>{ if(!close(PE.calc('sqrt(3*R*300/0.028)').value,516.8,1e-3)) throw new Error('rms'); });
t('calculator equation',()=>{ const r=PE.calc('x^2 - 5*x + 6 = 0'); const all=[r.si,...r.alternatives].sort((a,b)=>a-b); if(!(close(all[0],2)&&close(all[1],3))) throw new Error(all); });
// benchmark table for the report
const B=[['Ideal gas pressure','Ideal gas law',{V:[10,'L'],n:[1,'mol'],Tk:[300,'K']},'Pr','kPa',249.43387854],
 ['Newton’s second law','Newton’s second law',{m:[10,'kg'],a:[2,'m/s²']},'Fnet','N',20],
 ['Projectile range','Projectile range (level ground)',{v:[30,'m/s'],theta:[45,'°']},'Rg','m',900/9.80665],
 ['Ohm’s law','Ohm’s law',{I:[2,'A'],Re:[6,'Ω']},'Vv','V',12],
 ['Charging capacitor','Charging capacitor voltage',{V0:[12,'V'],t:[0.1,'s'],Re:[1000,'Ω'],Cap:[100,'µF']},'Vc','V',12*(1-Math.exp(-1))],
 ['Simple pendulum period','Simple pendulum period',{L:[1,'m']},'Tp','s',2*Math.PI*Math.sqrt(1/9.80665)],
 ['Snell’s law (refraction angle)','Snell’s law',{n1:[1,'—'],th1:[30,'°'],n2:[1.5,'—']},'th2','°',Math.asin(0.5/1.5)*180/Math.PI],
 ['Thin lens image distance','Thin lens equation',{fl:[10,'cm'],dob:[30,'cm']},'dim','cm',15],
 ['Photon energy (500 nm)','Photon energy from wavelength',{lam:[500,'nm']},'Ep','eV',6.62607015e-34*299792458/5e-7/1.602176634e-19],
 ['Half-life','Half-life',{lamd:[Math.LN2/30,'1/s']},'thalf','s',30],
 ['Van der Waals CO₂','Van der Waals equation',{aw:[0.364,'Pa·m⁶/mol²'],n:[1,'mol'],V:[1,'L'],bw:[4.267e-5,'m³/mol'],Tk:[300,'K']},'Pr','kPa',(8.314462618*300/(0.001-4.267e-5)-0.364/1e-6)/1000],
 ['Time dilation (0.8c)','Time dilation',{t0:[10,'s'],v:[0.8*299792458,'m/s']},'tm','s',10/0.6]];
const bench=[];
B.forEach(([label,name,known,target,unit,expect])=>{ t('benchmark '+label,()=>{ const f=LIST.find(x=>x.name===name); const k={}; Object.entries(known).forEach(([s,[v,u]])=>k[s]={value:v,unit:u}); k[target]={value:'',unit};
  const r=PE.solve(f,k,target); const err=Math.abs(r.value-expect)/Math.abs(expect); bench.push([label,expect,r.value,unit,err,r.method]); if(err>1e-9) throw new Error('err '+err); }); });
const nvars=LIST.reduce((a,f)=>a+Object.keys(f.vars).length,0);
console.log(JSON.stringify({formulas:LIST.length,variables:nvars,pass,fail,fails,bench},null,1));
require('fs').writeFileSync(__dirname+'/results.json',JSON.stringify({formulas:LIST.length,variables:nvars,pass,fail,bench,subjects:[...new Set(LIST.map(f=>f.subj))].map(s=>[s,LIST.filter(f=>f.subj===s).length])},null,1));
