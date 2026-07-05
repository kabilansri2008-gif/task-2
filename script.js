const display = document.getElementById('display');
const themeToggle = document.getElementById('themeToggle');
const scientificToggle = document.getElementById('scientificToggle');
const scientificPanel = document.getElementById('scientificPanel');
const navLinks = document.querySelectorAll('.nav-link');
const sections = document.querySelectorAll('section[id]');

let expression = '';
let lastResult = null;
let lastActionWasEquals = false;
let memory = 0;
let degreeMode = false;

function updateDisplay(value) {
  display.textContent = value;
}

function setTheme(theme) {
  document.body.setAttribute('data-theme', theme);
  localStorage.setItem('calculator-theme', theme);
  themeToggle.innerHTML = theme === 'dark' ? '☀️ Light' : '🌙 Dark';
}

function clearDisplay() {
  expression = '';
  lastResult = null;
  lastActionWasEquals = false;
  updateDisplay('0');
}

function getCurrentNumber() {
  return expression.split(/[+\-×÷%&|^<>]/).pop() || '';
}

function getCurrentValue() {
  if (!expression) {
    return 0;
  }

  try {
    return evaluateExpression(expression);
  } catch (error) {
    return Number(getCurrentNumber()) || 0;
  }
}

function handleNumber(value) {
  if (lastActionWasEquals && /\d|\./.test(value)) {
    expression = '';
    lastActionWasEquals = false;
  }

  if (expression === '' || expression === '0') {
    expression = value === '.' ? '0.' : value;
  } else if (value === '.' && /[+\-×÷]/.test(expression.slice(-1))) {
    expression += '0.';
  } else if (value === '.' && getCurrentNumber().includes('.')) {
    return;
  } else {
    expression += value;
  }

  updateDisplay(expression);
}

function handleOperator(operator) {
  if (expression === '' && lastResult !== null) {
    expression = String(lastResult);
  }

  if (expression === '') {
    return;
  }

  if (lastActionWasEquals) {
    lastActionWasEquals = false;
  }

  if (/[+\-×÷^&|<>]/.test(expression.slice(-1))) {
    expression = expression.slice(0, -1) + operator;
  } else {
    expression += operator;
  }

  updateDisplay(expression);
}

function handlePercent() {
  const value = getCurrentValue() / 100;
  expression = String(value);
  updateDisplay(expression);
}

function handleDelete() {
  if (!expression) {
    return;
  }

  expression = expression.slice(0, -1);
  updateDisplay(expression || '0');
}

function factorial(n) {
  if (!Number.isInteger(n) || n < 0) {
    throw new Error('Invalid factorial');
  }

  if (n === 0 || n === 1) {
    return 1;
  }

  let result = 1;
  for (let i = 2; i <= n; i += 1) {
    result *= i;
  }
  return result;
}

function pow10(value) {
  return Math.pow(10, value);
}

function randomInt(max) {
  return Math.floor(Math.random() * (max || 100));
}

function evaluateExpression(input) {
  let sanitized = input
    .replace(/×/g, '*')
    .replace(/÷/g, '/')
    .replace(/π/g, 'Math.PI')
    .replace(/e/g, 'Math.E')
    .replace(/mod/g, '%')
    .replace(/\^/g, '**')
    .replace(/\s+/g, '');

  sanitized = sanitized.replace(/\b(AND|OR|XOR|NOT)\b/g, (token) => {
    return token === 'AND' ? '&' : token === 'OR' ? '|' : token === 'XOR' ? '^' : '~';
  });

  const result = Function('Math', 'factorial', 'pow10', 'randomInt', `"use strict"; return (${sanitized})`)(
    Math,
    factorial,
    pow10,
    randomInt
  );

  if (!Number.isFinite(result)) {
    throw new Error('Invalid expression');
  }

  return result;
}

function applyUnaryOperation(operation) {
  const value = getCurrentValue();
  const result = operation(value);
  expression = String(result);
  lastResult = result;
  lastActionWasEquals = true;
  updateDisplay(expression);
}

function appendToken(token) {
  if (lastActionWasEquals && /[0-9.]/.test(token)) {
    expression = '';
    lastActionWasEquals = false;
  }

  expression += token;
  updateDisplay(expression);
}

