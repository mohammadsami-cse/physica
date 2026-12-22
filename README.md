# Physica – Physics Formula Solver and Learning Lab

A browser-based physics calculator for PHY 101. Pick a formula, enter the known values with units, leave one value blank, and get the answer with step-by-step working, a dimension check and a graph.

## Features
- 113 formulas in six subjects: Mechanics, Thermodynamics, Electricity & Magnetism, Waves & Sound, Optics, Modern Physics
- Solve for any variable (symbolic rearrangement, or numerical root finding when needed)
- Unit conversion to SI, including °C and °F
- Dimensional consistency check for every formula
- Graph of how the answer changes with one input
- Six simulations: projectile, pendulum, ideal gas piston, RC charging, radioactive decay, travelling wave
- Practice quiz, equation calculator, unit converter, constants table, history
- Runs entirely in the browser; no server or account needed

## Live site
https://mohammadsami-cse.github.io/physica/

## How to run
- Easiest: double-click `index.html` to open it in a browser.
- Or run a local server in this folder: `python -m http.server 8000`, then open http://localhost:8000

## Tests
Requires Node.js: `node tests/run.js` (747 checks).

## Project structure
| File | Purpose |
|---|---|
| index.html | Page layout and styles |
| app.js | Interface, graphs, simulations, practice, tools |
| engine.js | Parser, solver, units, dimensions, constants |
| formulas.js | Formula catalogue |
| tests/run.js | Automated tests |

Author: Mohammad Samiul Alam (ID 0242310005101026), Department of CSE, Daffodil International University.
