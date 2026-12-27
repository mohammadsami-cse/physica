# Physica: Physics Formula Solver and Learning Lab

A browser-based physics calculator and learning tool. Pick a formula, enter the values you know with any units, leave one value blank, and Physica gives the answer with step-by-step working, a dimension check and a graph.

**Live site:** https://mohammadsami-cse.github.io/physica/

![Tests](https://img.shields.io/badge/tests-747%20passed-brightgreen) ![Formulas](https://img.shields.io/badge/formulas-113-blue) ![Dependencies](https://img.shields.io/badge/dependencies-none-lightgrey) ![License](https://img.shields.io/badge/license-MIT-orange)

![Physica formula solver](docs/solver.png)

## Why this project

Physics students often know a formula but get stuck rearranging it, converting units or checking whether an answer makes sense. Physica handles those steps and shows the working, so a student can check their own solution and see how each value affects the result.

## Features

**Formula solver**
- 113 formulas in six subjects, with 376 variables
- Solve for **any** variable in a formula, not only the usual one
- Enter values in any supported unit (km/h, °C, atm, eV, µF and more); everything is converted to SI
- Step-by-step working: unit conversion, rearranged equation, substitution and result
- Dimension check that confirms both sides of every formula have the same units
- Graph of how the answer changes when one input changes

**Learning tools**
- Six interactive simulations: projectile motion, simple pendulum, ideal gas in a piston, charging capacitor, radioactive decay and a travelling wave
- Practice mode with new random problems and a progress tracker
- Equation calculator that evaluates expressions or solves any equation with one unknown
- Unit converter (20 quantities), table of 17 physical constants (CODATA 2018) and solution history

**Design**
- Runs fully in the browser: no server, no account, no data leaves the device
- Plain HTML, CSS and JavaScript with no libraries and no build step
- Works on phones and desktops, with light and dark themes

## Formula coverage

| Subject | Formulas | Examples |
|---|---:|---|
| Mechanics | 30 | Equations of motion, projectile range, Newton’s laws, work and energy, torque, escape velocity, buoyancy |
| Thermodynamics | 24 | Ideal gas law, Van der Waals equation, first law, calorimetry, Carnot efficiency, Stefan–Boltzmann law |
| Electricity & Magnetism | 23 | Ohm’s law, Coulomb’s law, capacitors, RC charging, magnetic force, Faraday’s law, transformers |
| Waves & Sound | 13 | Wave speed, pendulum and spring periods, string harmonics, Doppler effect, decibels |
| Optics | 10 | Snell’s law, critical angle, thin lens, mirrors, double slit, diffraction grating, Malus’s law |
| Modern Physics | 13 | Photon energy, photoelectric effect, de Broglie wavelength, Compton shift, time dilation, half-life |

## How the solver works

1. **Parse.** A small tokenizer and recursive-descent parser turn the formula text (for example `vf = vi + a*t`) into an expression tree.
2. **Check dimensions.** Every variable has a quantity type, stored as powers of mass, length, time, temperature, current and amount. The engine checks that both sides of the formula match.
3. **Convert to SI.** Each input is converted with `SI = value × factor + offset`, so offset scales such as °C and °F work correctly.
4. **Solve.** If the unknown appears only once, the engine rearranges the equation symbolically and shows the rearranged form. Otherwise it finds the answer numerically: it scans a wide logarithmic range of values to bracket each root, then narrows it down with bisection. When an equation has more than one valid root, all of them are shown.
5. **Convert back** to the unit the user selected and display the working.

![Physica simulations](docs/simulations.png)

## Testing

The project includes an automated test suite with **747 checks, all passing**:

- Every formula is solved with its default values and checked against the expected answer.
- **Round-trip test:** each formula is solved for **every one of its variables** in turn, and the result must match the original value. This tests all 376 variables.
- Dimension check for all 113 formulas.
- Unit conversions (°C, °F, atm, L, eV, kWh, km/h, ft, °, lb, µF, h).
- Error handling: negative absolute temperature, missing values, invalid characters, unknown functions and unbalanced brackets.
- Twelve benchmark problems compared with hand-calculated answers, all with a relative error below 10⁻⁹. For example:

| Benchmark | Expected | Physica |
|---|---:|---:|
| Ideal gas pressure (1 mol, 10 L, 300 K) | 249.434 kPa | 249.434 kPa |
| Projectile range (30 m/s at 45°) | 91.775 m | 91.775 m |
| Charging capacitor after one time constant (12 V) | 7.585 V | 7.585 V |
| Snell’s law, refraction angle (30°, n = 1 → 1.5) | 19.471° | 19.471° |
| Photon energy at 500 nm | 2.480 eV | 2.480 eV |
| Time dilation at 0.8c (10 s) | 16.667 s | 16.667 s |

Run the tests with Node.js:

```bash
node tests/run.js
```

## Run it locally

- **Easiest:** download the repository and double-click `index.html`.
- **Or** start a local server in the project folder and open http://localhost:8000:

```bash
python -m http.server 8000
```

## Project structure

```
├── index.html      Page layout and styles
├── app.js          Interface, graphs, simulations, practice mode and tools
├── engine.js       Parser, solver, units, dimension analysis and constants
├── formulas.js     Formula catalogue (113 formulas)
├── tests/
│   └── run.js      Automated test suite
└── docs/           Screenshots
```

## Limitations

- Formulas use standard textbook models, for example projectile motion without air resistance.
- The solver works with single equations; it does not solve systems of equations or calculus problems.
- Results are only as accurate as the values entered and the model behind each formula.

## About

Built as the course project for **PHY 101 (Physics)**, submitted to Monju Akter Mou, Lecturer, Department of CSE, Daffodil International University.

**Author:** Mohammad Samiul Alam, BSc student in Computer Science and Engineering, Daffodil International University
GitHub: [mohammadsami-cse](https://github.com/mohammadsami-cse)

## License

This project is released under the [MIT License](LICENSE).