function handleScientific(value) {
  switch (value) {
    case 'x²':
      applyUnaryOperation((current) => current * current);
      break;
    case 'x³':
      applyUnaryOperation((current) => current * current * current);
      break;
    case '√x':
      applyUnaryOperation((current) => Math.sqrt(current));
      break;
    case '∛x':
      applyUnaryOperation((current) => Math.cbrt(current));
      break;
    case '1/x':
      applyUnaryOperation((current) => 1 / current);
      break;
    case '±':
      applyUnaryOperation((current) => -current);
      break;
    case '|x|':
      applyUnaryOperation((current) => Math.abs(current));
      break;
    case 'π':
      appendToken('π');
      break;
    case 'e':
      appendToken('e');
      break;
    case 'sin':
      applyUnaryOperation((current) => (degreeMode ? Math.sin((current * Math.PI) / 180) : Math.sin(current)));
      break;
    case 'cos':
      applyUnaryOperation((current) => (degreeMode ? Math.cos((current * Math.PI) / 180) : Math.cos(current)));
      break;
    case 'tan':
      applyUnaryOperation((current) => (degreeMode ? Math.tan((current * Math.PI) / 180) : Math.tan(current)));
      break;
    case 'ln':
      applyUnaryOperation((current) => Math.log(current));
      break;
    case 'log₁₀':
      applyUnaryOperation((current) => Math.log10(current));
      break;
    case 'log₂':
      applyUnaryOperation((current) => Math.log2(current));
      break;
    case 'eˣ':
      applyUnaryOperation((current) => Math.exp(current));
      break;
    case '10ˣ':
      applyUnaryOperation((current) => Math.pow(10, current));
      break;
    case 'n!':
      applyUnaryOperation((current) => factorial(Math.trunc(current)));
      break;
    case 'ceil':
      applyUnaryOperation((current) => Math.ceil(current));
      break;
    case 'floor':
      applyUnaryOperation((current) => Math.floor(current));
      break;
    case 'round':
      applyUnaryOperation((current) => Math.round(current));
      break;
    case 'rand':
      expression = String(Math.random());
      lastResult = Number(expression);
      lastActionWasEquals = true;
      updateDisplay(expression);
      break;
    case 'randInt':
      expression = String(randomInt(100));
      lastResult = Number(expression);
      lastActionWasEquals = true;
      updateDisplay(expression);
      break;
    case 'mod':
      appendToken('%');
      break;
    case 'xʸ':
      handleOperator('^');
      break;
    case '(':
    case ')':
      appendToken(value);
      break;
    case 'AND':
      appendToken('&');
      break;
    case 'OR':
      appendToken('|');
      break;
    case 'XOR':
      appendToken('^');
      break;
    case 'NOT':
      applyUnaryOperation((current) => ~current);
      break;
    case '<<':
      appendToken('<<');
      break;
    case '>>':
      appendToken('>>');
      break;
    case 'MC':
      memory = 0;
      updateDisplay('0');
      break;
    case 'MR':
      expression = String(memory);
      updateDisplay(expression);
      break;
    case 'MS':
      memory = getCurrentValue();
      updateDisplay(String(memory));
      break;
    case 'M+':
      memory += getCurrentValue();
      updateDisplay(String(memory));
      break;
    case 'M-':
      memory -= getCurrentValue();
      updateDisplay(String(memory));
      break;
    case 'Deg':
      degreeMode = true;
      scientificToggle.textContent = 'Deg Mode';
      break;
    case 'Rad':
      degreeMode = false;
      scientificToggle.textContent = 'Scientific ⌄';
      break;
    default:
      break;
  }
}

function handleEquals() {
  if (!expression) {
    return;
  }

  try {
    const result = evaluateExpression(expression);
    expression = String(result);
    lastResult = result;
    lastActionWasEquals = true;
    updateDisplay(expression);
  } catch (error) {
    expression = '';
    lastResult = null;
    lastActionWasEquals = false;
    updateDisplay('Error');
  }
}

function handleButtonInput(value, action) {
  if (action === 'clear') {
    clearDisplay();
    return;
  }

  if (action === 'delete') {
    handleDelete();
    return;
  }

  if (action === 'percent') {
    handlePercent();
    return;
  }

  if (action === 'equals') {
    handleEquals();
    return;
  }

  if (action === 'scientific') {
    handleScientific(value);
    return;
  }

  if (/\d|\./.test(value)) {
    handleNumber(value);
    return;
  }

  if (/[+\-×÷]/.test(value)) {
    handleOperator(value);
  }
}

function attachButtonHandlers() {
  document.querySelectorAll('.btn').forEach((button) => {
    button.addEventListener('click', () => {
      const value = button.dataset.value || '';
      const action = button.dataset.action || '';
      handleButtonInput(value, action);
    });
  });
}

function attachKeyboardSupport() {
  document.addEventListener('keydown', (event) => {
    const key = event.key;

    if (/\d/.test(key)) {
      event.preventDefault();
      handleButtonInput(key, '');
      return;
    }

    if (key === '.') {
      event.preventDefault();
      handleButtonInput('.', '');
      return;
    }

    if (key === '+') {
      event.preventDefault();
      handleButtonInput('+', '');
      return;
    }

    if (key === '-') {
      event.preventDefault();
      handleButtonInput('-', '');
      return;
    }

    if (key === '*') {
      event.preventDefault();
      handleButtonInput('×', '');
      return;
    }

    if (key === '/') {
      event.preventDefault();
      handleButtonInput('÷', '');
      return;
    }

    if (key === 'Enter' || key === '=') {
      event.preventDefault();
      handleButtonInput('', 'equals');
      return;
    }

    if (key === 'Backspace') {
      event.preventDefault();
      handleButtonInput('', 'delete');
      return;
    }

    if (key === 'Escape') {
      event.preventDefault();
      handleButtonInput('', 'clear');
    }
  });
}

function attachThemeToggle() {
  const savedTheme = localStorage.getItem('calculator-theme');
  const preferredTheme = window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  const initialTheme = savedTheme || preferredTheme;
  setTheme(initialTheme);

  themeToggle.addEventListener('click', () => {
    const nextTheme = document.body.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    setTheme(nextTheme);
  });
}

function attachScientificToggle() {
  scientificPanel.classList.add('hidden');
  scientificToggle.addEventListener('click', () => {
    scientificPanel.classList.toggle('hidden');
    scientificToggle.textContent = scientificPanel.classList.contains('hidden') ? 'Scientific ⌄' : 'Scientific ↑';
  });
}

function attachActiveNav() {
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) {
          return;
        }

        navLinks.forEach((link) => {
          const isActive = link.getAttribute('href') === `#${entry.target.id}`;
          link.classList.toggle('active', isActive);
        });
      });
    },
    { threshold: 0.6 }
  );

  sections.forEach((section) => observer.observe(section));
}

attachButtonHandlers();
attachKeyboardSupport();
attachThemeToggle();
attachScientificToggle();
attachActiveNav();
