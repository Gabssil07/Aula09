// script.js
(() => {
  const display = document.getElementById('display');
  const buttons = document.querySelectorAll('.btn[data-value]');
  const equals = document.getElementById('equals');
  const clearBtn = document.getElementById('clear');
  const backBtn = document.getElementById('back');
  const degToggle = document.getElementById('degToggle');
  const historyEl = document.getElementById('history');

  let expr = '';

  function updateDisplay() {
    display.value = expr || '0';
  }

  // helper functions available during evaluation
  function fact(n){
    n = Number(n);
    if(!Number.isFinite(n) || n < 0) return NaN;
    if(n === 0 || n === 1) return 1;
    if(n % 1 !== 0) return gamma(n + 1); // use gamma for non-integers
    let r = 1;
    for(let i=2;i<=n;i++) r *= i;
    return r;
  }
  // Lanczos approximation for Gamma (for non-integer factorial)
  function gamma(z){
    const p = [
      676.5203681218851, -1259.1392167224028,
      771.32342877765313, -176.61502916214059,
      12.507343278686905, -0.13857109526572012,
      9.9843695780195716e-6, 1.5056327351493116e-7
    ];
    if(z < 0.5) return Math.PI / (Math.sin(Math.PI * z) * gamma(1 - z));
    z -= 1;
    let x = 0.99999999999980993;
    for(let i=0;i<p.length;i++) x += p[i] / (z + i + 1);
    const t = z + p.length - 0.5;
    return Math.sqrt(2 * Math.PI) * Math.pow(t, z + 0.5) * Math.exp(-t) * x;
  }

  function degToRad(x){ return x * Math.PI / 180; }
  function radToDeg(x){ return x * 180 / Math.PI; }

  // trig wrappers that respect mode
  function sin_wrap(x){ return degToggle.checked ? Math.sin(degToRad(x)) : Math.sin(x); }
  function cos_wrap(x){ return degToggle.checked ? Math.cos(degToRad(x)) : Math.cos(x); }
  function tan_wrap(x){ return degToggle.checked ? Math.tan(degToRad(x)) : Math.tan(x); }
  function asin_wrap(x){ const v = Math.asin(x); return degToggle.checked ? radToDeg(v) : v; }
  function acos_wrap(x){ const v = Math.acos(x); return degToggle.checked ? radToDeg(v) : v; }
  function atan_wrap(x){ const v = Math.atan(x); return degToggle.checked ? radToDeg(v) : v; }

  // attach button clicks
  buttons.forEach(btn => {
    btn.addEventListener('click', () => {
      const v = btn.dataset.value;
      // special: percent -> convert to /100
      if(v === '%'){
        expr += '/100';
      } else if(v === '!'){
        // append factorial symbol and evaluate replacement later
        expr += '!';
      } else {
        expr += v;
      }
      updateDisplay();
    });
  });

  clearBtn.addEventListener('click', () => { expr = ''; updateDisplay(); historyEl.textContent = ''; });
  backBtn.addEventListener('click', () => { expr = expr.slice(0,-1); updateDisplay(); });

  equals.addEventListener('click', evaluate);

  // keyboard support
  window.addEventListener('keydown', e => {
    if(e.key === 'Enter') { e.preventDefault(); evaluate(); return; }
    if(e.key === 'Backspace'){ expr = expr.slice(0,-1); updateDisplay(); return; }
    const allowed = '0123456789+-*/().^%';
    if(allowed.includes(e.key)) { expr += e.key; updateDisplay(); return; }
    // map keyboard letters for functions
    if(e.key === 'p') { expr += 'pi'; updateDisplay(); }
  });

  function sanitizeExpression(s){
    // normalize symbols
    s = s.replace(/×/g, '*').replace(/÷/g, '/').replace(/−/g, '-').replace(/π/g, 'pi');
    // convert caret ^ to exponentiation operator **
    s = s.replace(/\^/g, '**');
    // replace constants
    s = s.replace(/\bpi\b/g, `(${Math.PI})`);
    s = s.replace(/\be\b/g, `(${Math.E})`);
    // replace percentage pattern like "number%" handled earlier as /100
    // replace factorial like "5!" -> fact(5)
    s = s.replace(/(\d+(\.\d+)?|\([^()]*\))!/g, 'fact($1)');

    // map functions to available wrappers or Math equivalents
    // trig and inverse trig to wrappers
    s = s.replace(/\bsin\(/g, 'sin_wrap(');
    s = s.replace(/\bcos\(/g, 'cos_wrap(');
    s = s.replace(/\btan\(/g, 'tan_wrap(');
    s = s.replace(/\basin\(/g, 'asin_wrap(');
    s = s.replace(/\bacos\(/g, 'acos_wrap(');
    s = s.replace(/\batan\(/g, 'atan_wrap(');

    // log base10
    s = s.replace(/\blog10\(/g, 'Math.log10(');
    // natural log (ln)
    s = s.replace(/\blog\(/g, 'Math.log(');

    // sqrt -> Math.sqrt
    s = s.replace(/\bsqrt\(/g, 'Math.sqrt(');
    // abs
    s = s.replace(/\babs\(/g, 'Math.abs(');

    // allow Math functions to exist without namespace (we use Math.)
    // final sanitation: allow only safe chars (digits, operators, letters, ., parentheses, comma)
    // but we must allow letters for function names we've replaced already.
    return s;
  }

  function evaluate(){
    if(!expr) return;
    let toEval = expr;
    try {
      toEval = sanitizeExpression(toEval);

      // create a Function with the helper functions in scope
      const fn = new Function(
        'fact','sin_wrap','cos_wrap','tan_wrap','asin_wrap','acos_wrap','atan_wrap','Math',
        `"use strict"; return (${toEval});`
      );
      const result = fn(fact, sin_wrap, cos_wrap, tan_wrap, asin_wrap, acos_wrap, atan_wrap, Math);

      historyEl.textContent = expr + ' =';
      expr = (Number.isFinite(result) ? (String(result)) : String(result));
      updateDisplay();
    } catch (err){
      display.value = 'Erro';
      console.error('Eval error:', err);
      expr = '';
    }
  }

  // initial
  updateDisplay();
})();
