/* Physica engine: expression parser, dimension checker, unit conversion and solver.
   Runs in the browser and in Node (for tests). No external libraries. */
(function (root) {
'use strict';

// ---------- Dimensions: [M, L, T, K(temperature), A(current), N(amount)] ----------
const D = (M=0,L=0,T=0,K=0,A=0,N=0) => [M,L,T,K,A,N];
const ZERO = D();
const dimEq = (a,b) => a.every((v,i)=>Math.abs(v-b[i])<1e-9);
const dimAdd = (a,b) => a.map((v,i)=>v+b[i]);
const dimSub = (a,b) => a.map((v,i)=>v-b[i]);
const dimMul = (a,k) => a.map(v=>v*k);
const dimStr = (d) => {
  const n=['kg','m','s','K','A','mol']; const p=[];
  d.forEach((v,i)=>{ if(Math.abs(v)>1e-9) p.push(n[i]+(Math.abs(v-1)<1e-9?'':'^'+(+v.toFixed(3)))); });
  return p.length?p.join('·'):'dimensionless';
};

// ---------- Quantities and units: SI = value*factor + offset ----------
const Q = {
  none:{dims:ZERO,units:[['—',1]]},
  ratio:{dims:ZERO,units:[['—',1],['%',0.01]],pos:true},
  count:{dims:ZERO,units:[['—',1]],pos:true},
  angle:{dims:ZERO,units:[['°',Math.PI/180],['rad',1]]},
  length:{dims:D(0,1),units:[['m',1],['cm',0.01],['mm',1e-3],['km',1e3],['in',0.0254],['ft',0.3048]],pos:true},
  disp:{dims:D(0,1),units:[['m',1],['cm',0.01],['mm',1e-3],['km',1e3]]},
  wavelength:{dims:D(0,1),units:[['m',1],['nm',1e-9],['µm',1e-6],['mm',1e-3],['cm',0.01]],pos:true},
  area:{dims:D(0,2),units:[['m²',1],['cm²',1e-4],['mm²',1e-6]],pos:true},
  volume:{dims:D(0,3),units:[['m³',1],['L',1e-3],['mL',1e-6],['cm³',1e-6]],pos:true},
  mass:{dims:D(1),units:[['kg',1],['g',1e-3],['mg',1e-6],['t',1e3],['lb',0.45359237]],pos:true},
  time:{dims:D(0,0,1),units:[['s',1],['ms',1e-3],['min',60],['h',3600],['day',86400],['yr',3.15576e7]],pos:true},
  temp:{dims:D(0,0,0,1),units:[['K',1],['°C',1,273.15],['°F',5/9,459.67*5/9]],pos:true},
  dtemp:{dims:D(0,0,0,1),units:[['K',1],['°C',1],['°F',5/9]]},
  amount:{dims:D(0,0,0,0,0,1),units:[['mol',1],['mmol',1e-3],['kmol',1e3]],pos:true},
  pressure:{dims:D(1,-1,-2),units:[['Pa',1],['kPa',1e3],['MPa',1e6],['bar',1e5],['atm',101325],['mmHg',133.322387],['psi',6894.757]],pos:true},
  energy:{dims:D(1,2,-2),units:[['J',1],['kJ',1e3],['MJ',1e6],['cal',4.184],['kcal',4184],['eV',1.602176634e-19],['kWh',3.6e6]]},
  power:{dims:D(1,2,-3),units:[['W',1],['kW',1e3],['MW',1e6],['hp',745.7]]},
  force:{dims:D(1,1,-2),units:[['N',1],['kN',1e3],['lbf',4.4482216]]},
  velocity:{dims:D(0,1,-1),units:[['m/s',1],['km/h',1/3.6],['mph',0.44704]]},
  accel:{dims:D(0,1,-2),units:[['m/s²',1],['g',9.80665]]},
  momentum:{dims:D(1,1,-1),units:[['kg·m/s',1]]},
  frequency:{dims:D(0,0,-1),units:[['Hz',1],['kHz',1e3],['MHz',1e6],['GHz',1e9]],pos:true},
  angvel:{dims:D(0,0,-1),units:[['rad/s',1],['rpm',2*Math.PI/60]]},
  rate:{dims:D(0,0,-1),units:[['1/s',1]],pos:true},
  wavenum:{dims:D(0,-1),units:[['rad/m',1]],pos:true},
  torque:{dims:D(1,2,-2),units:[['N·m',1]]},
  inertia:{dims:D(1,2),units:[['kg·m²',1]],pos:true},
  angmom:{dims:D(1,2,-1),units:[['kg·m²/s',1]]},
  density:{dims:D(1,-3),units:[['kg/m³',1],['g/cm³',1000]],pos:true},
  lindensity:{dims:D(1,-1),units:[['kg/m',1],['g/m',1e-3]],pos:true},
  spring:{dims:D(1,0,-2),units:[['N/m',1],['kN/m',1e3]],pos:true},
  heatcap:{dims:D(1,2,-2,-1),units:[['J/K',1],['kJ/K',1e3]],pos:true},
  specheat:{dims:D(0,2,-2,-1),units:[['J/(kg·K)',1],['kJ/(kg·K)',1e3]],pos:true},
  molarheat:{dims:D(1,2,-2,-1,0,-1),units:[['J/(mol·K)',1]],pos:true},
  latent:{dims:D(0,2,-2),units:[['J/kg',1],['kJ/kg',1e3]],pos:true},
  molarmass:{dims:D(1,0,0,0,0,-1),units:[['kg/mol',1],['g/mol',1e-3]],pos:true},
  expansion:{dims:D(0,0,0,-1),units:[['1/K',1]],pos:true},
  conductivity:{dims:D(1,1,-3,-1),units:[['W/(m·K)',1]],pos:true},
  htc:{dims:D(1,0,-3,-1),units:[['W/(m²·K)',1]],pos:true},
  entropy:{dims:D(1,2,-2,-1),units:[['J/K',1]]},
  charge:{dims:D(0,0,1,0,1),units:[['C',1],['mC',1e-3],['µC',1e-6],['nC',1e-9]]},
  current:{dims:D(0,0,0,0,1),units:[['A',1],['mA',1e-3],['µA',1e-6]]},
  voltage:{dims:D(1,2,-3,0,-1),units:[['V',1],['mV',1e-3],['kV',1e3]]},
  resistance:{dims:D(1,2,-3,0,-2),units:[['Ω',1],['kΩ',1e3],['MΩ',1e6]],pos:true},
  resistivity:{dims:D(1,3,-3,0,-2),units:[['Ω·m',1]],pos:true},
  capacitance:{dims:D(-1,-2,4,0,2),units:[['F',1],['mF',1e-3],['µF',1e-6],['nF',1e-9],['pF',1e-12]],pos:true},
  inductance:{dims:D(1,2,-2,0,-2),units:[['H',1],['mH',1e-3],['µH',1e-6]],pos:true},
  efield:{dims:D(1,1,-3,0,-1),units:[['N/C',1],['kN/C',1e3]]},
  bfield:{dims:D(1,0,-2,0,-1),units:[['T',1],['mT',1e-3],['µT',1e-6],['G',1e-4]]},
  flux:{dims:D(1,2,-2,0,-1),units:[['Wb',1]]},
  activity:{dims:D(0,0,-1),units:[['Bq',1],['kBq',1e3],['Ci',3.7e10]],pos:true},
  intensity:{dims:D(1,0,-3),units:[['W/m²',1]],pos:true},
  power_opt:{dims:D(0,-1),units:[['D (1/m)',1]]},
  lensdist:{dims:D(0,1),units:[['m',1],['cm',0.01],['mm',1e-3]]},
  thermres:{dims:D(-1,-2,3,1),units:[['K/W',1]],pos:true},
  diffusivity:{dims:D(0,2,-1),units:[['m²/s',1]],pos:true},
  emiss:{dims:ZERO,units:[['—',1]],pos:true},
  coef:{dims:ZERO,units:[['—',1]],pos:true},
  decibel:{dims:ZERO,units:[['dB',1]]},
  vdwa:{dims:D(1,5,-2,0,0,-2),units:[['Pa·m⁶/mol²',1]],pos:true},
  vdwb:{dims:D(0,3,0,0,0,-1),units:[['m³/mol',1],['L/mol',1e-3]],pos:true},
};

// ---------- Physical constants (SI, CODATA 2018 exact/recommended) ----------
const CONST = {
  pi:{v:Math.PI,d:ZERO,name:'π'},
  g0:{v:9.80665,d:D(0,1,-2),name:'Standard gravity'},
  R:{v:8.314462618,d:D(1,2,-2,-1,0,-1),name:'Molar gas constant'},
  k_B:{v:1.380649e-23,d:D(1,2,-2,-1),name:'Boltzmann constant'},
  N_A:{v:6.02214076e23,d:D(0,0,0,0,0,-1),name:'Avogadro constant'},
  G:{v:6.6743e-11,d:D(-1,3,-2),name:'Gravitational constant'},
  c:{v:299792458,d:D(0,1,-1),name:'Speed of light'},
  h:{v:6.62607015e-34,d:D(1,2,-1),name:'Planck constant'},
  e:{v:1.602176634e-19,d:D(0,0,1,0,1),name:'Elementary charge'},
  eps0:{v:8.8541878128e-12,d:D(-1,-3,4,0,2),name:'Vacuum permittivity'},
  mu0:{v:1.25663706212e-6,d:D(1,1,-2,0,-2),name:'Vacuum permeability'},
  k_e:{v:8.9875517923e9,d:D(1,3,-4,0,-2),name:'Coulomb constant'},
  sigma:{v:5.670374419e-8,d:D(1,0,-3,-4),name:'Stefan–Boltzmann constant'},
  b_W:{v:2.897771955e-3,d:D(0,1,0,1),name:'Wien displacement constant'},
  m_e:{v:9.1093837015e-31,d:D(1),name:'Electron mass'},
  m_p:{v:1.67262192369e-27,d:D(1),name:'Proton mass'},
  atm:{v:101325,d:D(1,-1,-2),name:'Standard atmosphere'},
};

// ---------- Tokenizer and parser ----------
const FUNCS = {
  sin:Math.sin, cos:Math.cos, tan:Math.tan, asin:Math.asin, acos:Math.acos, atan:Math.atan,
  sqrt:Math.sqrt, ln:Math.log, log:Math.log10, exp:Math.exp, abs:Math.abs,
};
function tokenize(s){
  const t=[]; let i=0;
  while(i<s.length){
    const ch=s[i];
    if(/\s/.test(ch)){i++;continue;}
    const num=/^(\d+\.?\d*|\.\d+)([eE][+-]?\d+)?/.exec(s.slice(i));
    if(num){t.push({k:'num',v:parseFloat(num[0])});i+=num[0].length;continue;}
    const id=/^[A-Za-z_][A-Za-z0-9_]*/.exec(s.slice(i));
    if(id){t.push({k:'id',v:id[0]});i+=id[0].length;continue;}
    if('+-*/^(),='.includes(ch)){t.push({k:'op',v:ch});i++;continue;}
    throw new Error('Unexpected character "'+ch+'"');
  }
  return t;
}
function parse(src){
  const t=tokenize(src); let p=0;
  const peek=()=>t[p], take=()=>t[p++];
  const expect=v=>{const x=take(); if(!x||x.v!==v) throw new Error('Expected "'+v+'"'); };
  function expr(){ let n=term(); while(peek()&&(peek().v==='+'||peek().v==='-')){const o=take().v; n={t:o,a:n,b:term()};} return n; }
  function term(){ let n=unary(); while(peek()&&(peek().v==='*'||peek().v==='/')){const o=take().v; n={t:o,a:n,b:unary()};} return n; }
  function unary(){ if(peek()&&peek().v==='-'){take(); return {t:'neg',a:unary()};} if(peek()&&peek().v==='+'){take(); return unary();} return power(); }
  function power(){ const b=atom(); if(peek()&&peek().v==='^'){take(); return {t:'^',a:b,b:unary()};} return b; }
  function atom(){
    const x=take(); if(!x) throw new Error('Unexpected end of expression');
    if(x.k==='num') return {t:'num',v:x.v};
    if(x.k==='id'){
      if(peek()&&peek().v==='('){
        if(!FUNCS[x.v]) throw new Error('Unknown function "'+x.v+'"');
        take(); const a=expr(); expect(')'); return {t:'fn',f:x.v,a};
      }
      return {t:'var',v:x.v};
    }
    if(x.v==='('){const n=expr(); expect(')'); return n;}
    throw new Error('Unexpected "'+x.v+'"');
  }
  const lhs=expr(); let rhs=null;
  if(peek()&&peek().v==='='){take(); rhs=expr();}
  if(p<t.length) throw new Error('Unexpected "'+t[p].v+'"');
  return {lhs,rhs};
}
function evaluate(n,env){
  switch(n.t){
    case 'num': return n.v;
    case 'var': if(n.v in env) return env[n.v]; if(CONST[n.v]) return CONST[n.v].v; throw new Error('No value for "'+n.v+'"');
    case 'neg': return -evaluate(n.a,env);
    case '+': return evaluate(n.a,env)+evaluate(n.b,env);
    case '-': return evaluate(n.a,env)-evaluate(n.b,env);
    case '*': return evaluate(n.a,env)*evaluate(n.b,env);
    case '/': return evaluate(n.a,env)/evaluate(n.b,env);
    case '^': return Math.pow(evaluate(n.a,env),evaluate(n.b,env));
    case 'fn': return FUNCS[n.f](evaluate(n.a,env));
  }
}
function varsOf(n,set=new Set()){
  if(!n) return set;
  if(n.t==='var'&&!CONST[n.v]) set.add(n.v);
  ['a','b'].forEach(k=>n[k]&&varsOf(n[k],set));
  return set;
}
function count(n,v){ if(!n) return 0; if(n.t==='var') return n.v===v?1:0; return count(n.a,v)+count(n.b,v); }

// ---------- Pretty printing ----------
const PREC={'+':1,'-':1,'*':2,'/':2,'neg':3,'^':4};
function show(n,need=0){
  let s,p;
  switch(n.t){
    case 'num': p=n.v<0?3:9; s=fmt(n.v); break;
    case 'var': return n.v;
    case 'fn': return n.f+'('+show(n.a)+')';
    case 'neg': p=3; s='-'+show(n.a,3.1); break;
    case '^': p=4; s=show(n.a,4.1)+'^'+show(n.b,4); break;
    default: p=PREC[n.t]; s=show(n.a,p)+' '+(n.t==='*'?'·':n.t)+' '+show(n.b,(n.t==='-'||n.t==='/')?p+0.1:p);
  }
  return p<need?'('+s+')':s;
}
function fmt(x,sig=6){
  if(!isFinite(x)) return String(x);
  if(x===0) return '0';
  const a=Math.abs(x);
  if(a>=1e-3&&a<1e6) return String(+x.toPrecision(sig));
  const [m,e]=x.toExponential(sig-1).split('e');
  return (+m)+'×10^'+(+e);
}

// ---------- Symbolic isolation (unknown appears exactly once) ----------
function isolate(lhs,rhs,v){
  // returns AST expression equal to v, or null
  let side=count(lhs,v)===1?lhs:rhs, other=side===lhs?rhs:lhs;
  if(count(side,v)!==1||count(other,v)!==0) return null;
  const num=x=>({t:'num',v:x});
  for(let guard=0;guard<50;guard++){
    if(side.t==='var') return other;
    const inA=count(side.a,v)===1;
    switch(side.t){
      case 'neg': other={t:'neg',a:other}; side=side.a; break;
      case '+': if(inA){other={t:'-',a:other,b:side.b}; side=side.a;} else {other={t:'-',a:other,b:side.a}; side=side.b;} break;
      case '-': if(inA){other={t:'+',a:other,b:side.b}; side=side.a;} else {other={t:'-',a:side.a,b:other}; side=side.b;} break;
      case '*': if(inA){other={t:'/',a:other,b:side.b}; side=side.a;} else {other={t:'/',a:other,b:side.a}; side=side.b;} break;
      case '/': if(inA){other={t:'*',a:other,b:side.b}; side=side.a;} else {other={t:'/',a:side.a,b:other}; side=side.b;} break;
      case '^':
        if(inA){ // base contains v: x^k = y -> x = y^(1/k)
          if(side.b.t==='num'&&side.b.v===2) other={t:'fn',f:'sqrt',a:other};
          else other={t:'^',a:other,b:{t:'/',a:num(1),b:side.b}};
          side=side.a;
        } else { // exponent contains v: a^x = y -> x = ln(y)/ln(a)
          other={t:'/',a:{t:'fn',f:'ln',a:other},b:{t:'fn',f:'ln',a:side.a}}; side=side.b;
        }
        break;
      case 'fn': {
        const inv={sin:'asin',cos:'acos',tan:'atan',asin:'sin',acos:'cos',atan:'tan',ln:'exp',exp:'ln'}[side.f];
        if(side.f==='sqrt') other={t:'^',a:other,b:num(2)};
        else if(side.f==='log') other={t:'^',a:num(10),b:other};
        else if(inv) other={t:'fn',f:inv,a:other};
        else return null;
        side=side.a; break;
      }
      default: return null;
    }
  }
  return null;
}

// ---------- Dimension analysis ----------
function dims(n,vd){
  switch(n.t){
    case 'num': return ZERO;
    case 'var': if(n.v in vd) return vd[n.v]; if(CONST[n.v]) return CONST[n.v].d; throw new Error('Unknown symbol '+n.v);
    case 'neg': return dims(n.a,vd);
    case '+': case '-': { const a=dims(n.a,vd), b=dims(n.b,vd); if(!dimEq(a,b)) throw new Error('Adding '+dimStr(a)+' and '+dimStr(b)); return a; }
    case '*': return dimAdd(dims(n.a,vd),dims(n.b,vd));
    case '/': return dimSub(dims(n.a,vd),dims(n.b,vd));
    case '^': { const a=dims(n.a,vd), b=dims(n.b,vd); if(!dimEq(b,ZERO)) throw new Error('Exponent must be dimensionless');
      if(dimEq(a,ZERO)) return ZERO; const k=constValue(n.b); if(k===null) throw new Error('Exponent of a dimensional base must be a number'); return dimMul(a,k); }
    case 'fn': { const a=dims(n.a,vd); if(n.f==='sqrt') return dimMul(a,0.5); if(n.f==='abs') return a;
      if(!dimEq(a,ZERO)) throw new Error(n.f+'() needs a dimensionless argument, got '+dimStr(a)); return ZERO; }
  }
}
function constValue(n){ try{ if(varsOf(n).size) return null; return evaluate(n,{}); }catch(e){ return null; } }
function checkDims(f){
  const {lhs,rhs}=parse(f.eq); const vd={};
  for(const [k,v] of Object.entries(f.vars)) vd[k]=Q[v.q].dims;
  const a=dims(lhs,vd), b=dims(rhs,vd);
  if(!dimEq(a,b)) throw new Error('Left side is '+dimStr(a)+', right side is '+dimStr(b));
  return dimStr(a);
}

// ---------- Unit conversion ----------
function unitOf(q,label){ const u=Q[q].units.find(x=>x[0]===label); if(!u) throw new Error('Unknown unit '+label); return u; }
const toSI=(q,label,x)=>{ const u=unitOf(q,label); return x*u[1]+(u[2]||0); };
const fromSI=(q,label,x)=>{ const u=unitOf(q,label); return (x-(u[2]||0))/u[1]; };

// ---------- Numeric root finding ----------
function findRoots(fn,hint,seeds){
  const roots=[]; const ok=x=>{const y=fn(x); return isFinite(y)?y:NaN;};
  const grid=[];
  for(let e=-30;e<=30;e+=0.02){ grid.push(Math.pow(10,e)); }
  (seeds||[]).concat(hint?[hint]:[]).forEach(v=>{ const a=Math.abs(v); if(a>0&&isFinite(a)) [1,0.999999,1.000001,0.5,2,0.9,1.1].forEach(k=>grid.push(a*k)); });
  const pts=[0,...grid,...grid.map(x=>-x)].sort((a,b)=>a-b);
  let px=pts[0], py=ok(px);
  for(let i=1;i<pts.length;i++){
    const x=pts[i], y=ok(x);
    if(isFinite(py)&&isFinite(y)){
      if(y===0) roots.push(x);
      else if(py*y<0){
        let a=px,b=x,fa=py; // bisection with false-position acceleration
        for(let k=0;k<200;k++){ const m=(a+b)/2, fm=ok(m); if(!isFinite(fm)) break; if(fa*fm<=0){b=m;}else{a=m;fa=fm;} if(Math.abs(b-a)<=1e-14*Math.max(Math.abs(a),Math.abs(b))) break; }
        const r=(a+b)/2, fr=ok(r);
        // reject poles: |f| must be small relative to neighbours
        if(isFinite(fr)&&Math.abs(fr)<=Math.max(Math.abs(py),Math.abs(y))*1e-6+1e-300) roots.push(r);
      }
    }
    px=x; py=y;
  }
  const out=[]; roots.sort((a,b)=>a-b).forEach(r=>{ if(!out.some(o=>Math.abs(o-r)<=1e-9*Math.max(1,Math.abs(r)))) out.push(r); });
  return out;
}

// ---------- Solve ----------
/* f: formula record; known: {sym:{value,unit}}; target: sym; returns result object */
function solve(f,known,target){
  const {lhs,rhs}=parse(f.eq);
  if(!rhs) throw new Error('Formula has no "=" sign');
  const all=[...varsOf({t:'+',a:lhs,b:rhs})];
  const env={}, steps=[];
  for(const s of all){
    if(s===target) continue;
    const k=known[s];
    if(!k||k.value===''||k.value===null||k.value===undefined||!isFinite(+k.value)) throw new Error('Enter a value for '+s+' ('+(f.vars[s]?f.vars[s].name:s)+')');
    const q=f.vars[s]?f.vars[s].q:'none';
    const si=toSI(q,k.unit||Q[q].units[0][0],+k.value);
    if(Q[q].pos&&!(si>0)) throw new Error((f.vars[s]?f.vars[s].name:s)+' must be greater than zero'+(q==='temp'?' kelvin (absolute temperature)':''));
    env[s]=si;
    const lab=k.unit||Q[q].units[0][0];
    if(lab!==Q[q].units[0][0]) steps.push({kind:'convert',text:s+' = '+fmt(+k.value)+' '+lab+' = '+fmt(si)+' '+Q[q].units[0][0]});
  }
  const tq=f.vars[target]?f.vars[target].q:'none';
  const iso=isolate(lhs,rhs,target);
  let roots=[], method;
  if(iso){
    const v=evaluate(iso,env);
    method='symbolic';
    steps.push({kind:'rearrange',text:target+' = '+show(iso)});
    steps.push({kind:'substitute',text:target+' = '+show(subst(iso,env))});
    if(isFinite(v)) roots=[v];
  }
  // numeric (also used to find extra roots, e.g. quadratics)
  const fn=x=>{ env[target]=x; return evaluate(lhs,env)-evaluate(rhs,env); };
  const nroots=findRoots(fn, roots[0], Object.values(env));
  delete env[target];
  if(!iso){ method='numeric'; steps.push({kind:'numeric',text:'Solved '+show(lhs)+' − ('+show(rhs)+') = 0 numerically (bracketing + bisection)'}); }
  if(!iso) nroots.reverse(); // largest root first, as for the gas branch of cubic equations
  nroots.forEach(r=>{ if(!roots.some(o=>Math.abs(o-r)<=1e-7*Math.max(1,Math.abs(o)))) roots.push(r); });
  roots=roots.filter(r=>isFinite(r)&&(!Q[tq].pos||r>0)&&(tq!=='angle'||Math.abs(r)<=2*Math.PI+1e-9));
  if(!roots.length) throw new Error('No valid real solution for '+target+' with these values');
  const main=roots[0];
  const unit=(known[target]&&known[target].unit)||Q[tq].units[0][0];
  // residual check
  env[target]=main; const res=Math.abs(evaluate(lhs,env)-evaluate(rhs,env)); const scale=Math.abs(evaluate(lhs,env))+Math.abs(evaluate(rhs,env))+1e-300; delete env[target];
  return { target, si:main, siUnit:Q[tq].units[0][0], value:fromSI(tq,unit,main), unit, method, steps,
           alternatives:roots.slice(1).map(r=>fromSI(tq,unit,r)), residual:res/scale };
}
function subst(n,env){
  if(n.t==='var'&&n.v in env) return {t:'num',v:env[n.v]};
  if(n.t==='var'&&CONST[n.v]&&n.v!=='pi') return {t:'num',v:CONST[n.v].v};
  const o={...n}; if(n.a) o.a=subst(n.a,env); if(n.b) o.b=subst(n.b,env); return o;
}
/* Free-form calculator: expression or equation with one unknown, SI values assumed */
function calc(src,values){
  const {lhs,rhs}=parse(src);
  if(!rhs){ return {value:evaluate(lhs,values||{})}; }
  const vs=[...varsOf({t:'+',a:lhs,b:rhs})].filter(v=>!(values&&v in values));
  if(vs.length!==1) throw new Error(vs.length?'More than one unknown: '+vs.join(', '):'No unknown left to solve');
  const vars={}; vs.forEach(v=>vars[v]={q:'none',name:v});
  Object.keys(values||{}).forEach(k=>vars[k]={q:'none',name:k});
  const known={}; Object.entries(values||{}).forEach(([k,v])=>known[k]={value:v,unit:'—'});
  return solve({eq:src,vars},known,vs[0]);
}
function sweep(f,known,target,xvar,n=40){
  const base=+known[xvar].value; const pts=[];
  const lo=base===0?-1:base*0.2, hi=base===0?1:base*2;
  for(let i=0;i<=n;i++){
    const x=lo+(hi-lo)*i/n; const k={...known,[xvar]:{...known[xvar],value:x}};
    try{ const r=solve(f,k,target); pts.push([x,r.value]); }catch(e){}
  }
  return pts;
}

const api={Q,CONST,FUNCS,parse,evaluate,varsOf,isolate,show,fmt,dims,checkDims,dimStr,toSI,fromSI,findRoots,solve,calc,sweep};
if(typeof module!=='undefined') module.exports=api; else root.PE=api;
})(typeof window!=='undefined'?window:globalThis);
