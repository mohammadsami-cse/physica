/* Physica formula catalogue.
   F(subject, topic, name, equation, variables, find, note)
   variables: "symbol|Name|quantity|default" separated by ";" */
(function (root) {
'use strict';
const LIST = [];
function F(subj, topic, name, eq, vars, find, note) {
  const v = {};
  vars.split(';').map(x => x.trim()).filter(Boolean).forEach(x => {
    const [s, n, q, d] = x.split('|');
    v[s] = { name: n, q, def: d === undefined ? '' : +d };
  });
  LIST.push({ id: LIST.length + 1, subj, topic, name, eq, vars: v, find, note });
}
const M='Mechanics', T='Thermodynamics', E='Electricity & Magnetism', W='Waves & Sound', O='Optics', P='Modern Physics';

// ---------------- Mechanics ----------------
F(M,'Kinematics','Velocity under constant acceleration','vf = vi + a*t','vf|Final velocity|velocity|25;vi|Initial velocity|velocity|5;a|Acceleration|accel|2;t|Time|time|10','vf','Valid only when acceleration is constant.');
F(M,'Kinematics','Displacement under constant acceleration','dx = vi*t + a*t^2/2','dx|Displacement|disp|150;vi|Initial velocity|velocity|5;a|Acceleration|accel|2;t|Time|time|10','dx','Area under a straight-line velocity–time graph.');
F(M,'Kinematics','Velocity–displacement relation','vf^2 = vi^2 + 2*a*dx','vf|Final velocity|velocity|25;vi|Initial velocity|velocity|5;a|Acceleration|accel|2;dx|Displacement|disp|150','vf','Removes time from the kinematic equations.');
F(M,'Kinematics','Average velocity','vavg = dx/t','vavg|Average velocity|velocity|15;dx|Displacement|disp|150;t|Time|time|10','vavg','Displacement divided by elapsed time.');
F(M,'Projectile motion','Projectile range (level ground)','Rg = v^2*sin(2*theta)/g0','Rg|Range|length|87.28;v|Launch speed|velocity|30;theta|Launch angle|angle|36','Rg','No air resistance; launch and landing at the same height.');
F(M,'Projectile motion','Maximum height of a projectile','H = v^2*sin(theta)^2/(2*g0)','H|Maximum height|length|15.9;v|Launch speed|velocity|30;theta|Launch angle|angle|36','H','Vertical motion only; no air resistance.');
F(M,'Projectile motion','Time of flight','tf = 2*v*sin(theta)/g0','tf|Time of flight|time|3.6;v|Launch speed|velocity|30;theta|Launch angle|angle|36','tf','Same launch and landing height.');
F(M,'Dynamics','Newton’s second law','Fnet = m*a','Fnet|Net force|force|20;m|Mass|mass|10;a|Acceleration|accel|2','Fnet','Net force equals mass times acceleration.');
F(M,'Dynamics','Weight near Earth','Fw = m*g0','Fw|Weight|force|98.07;m|Mass|mass|10','Fw','Uses standard gravity g₀ = 9.80665 m/s².');
F(M,'Dynamics','Kinetic friction','fk = mu*Fn','fk|Friction force|force|29.4;mu|Friction coefficient|coef|0.3;Fn|Normal force|force|98','fk','Coefficient depends on the two surfaces in contact.');
F(M,'Dynamics','Centripetal force','Fc = m*v^2/r','Fc|Centripetal force|force|50;m|Mass|mass|2;v|Speed|velocity|5;r|Radius|length|1','Fc','Force toward the centre needed for circular motion.');
F(M,'Dynamics','Newton’s law of gravitation','Fg = G*m1*m2/r^2','Fg|Gravitational force|force|1.98e20;m1|Mass 1|mass|5.972e24;m2|Mass 2|mass|7.348e22;r|Distance|length|3.844e8','Fg','Inverse-square law between two point masses.');
F(M,'Momentum & energy','Linear momentum','p = m*v','p|Momentum|momentum|30;m|Mass|mass|3;v|Velocity|velocity|10','p','Momentum is a vector; magnitude shown here.');
F(M,'Momentum & energy','Impulse–momentum theorem','J = Favg*t','J|Impulse|momentum|30;Favg|Average force|force|300;t|Contact time|time|0.1','J','Impulse equals change in momentum.');
F(M,'Momentum & energy','Kinetic energy','KE = m*v^2/2','KE|Kinetic energy|energy|150;m|Mass|mass|3;v|Speed|velocity|10','KE','Energy of motion.');
F(M,'Momentum & energy','Gravitational potential energy','PE = m*g0*hgt','PE|Potential energy|energy|294.2;m|Mass|mass|3;hgt|Height|disp|10','PE','Change near Earth’s surface; h measured from a chosen reference.');
F(M,'Momentum & energy','Work done by a constant force','Wd = F*d*cos(theta)','Wd|Work|energy|86.6;F|Force|force|10;d|Distance|length|10;theta|Angle between F and d|angle|30','Wd','Only the force component along the motion does work.');
F(M,'Momentum & energy','Average power','Pw = Wd/t','Pw|Power|power|50;Wd|Work|energy|500;t|Time|time|10','Pw','Rate of doing work.');
F(M,'Momentum & energy','Hooke’s law (magnitude)','Fs = ks*x','Fs|Spring force|force|10;ks|Spring constant|spring|200;x|Extension|length|0.05','Fs','Linear spring within its elastic limit.');
F(M,'Momentum & energy','Elastic potential energy','Us = ks*x^2/2','Us|Spring energy|energy|0.25;ks|Spring constant|spring|200;x|Extension|length|0.05','Us','Energy stored in a stretched or compressed spring.');
F(M,'Rotation','Tangential speed','v = omega*r','v|Tangential speed|velocity|6;omega|Angular velocity|angvel|3;r|Radius|length|2','v','Relates rotation to linear speed at radius r.');
F(M,'Rotation','Torque','tau = F*r*sin(theta)','tau|Torque|torque|10;F|Force|force|20;r|Lever arm|length|1;theta|Angle|angle|30','tau','Maximum when the force is perpendicular to the lever arm.');
F(M,'Rotation','Angular momentum','Lz = Ir*omega','Lz|Angular momentum|angmom|12;Ir|Moment of inertia|inertia|4;omega|Angular velocity|angvel|3','Lz','Rotational analogue of p = mv.');
F(M,'Rotation','Rotational kinetic energy','KEr = Ir*omega^2/2','KEr|Rotational KE|energy|18;Ir|Moment of inertia|inertia|4;omega|Angular velocity|angvel|3','KEr','Rotational analogue of mv²/2.');
F(M,'Gravitation & orbits','Escape velocity','ve = sqrt(2*G*Mp/r)','ve|Escape velocity|velocity|11186;Mp|Planet mass|mass|5.972e24;r|Radius|length|6.371e6','ve','Minimum launch speed to escape without further thrust.');
F(M,'Gravitation & orbits','Circular orbital speed','vo = sqrt(G*Mp/r)','vo|Orbital speed|velocity|7670;Mp|Planet mass|mass|5.972e24;r|Orbit radius|length|6.771e6','vo','Gravity provides the centripetal force.');
F(M,'Fluids','Pressure','Pr = F/A','Pr|Pressure|pressure|5000;F|Force|force|500;A|Area|area|0.1','Pr','Force per unit area.');
F(M,'Fluids','Hydrostatic pressure','Pr = rho*g0*hgt','Pr|Gauge pressure|pressure|98066.5;rho|Fluid density|density|1000;hgt|Depth|length|10','Pr','Gauge pressure below a liquid surface.');
F(M,'Fluids','Buoyant force (Archimedes)','Fb = rho*V*g0','Fb|Buoyant force|force|19.6;rho|Fluid density|density|1000;V|Displaced volume|volume|0.002','Fb','Equals the weight of displaced fluid.');
F(M,'Fluids','Density','rho = m/V','rho|Density|density|7800;m|Mass|mass|7.8;V|Volume|volume|0.001','rho','Mass per unit volume.');

// ---------------- Thermodynamics ----------------
F(T,'Gas laws','Ideal gas law','Pr*V = n*R*Tk','Pr|Pressure|pressure|249434;V|Volume|volume|0.01;n|Amount|amount|1;Tk|Temperature|temp|300','Pr','Ideal gas: point particles, no forces between them.');
F(T,'Gas laws','Combined gas law','P1*V1/T1 = P2*V2/T2','P1|Pressure 1|pressure|101325;V1|Volume 1|volume|0.002;T1|Temperature 1|temp|300;P2|Pressure 2|pressure|202650;V2|Volume 2|volume|0.0012;T2|Temperature 2|temp|360','P2','Fixed amount of ideal gas.');
F(T,'Gas laws','Boyle’s law','P1*V1 = P2*V2','P1|Pressure 1|pressure|100000;V1|Volume 1|volume|0.004;P2|Pressure 2|pressure|200000;V2|Volume 2|volume|0.002','V2','Constant temperature and amount.');
F(T,'Gas laws','Charles’s law','V1/T1 = V2/T2','V1|Volume 1|volume|0.003;T1|Temperature 1|temp|300;V2|Volume 2|volume|0.004;T2|Temperature 2|temp|400','V2','Constant pressure and amount.');
F(T,'Gas laws','Gay-Lussac’s law','P1/T1 = P2/T2','P1|Pressure 1|pressure|100000;T1|Temperature 1|temp|300;P2|Pressure 2|pressure|120000;T2|Temperature 2|temp|360','P2','Constant volume and amount.');
F(T,'Gas laws','Van der Waals equation','(Pr + aw*n^2/V^2)*(V - n*bw) = n*R*Tk','Pr|Pressure|pressure|2.2415e6;aw|Attraction constant a|vdwa|0.3640;n|Amount|amount|1;V|Volume|volume|0.001;bw|Excluded volume b|vdwb|4.267e-5;Tk|Temperature|temp|300','Pr','Real-gas correction; default a and b are for CO₂.');
F(T,'Gas laws','Ideal gas density','rho = Pr*Mm/(R*Tk)','rho|Density|density|1.177;Pr|Pressure|pressure|101325;Mm|Molar mass|molarmass|0.02897;Tk|Temperature|temp|300','rho','Dry air has M ≈ 0.02897 kg/mol.');
F(T,'Kinetic theory','RMS speed of gas molecules','vrms = sqrt(3*R*Tk/Mm)','vrms|RMS speed|velocity|516.8;Tk|Temperature|temp|300;Mm|Molar mass|molarmass|0.028','vrms','Typical molecular speed in an ideal gas.');
F(T,'Kinetic theory','Mean kinetic energy per molecule','Ek = 3*k_B*Tk/2','Ek|Mean kinetic energy|energy|6.21e-21;Tk|Temperature|temp|300','Ek','Translational energy of one molecule.');
F(T,'First law','First law of thermodynamics','dU = Qh - Wd','dU|Change in internal energy|energy|300;Qh|Heat added|energy|500;Wd|Work done by system|energy|200','dU','Energy conservation for a closed system.');
F(T,'First law','Isothermal work (ideal gas)','Wd = n*R*Tk*ln(V2/V1)','Wd|Work by gas|energy|1728.8;n|Amount|amount|1;Tk|Temperature|temp|300;V1|Initial volume|volume|0.01;V2|Final volume|volume|0.02','Wd','Reversible process at constant temperature.');
F(T,'First law','Isobaric work','Wd = Pr*(V2 - V1)','Wd|Work by gas|energy|1013.25;Pr|Pressure|pressure|101325;V1|Initial volume|volume|0.01;V2|Final volume|volume|0.02','Wd','Constant pressure.');
F(T,'First law','Adiabatic process (P–V)','P2/P1 = (V1/V2)^gam','P1|Pressure 1|pressure|100000;V1|Volume 1|volume|0.002;gam|Heat capacity ratio γ|coef|1.4;P2|Pressure 2|pressure|263902;V2|Volume 2|volume|0.001','P2','No heat exchange; reversible ideal gas.');
F(T,'Heat & calorimetry','Sensible heat','Qh = m*cp*dT','Qh|Heat|energy|41860;m|Mass|mass|1;cp|Specific heat|specheat|4186;dT|Temperature change|dtemp|10','Qh','Heat that changes temperature without a phase change.');
F(T,'Heat & calorimetry','Latent heat','Qh = m*Lh','Qh|Heat|energy|334000;m|Mass|mass|1;Lh|Specific latent heat|latent|334000','Qh','Heat for a phase change at constant temperature.');
F(T,'Heat & calorimetry','Calorimetry (mixing two bodies)','m1*c1*(T1 - Tf) = m2*c2*(Tf - T2)','Tf|Final temperature|temp|322.86;m1|Mass 1|mass|0.5;c1|Specific heat 1|specheat|4186;T1|Temperature 1|temp|353.15;m2|Mass 2|mass|1;c2|Specific heat 2|specheat|4186;T2|Temperature 2|temp|307.71','Tf','No heat lost to the surroundings.');
F(T,'Heat & calorimetry','Linear thermal expansion','dL = alpha*L0*dT','dL|Change in length|disp|0.0012;alpha|Expansion coefficient|expansion|1.2e-5;L0|Original length|length|2;dT|Temperature change|dtemp|50','dL','Small temperature changes.');
F(T,'Second law','Carnot efficiency','eta = 1 - Tc/Th','eta|Efficiency|ratio|0.5;Tc|Cold reservoir|temp|300;Th|Hot reservoir|temp|600','eta','Upper limit for any heat engine between two temperatures.');
F(T,'Second law','Carnot COP of a refrigerator','COP = Tc/(Th - Tc)','COP|Coefficient of performance|coef|5;Tc|Cold space|temp|250;Th|Surroundings|temp|300','COP','Ideal refrigerator limit.');
F(T,'Second law','Entropy change at constant temperature','dS = Qh/Tk','dS|Entropy change|entropy|1000;Qh|Heat|energy|300000;Tk|Temperature|temp|300','dS','Reversible heat transfer at fixed T.');
F(T,'Heat transfer','Conduction (Fourier’s law)','Qd = kc*A*dT/L','Qd|Heat flow rate|power|400;kc|Thermal conductivity|conductivity|0.8;A|Area|area|10;dT|Temperature difference|dtemp|10;L|Thickness|length|0.2','Qd','Steady one-dimensional conduction through a wall.');
F(T,'Heat transfer','Convection (Newton’s cooling law)','Qd = hc*A*dT','Qd|Heat flow rate|power|500;hc|Heat transfer coefficient|htc|25;A|Area|area|2;dT|Temperature difference|dtemp|10','Qd','Surface-to-fluid heat transfer.');
F(T,'Heat transfer','Radiation (Stefan–Boltzmann)','Qd = em*sigma*A*(Ts^4 - Tsur^4)','Qd|Net radiated power|power|1225.1;em|Emissivity|emiss|0.9;A|Area|area|2;Ts|Surface temperature|temp|373.15;Tsur|Surroundings|temp|293.15','Qd','Grey-body net radiation exchange.');
F(T,'Heat transfer','Wien’s displacement law','lmax*Tk = b_W','lmax|Peak wavelength|wavelength|5.016e-7;Tk|Temperature|temp|5778','lmax','Peak of black-body emission.');

// ---------------- Electricity & Magnetism ----------------
F(E,'Circuits','Ohm’s law','Vv = I*Re','Vv|Voltage|voltage|12;I|Current|current|2;Re|Resistance|resistance|6','Vv','For ohmic conductors at constant temperature.');
F(E,'Circuits','Electrical power','Pw = Vv*I','Pw|Power|power|24;Vv|Voltage|voltage|12;I|Current|current|2','Pw','Rate of electrical energy transfer.');
F(E,'Circuits','Joule heating','Pw = I^2*Re','Pw|Power|power|24;I|Current|current|2;Re|Resistance|resistance|6','Pw','Power lost as heat in a resistor.');
F(E,'Circuits','Electrical energy','Ee = Pw*t','Ee|Energy|energy|3.6e6;Pw|Power|power|1000;t|Time|time|3600','Ee','1 kWh = 3.6 MJ.');
F(E,'Circuits','Series resistance (three resistors)','Req = R1 + R2 + R3','Req|Equivalent resistance|resistance|60;R1|Resistor 1|resistance|10;R2|Resistor 2|resistance|20;R3|Resistor 3|resistance|30','Req','Same current flows through each resistor.');
F(E,'Circuits','Parallel resistance (two resistors)','1/Req = 1/R1 + 1/R2','Req|Equivalent resistance|resistance|4;R1|Resistor 1|resistance|6;R2|Resistor 2|resistance|12','Req','Same voltage across each resistor.');
F(E,'Circuits','Charge and current','q = I*t','q|Charge|charge|120;I|Current|current|2;t|Time|time|60','q','Current is the rate of charge flow.');
F(E,'Circuits','Resistance of a wire','Re = rhoe*L/A','Re|Resistance|resistance|0.0336;rhoe|Resistivity|resistivity|1.68e-8;L|Length|length|10;A|Cross-section area|area|5e-6','Re','Uniform conductor; default resistivity is copper.');
F(E,'Electrostatics','Coulomb’s law','Fe = k_e*q1*q2/r^2','Fe|Force|force|0.0899;q1|Charge 1|charge|1e-6;q2|Charge 2|charge|1e-6;r|Separation|length|0.3162','Fe','Point charges; positive result means repulsion.');
F(E,'Electrostatics','Electric field of a point charge','Ef = k_e*q/r^2','Ef|Electric field|efield|8988;q|Charge|charge|1e-6;r|Distance|length|1','Ef','Field points away from a positive charge.');
F(E,'Electrostatics','Electric potential of a point charge','Vv = k_e*q/r','Vv|Potential|voltage|8988;q|Charge|charge|1e-6;r|Distance|length|1','Vv','Zero potential taken at infinity.');
F(E,'Capacitors','Capacitance and charge','q = Cap*Vv','q|Charge|charge|0.0012;Cap|Capacitance|capacitance|1e-4;Vv|Voltage|voltage|12','q','Charge stored for a given voltage.');
F(E,'Capacitors','Energy in a capacitor','Uc = Cap*Vv^2/2','Uc|Stored energy|energy|0.0072;Cap|Capacitance|capacitance|1e-4;Vv|Voltage|voltage|12','Uc','Energy stored in the electric field.');
F(E,'Capacitors','Parallel-plate capacitance','Cap = eps0*A/d','Cap|Capacitance|capacitance|8.854e-11;A|Plate area|area|0.01;d|Plate separation|length|0.001','Cap','Vacuum between the plates.');
F(E,'Capacitors','RC time constant','tau_c = Re*Cap','tau_c|Time constant|time|0.1;Re|Resistance|resistance|1000;Cap|Capacitance|capacitance|1e-4','tau_c','Time to reach 63% of the final charge.');
F(E,'Capacitors','Charging capacitor voltage','Vc = V0*(1 - exp(-t/(Re*Cap)))','Vc|Capacitor voltage|voltage|7.585;V0|Supply voltage|voltage|12;t|Time|time|0.1;Re|Resistance|resistance|1000;Cap|Capacitance|capacitance|1e-4','Vc','Series RC circuit starting uncharged.');
F(E,'Magnetism','Magnetic force on a moving charge','Fm = q*v*B*sin(theta)','Fm|Magnetic force|force|8e-14;q|Charge|charge|1.602e-19;v|Speed|velocity|1e6;B|Magnetic field|bfield|0.5;theta|Angle|angle|90','Fm','Force is perpendicular to both v and B.');
F(E,'Magnetism','Force on a current-carrying wire','Fm = B*I*L*sin(theta)','Fm|Force|force|1;B|Magnetic field|bfield|0.5;I|Current|current|2;L|Length|length|1;theta|Angle|angle|90','Fm','Straight wire in a uniform field.');
F(E,'Magnetism','Field of a long straight wire','B = mu0*I/(2*pi*r)','B|Magnetic field|bfield|2e-5;I|Current|current|10;r|Distance|length|0.1','B','Infinitely long straight conductor.');
F(E,'Magnetism','Magnetic flux','Phi = B*A*cos(theta)','Phi|Flux|flux|0.05;B|Magnetic field|bfield|0.5;A|Area|area|0.1;theta|Angle from normal|angle|0','Phi','Flat surface in a uniform field.');
F(E,'Magnetism','Faraday’s law (average emf)','emf = Nt*dPhi/t','emf|Induced emf|voltage|5;Nt|Number of turns|count|100;dPhi|Change in flux|flux|0.01;t|Time|time|0.2','emf','Magnitude only; Lenz’s law gives the direction.');
F(E,'Magnetism','Ideal transformer','Vs/Vp = Ns/Np','Vs|Secondary voltage|voltage|12;Vp|Primary voltage|voltage|220;Ns|Secondary turns|count|60;Np|Primary turns|count|1100','Vs','No losses; voltage ratio equals turns ratio.');
F(E,'Magnetism','Energy in an inductor','UL = Lind*I^2/2','UL|Stored energy|energy|0.2;Lind|Inductance|inductance|0.1;I|Current|current|2','UL','Energy stored in the magnetic field.');

// ---------------- Waves & Sound ----------------
F(W,'Wave basics','Wave speed','v = f*lam','v|Wave speed|velocity|340;f|Frequency|frequency|500;lam|Wavelength|wavelength|0.68','v','Holds for every periodic wave.');
F(W,'Wave basics','Period and frequency','Tp = 1/f','Tp|Period|time|0.002;f|Frequency|frequency|500','Tp','Time for one full cycle.');
F(W,'Wave basics','Angular frequency','omega = 2*pi*f','omega|Angular frequency|angvel|3141.6;f|Frequency|frequency|500','omega','Radians per second.');
F(W,'Wave basics','Angular wave number','kw = 2*pi/lam','kw|Wave number|wavenum|9.24;lam|Wavelength|wavelength|0.68','kw','Radians per metre.');
F(W,'Oscillations','Mass–spring period','Tp = 2*pi*sqrt(m/ks)','Tp|Period|time|0.628;m|Mass|mass|1;ks|Spring constant|spring|100','Tp','Simple harmonic motion, ideal spring.');
F(W,'Oscillations','Simple pendulum period','Tp = 2*pi*sqrt(L/g0)','Tp|Period|time|2.006;L|Length|length|1','Tp','Small angles (below about 15°).');
F(W,'Oscillations','Maximum speed in SHM','vmax = Amp*omega','vmax|Maximum speed|velocity|0.5;Amp|Amplitude|length|0.05;omega|Angular frequency|angvel|10','vmax','Speed at the equilibrium position.');
F(W,'Strings & sound','Wave speed on a string','v = sqrt(Ft/mu)','v|Wave speed|velocity|100;Ft|Tension|force|100;mu|Linear density|lindensity|0.01','v','Flexible string under tension.');
F(W,'Strings & sound','Harmonics of a string','f = nh*v/(2*L)','f|Frequency|frequency|250;nh|Harmonic number|count|1;v|Wave speed|velocity|100;L|String length|length|0.2','f','Both ends fixed.');
F(W,'Strings & sound','Doppler effect','fo = f*(v + vob)/(v - vs)','fo|Observed frequency|frequency|557.4;f|Source frequency|frequency|500;v|Speed of sound|velocity|343;vob|Observer speed (toward)|velocity|10;vs|Source speed (toward)|velocity|25','fo','Speeds are positive when moving toward each other.');
F(W,'Strings & sound','Sound intensity','Is = Pw/(4*pi*r^2)','Is|Intensity|intensity|0.00796;Pw|Source power|power|1;r|Distance|length|3.162','Is','Point source radiating equally in all directions.');
F(W,'Strings & sound','Sound level in decibels','beta = 10*log(Is/I0)','beta|Sound level|decibel|60;Is|Intensity|intensity|1e-6;I0|Reference intensity|intensity|1e-12','beta','I₀ = 10⁻¹² W/m² is the threshold of hearing.');
F(W,'Strings & sound','Beat frequency','fb = f1 - f2','fb|Beat frequency|frequency|4;f1|Higher frequency|frequency|444;f2|Lower frequency|frequency|440','fb','Two close frequencies played together.');

// ---------------- Optics ----------------
F(O,'Refraction','Refractive index','nr = c/v','nr|Refractive index|coef|1.5;v|Speed of light in medium|velocity|1.9986e8','nr','Ratio of vacuum to medium light speed.');
F(O,'Refraction','Snell’s law','n1*sin(th1) = n2*sin(th2)','n1|Index 1|coef|1;th1|Angle of incidence|angle|30;n2|Index 2|coef|1.5;th2|Angle of refraction|angle|19.47','th2','Angles measured from the normal.');
F(O,'Refraction','Critical angle','sin(thc) = n2/n1','thc|Critical angle|angle|41.81;n1|Denser index|coef|1.5;n2|Rarer index|coef|1','thc','Total internal reflection beyond this angle.');
F(O,'Lenses & mirrors','Thin lens equation','1/fl = 1/dob + 1/dim','fl|Focal length|lensdist|0.1;dob|Object distance|lensdist|0.3;dim|Image distance|lensdist|0.15','dim','Real-is-positive sign convention.');
F(O,'Lenses & mirrors','Magnification','Mg = -dim/dob','Mg|Magnification|none|-0.5;dim|Image distance|lensdist|0.15;dob|Object distance|lensdist|0.3','Mg','Negative magnification means an inverted image.');
F(O,'Lenses & mirrors','Lens power','Pl = 1/fl','Pl|Lens power|power_opt|10;fl|Focal length|lensdist|0.1','Pl','Measured in dioptres (1/m).');
F(O,'Lenses & mirrors','Spherical mirror focal length','fl = Rm/2','fl|Focal length|lensdist|0.1;Rm|Radius of curvature|lensdist|0.2','fl','Paraxial rays.');
F(O,'Wave optics','Double-slit fringe position','yf = mo*lam*L/d','yf|Fringe position|disp|0.00633;mo|Order|count|1;lam|Wavelength|wavelength|6.33e-7;L|Screen distance|length|1;d|Slit separation|length|1e-4','yf','Small angles; bright fringes.');
F(O,'Wave optics','Diffraction grating','d*sin(theta) = mo*lam','d|Line spacing|length|1.667e-6;theta|Angle|angle|22.3;mo|Order|count|1;lam|Wavelength|wavelength|6.33e-7','theta','Principal maxima.');
F(O,'Wave optics','Malus’s law','Iout = Iin*cos(theta)^2','Iout|Transmitted intensity|intensity|75;Iin|Incident intensity|intensity|100;theta|Polariser angle|angle|30','Iout','Polarised light through a polariser.');

// ---------------- Modern Physics ----------------
F(P,'Quantum','Photon energy from frequency','Ep = h*f','Ep|Photon energy|energy|3.976e-19;f|Frequency|frequency|6e14','Ep','Planck relation.');
F(P,'Quantum','Photon energy from wavelength','Ep = h*c/lam','Ep|Photon energy|energy|3.973e-19;lam|Wavelength|wavelength|5e-7','Ep','Use eV as the unit for atomic-scale energies.');
F(P,'Quantum','Photon momentum','pp = h/lam','pp|Momentum|momentum|1.325e-27;lam|Wavelength|wavelength|5e-7','pp','Light carries momentum.');
F(P,'Quantum','Photoelectric equation','KEm = h*f - phi','KEm|Max kinetic energy|energy|2.4e-19;f|Frequency|frequency|1e15;phi|Work function|energy|4.226e-19','KEm','Electrons are emitted only if hf > φ.');
F(P,'Quantum','de Broglie wavelength','lam = h/(m*v)','lam|Wavelength|wavelength|7.27e-10;m|Mass|mass|9.109e-31;v|Speed|velocity|1e6','lam','Wave nature of matter.');
F(P,'Quantum','Compton shift','dlam = h/(m_e*c)*(1 - cos(theta))','dlam|Wavelength shift|wavelength|2.426e-12;theta|Scattering angle|angle|90','dlam','Photon scattering off a free electron.');
F(P,'Relativity','Mass–energy equivalence','Er = m*c^2','Er|Rest energy|energy|8.988e13;m|Mass|mass|0.001','Er','Rest energy of a mass.');
F(P,'Relativity','Lorentz factor','gm = 1/sqrt(1 - v^2/c^2)','gm|Lorentz factor|coef|1.6667;v|Speed|velocity|2.3983e8','gm','Grows without limit as v approaches c.');
F(P,'Relativity','Time dilation','tm = t0/sqrt(1 - v^2/c^2)','tm|Dilated time|time|16.67;t0|Proper time|time|10;v|Speed|velocity|2.3983e8','tm','Moving clocks run slow.');
F(P,'Relativity','Length contraction','Lm = L0*sqrt(1 - v^2/c^2)','Lm|Contracted length|length|60;L0|Proper length|length|100;v|Speed|velocity|2.3983e8','Lm','Only along the direction of motion.');
F(P,'Nuclear','Radioactive decay','Nn = N0*exp(-lamd*t)','Nn|Remaining nuclei|count|250;N0|Initial nuclei|count|1000;lamd|Decay constant|rate|0.0231;t|Time|time|60','Nn','Exponential decay law.');
F(P,'Nuclear','Half-life','thalf = ln(2)/lamd','thalf|Half-life|time|30;lamd|Decay constant|rate|0.023105','thalf','Time for half the nuclei to decay.');
F(P,'Nuclear','Activity','Act = lamd*Nn','Act|Activity|activity|2.31e8;lamd|Decay constant|rate|0.0231;Nn|Number of nuclei|count|1e10','Act','Decays per second (becquerel).');

const SUBJECTS=[M,T,E,W,O,P];
const api={LIST,SUBJECTS};
if(typeof module!=='undefined') module.exports=api; else root.FORMULAS=api;
})(typeof window!=='undefined'?window:globalThis);
