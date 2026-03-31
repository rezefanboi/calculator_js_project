// ── State ──
let current    = '0';
let previous   = null;
let operator   = null;
let freshInput = false;

const display    = document.getElementById('result');
const expression = document.getElementById('expression');

// ── Render ──
function render(val) {
  // Shrink font for long numbers
  display.style.fontSize = String(val).length > 9 ? '1.8rem' : '3rem';
  display.textContent = val;
}

// ── Handle button clicks ──
document.querySelector('.buttons').addEventListener('click', e => {
  const btn = e.target.closest('button');
  if (!btn) return;

  const { action, value } = btn.dataset;

  // Deactivate all operator buttons first
  document.querySelectorAll('.btn-op').forEach(b => b.classList.remove('active'));

  switch (action) {

    case 'digit':
      if (current === '0' || freshInput) {
        current    = value;
        freshInput = false;
      } else {
        if (current.length >= 12) break;
        current += value;
      }
      render(current);
      break;

    case 'dot':
      if (freshInput) { current = '0.'; freshInput = false; break; }
      if (!current.includes('.')) current += '.';
      render(current);
      break;

    case 'clear':
      current = '0'; previous = null; operator = null; freshInput = false;
      expression.textContent = '';
      render('0');
      break;

    case 'sign':
      current = String(parseFloat(current) * -1);
      render(current);
      break;

    case 'percent':
      current = String(parseFloat(current) / 100);
      render(current);
      break;

    case 'op':
      if (operator && !freshInput) calculate();
      previous   = current;
      operator   = value;
      freshInput = true;
      expression.textContent = `${previous} ${operator}`;
      btn.classList.add('active');
      break;

    case 'equals':
      if (!operator) break;
      expression.textContent = `${previous} ${operator} ${current} =`;
      calculate();
      operator = null;
      break;
  }
});

function calculate() {
  const a = parseFloat(previous);
  const b = parseFloat(current);
  let res;

  switch (operator) {
    case '+': res = a + b; break;
    case '−': res = a - b; break;
    case '×': res = a * b; break;
    case '÷': res = b !== 0 ? a / b : 'Error'; break;
    default:  return;
  }

  // Trim floating point noise
  if (typeof res === 'number') {
    res = parseFloat(res.toPrecision(12));
  }

  current    = String(res);
  previous   = null;
  freshInput = true;
  render(current);
}

// ── Keyboard support ──
document.addEventListener('keydown', e => {
  const map = {
    '0':'0','1':'1','2':'2','3':'3','4':'4',
    '5':'5','6':'6','7':'7','8':'8','9':'9',
    '+':'+','-':'−','*':'×','/':'÷',
    'Enter':'=','Escape':'AC','.':'.',
    'Backspace':'backspace','%':'%'
  };

  const action = map[e.key];
  if (!action) return;
  e.preventDefault();

  if (action === 'backspace') {
    current = current.length > 1 ? current.slice(0, -1) : '0';
    render(current);
    return;
  }

  // Simulate a click by finding the matching button
  const btn = [...document.querySelectorAll('button')].find(b =>
    b.textContent.trim() === action ||
    b.dataset.value === action
  );
  if (btn) btn.click();
});
