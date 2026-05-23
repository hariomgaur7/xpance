// ==========================================
// UI EFFECTS & ANIMATIONS
// ==========================================

// Radial Gradient Hover Effect on Cards
const cards = document.querySelectorAll('.card');
cards.forEach(card => {
  card.addEventListener('mousemove', (e) => {
    const x = e.offsetX;
    const y = e.offsetY;
    const isLight = document.body.classList.contains('light-mode');
    const baseBg = isLight ? '#ffffff' : 'rgba(255,255,255,0.04)';
    card.style.background = `
    radial-gradient(circle at ${x}px ${y}px,
    rgba(123,97,255,0.25),
    ${baseBg})
    `;
  });
  card.addEventListener('mouseleave', () => {
    card.style.background = '';
  });
});

// Parallax Background on Scroll
window.addEventListener('scroll', () => {
  const scrollY = window.scrollY;
  const bg = document.querySelector('.background');
  if (bg) bg.style.transform = `translateY(${scrollY * 0.2}px)`;
});

// Balance Card Hover Effect
const balanceCard = document.querySelector('.balance-card');
if (balanceCard) {
  balanceCard.addEventListener('mouseenter', () => {
    balanceCard.style.transform = 'scale(1.03)';
    balanceCard.style.transition = '0.3s';
  });
  balanceCard.addEventListener('mouseleave', () => {
    balanceCard.style.transform = 'scale(1)';
  });
}

// Header CTA Button Click Animation
const ctaBtn = document.querySelector('.cta-btn');
if (ctaBtn && ctaBtn.type !== 'submit') { 
  ctaBtn.addEventListener('click', () => {
    const originalText = ctaBtn.innerHTML;
    ctaBtn.innerHTML = 'Loading...';
    setTimeout(() => {
      ctaBtn.innerHTML = 'Started ✓';
      setTimeout(() => ctaBtn.innerHTML = originalText, 2000);
    }, 1500);
  });
}

// Transaction Hover Effect (Event Delegation allows dynamically added elements to have the effect too)
document.addEventListener('mouseover', (e) => {
  const transaction = e.target.closest('.transaction');
  if (transaction) transaction.style.boxShadow = '0 10px 30px rgba(123,97,255,0.25)';
});

document.addEventListener('mouseout', (e) => {
  const transaction = e.target.closest('.transaction');
  if (transaction) transaction.style.boxShadow = 'none';
});

// ==========================================
// APP STATE & TRANSACTION LOGIC
// ==========================================

let currentUserEmail = null;
let transactionsData = [];
let totalBalance = 0;
let monthlySpending = 0;
let budgetRemaining = 0;
let monthlyBudget = 0;
let foodExpense = 0;
let travelExpense = 0;
let shoppingExpense = 0;

// DOM Elements
const modal = document.getElementById('transaction-modal');
const addBtn = document.getElementById('add-btn');
const closeBtn = document.getElementById('close-modal');
const form = document.getElementById('transaction-form');
const transactionList = document.getElementById('transaction-list');

const loginModal = document.getElementById('login-modal');
const closeLoginBtn = document.getElementById('close-login-modal');
const loginForm = document.getElementById('login-form');
const resetBtn = document.getElementById('reset-btn');

const registerModal = document.getElementById('register-modal');
const closeRegisterBtn = document.getElementById('close-register-modal');
const registerForm = document.getElementById('register-form');
const registerBtn = document.getElementById('register-btn');

const userGreeting = document.getElementById('user-greeting');
const dashboard = document.getElementById('dashboard');
const transactionsSection = document.getElementById('transactions-section');
let isLoggedIn = false;

const spendingEl = document.getElementById('spending-amount');
const budgetEl = document.getElementById('budget-amount');
const foodEl = document.getElementById('food-amount');
const travelEl = document.getElementById('travel-amount');

// Chart.js Setup
let spendingChart;
function updateChart() {
  const ctx = document.getElementById('spendingChart');
  if (!ctx || typeof Chart === 'undefined') return;
  
  Chart.defaults.color = '#aaa';
  const data = {
    labels: ['Food', 'Shopping', 'Travel'],
    datasets: [{
      data: [foodExpense, shoppingExpense, travelExpense],
      backgroundColor: ['#4ade80', '#facc15', '#60a5fa'],
      borderWidth: 0,
      hoverOffset: 4
    }]
  };

  if (spendingChart) {
    spendingChart.data.datasets[0].data = [foodExpense, shoppingExpense, travelExpense];
    spendingChart.update();
  } else {
    spendingChart = new Chart(ctx, { type: 'doughnut', data: data, options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { position: 'right' } } } });
  }
}

function checkBudgetStatus() {
  if (budgetEl) {
    if (budgetRemaining < 0 && monthlyBudget > 0) {
      budgetEl.style.color = '#ef4444';
      const overBudgetAlert = document.getElementById('over-budget-alert');
      if (overBudgetAlert) {
        overBudgetAlert.style.display = 'flex';
        setTimeout(() => { overBudgetAlert.style.display = 'none'; }, 6000);
      }
    } else {
      budgetEl.style.color = '';
    }
  }
}

function saveUserData() {
  if (!currentUserEmail) return;
  const data = {
    totalBalance, monthlySpending, budgetRemaining, monthlyBudget,
    foodExpense, travelExpense, shoppingExpense, transactionsData
  };
  localStorage.setItem('xpance_data_' + currentUserEmail, JSON.stringify(data));
}

function loadUserData(email) {
  const saved = JSON.parse(localStorage.getItem('xpance_data_' + email));
  if (saved) {
    totalBalance = saved.totalBalance || 0; monthlySpending = saved.monthlySpending || 0;
    budgetRemaining = saved.budgetRemaining || 0; monthlyBudget = saved.monthlyBudget || 0;
    foodExpense = saved.foodExpense || 0; travelExpense = saved.travelExpense || 0;
    shoppingExpense = saved.shoppingExpense || 0; transactionsData = saved.transactionsData || [];
  } else {
    totalBalance = 0; monthlySpending = 0; budgetRemaining = 0; monthlyBudget = 0;
    foodExpense = 0; travelExpense = 0; shoppingExpense = 0; transactionsData = [];
  }
  if (balanceEl) balanceEl.innerText = '₹' + totalBalance.toLocaleString();
  if (spendingEl) spendingEl.innerText = '₹' + monthlySpending.toLocaleString();
  if (budgetEl) budgetEl.innerText = '₹' + budgetRemaining.toLocaleString();
  if (foodEl) foodEl.innerText = '₹' + foodExpense.toLocaleString();
  if (travelEl) travelEl.innerText = '₹' + travelExpense.toLocaleString();
  if (transactionList) {
    transactionList.innerHTML = '';
    transactionsData.forEach(t => {
      const div = document.createElement('div'); div.className = 'transaction';
      div.innerHTML = `<div class="left"><div class="icon">${t.icon}</div><div><h3>${t.title}</h3><p>${t.category}</p></div></div><div class="amount ${t.colorClass}">${t.sign}₹${t.amount}</div>`;
      transactionList.appendChild(div);
    });
  }
  updateChart(); checkBudgetStatus();
}

// Navigation & Hero Buttons
const loginBtn = document.getElementById('login-btn');
if (loginBtn) {
  loginBtn.addEventListener('click', () => { 
    if (isLoggedIn) {
      isLoggedIn = false;
      currentUserEmail = null;
      localStorage.removeItem('xpance_active_session');
      transactionsData = [];
      if (userGreeting) userGreeting.style.display = 'none';
      if (dashboard) dashboard.style.display = 'none';
      if (transactionsSection) transactionsSection.style.display = 'none';
      if (addBtn) addBtn.style.display = 'none';
      if (document.getElementById('upload-btn')) document.getElementById('upload-btn').style.display = 'none';
      if (document.getElementById('chart-container')) document.getElementById('chart-container').style.display = 'none';
      if (resetBtn) resetBtn.style.display = 'none';
      if (registerBtn) registerBtn.style.display = 'block';
      if (loginBtn) loginBtn.innerText = 'Login';
      alert('Logged out successfully!');
    } else {
      if (loginModal) loginModal.style.display = 'block'; 
    }
  });
}

if (registerBtn) {
  registerBtn.addEventListener('click', () => {
    if (registerModal) registerModal.style.display = 'block';
  });
}

const getStartedBtn = document.getElementById('get-started-btn');
if (getStartedBtn) {
  getStartedBtn.addEventListener('click', () => {
    if (isLoggedIn) { if (modal) modal.style.display = 'block'; }
    else { if (loginModal) loginModal.style.display = 'block'; }
  });
}

if (loginForm) {
  loginForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const emailInput = document.getElementById('l-email').value;
    const passwordInput = document.getElementById('l-password').value;
    let users = JSON.parse(localStorage.getItem('xpance_users')) || {};
    if (!users[emailInput]) {
      alert('User not registered! Please register first.');
      return;
    }
    if (users[emailInput].password !== passwordInput) {
      alert('Incorrect password! Please try again.');
      return;
    }
    let userName = users[emailInput].name;
    currentUserEmail = emailInput;
    localStorage.setItem('xpance_active_session', currentUserEmail);
    isLoggedIn = true;
    loadUserData(currentUserEmail);
    if (loginModal) loginModal.style.display = 'none';
    loginForm.reset();
    if (loginBtn) loginBtn.innerText = 'Logout';
    if (userGreeting) { userGreeting.innerText = `Welcome, ${userName}!`; userGreeting.style.display = 'flex'; }
    if (dashboard) dashboard.style.display = 'block';
    if (transactionsSection) transactionsSection.style.display = 'block';
    if (addBtn) addBtn.style.display = 'block';
    if (document.getElementById('upload-btn')) document.getElementById('upload-btn').style.display = 'block';
    if (document.getElementById('chart-container')) document.getElementById('chart-container').style.display = 'block';
    if (resetBtn) resetBtn.style.display = 'block';
    if (registerBtn) registerBtn.style.display = 'none';
    alert(`Welcome to XPANCE, ${userName}!`);
  });
}

if (registerForm) {
  registerForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const nameInput = document.getElementById('r-name').value;
    const emailInput = document.getElementById('r-email').value;
    const passwordInput = document.getElementById('r-password').value;

    let users = JSON.parse(localStorage.getItem('xpance_users')) || {};
    if (users[emailInput]) {
      alert('User already exists! Please login.');
      return;
    }

    users[emailInput] = { name: nameInput || 'User', password: passwordInput };
    localStorage.setItem('xpance_users', JSON.stringify(users));
    currentUserEmail = emailInput;
    localStorage.setItem('xpance_active_session', currentUserEmail);
    alert('Registration successful! Please login now.');
    if (registerModal) registerModal.style.display = 'none';
    registerForm.reset();
    if (loginModal) loginModal.style.display = 'block';
  });
}

// Set Budget Logic
const setBudgetBtn = document.getElementById('set-budget-btn');
if (setBudgetBtn) {
  setBudgetBtn.addEventListener('click', () => {
    const budgetInput = prompt("Enter your total monthly budget (₹):", monthlyBudget || "0");
    if (budgetInput !== null && !isNaN(budgetInput)) {
      monthlyBudget = parseFloat(budgetInput);
      budgetRemaining = monthlyBudget - monthlySpending;
      saveUserData();
      loadUserData(currentUserEmail);
    }
  });
}

// PDF Upload Mock Simulation
const uploadBtn = document.getElementById('upload-btn');
const pdfUpload = document.getElementById('pdf-upload');
const budgetAlert = document.getElementById('budget-alert');

if (uploadBtn && pdfUpload) {
  uploadBtn.addEventListener('click', () => pdfUpload.click());
  
  pdfUpload.addEventListener('change', async (e) => {
    if (e.target.files.length > 0) {
      const file = e.target.files[0];
      const originalText = uploadBtn.innerText;
      uploadBtn.innerText = '⚙️ Reading PDF Text...';
      
      try {
        // Real file reading using PDF.js
        const arrayBuffer = await file.arrayBuffer();
        const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
        
        let fullText = '';
        for (let i = 1; i <= pdf.numPages; i++) {
          const page = await pdf.getPage(i);
          const content = await page.getTextContent();
          const strings = content.items.map(item => item.str);
          fullText += strings.join(' ') + ' ';
        }
        
        // Real Regex to extract known merchants and their transaction amounts from text
        const regex = /(swiggy|zomato|amazon|myntra|flipkart|uber|ola|irctc|mcdonald|starbucks|dominos|kfc)[^\d]{1,40}?((?:\d+,)*\d+\.\d{2}|\d+)/gi;
        const parsedData = [];
        let match;
        
        while ((match = regex.exec(fullText)) !== null) {
          const merchant = match[1].charAt(0).toUpperCase() + match[1].slice(1).toLowerCase();
          const amount = parseFloat(match[2].replace(/,/g, ''));
          
          if (amount > 0 && amount < 100000) {
            let category = 'Shopping';
            if (['Swiggy', 'Zomato', 'Mcdonald', 'Starbucks', 'Dominos', 'Kfc'].includes(merchant)) category = 'Food';
            if (['Uber', 'Ola', 'Irctc'].includes(merchant)) category = 'Travel';
            parsedData.push({ title: merchant, amount: amount, category: category });
          }
        }

        uploadBtn.innerText = originalText;
        pdfUpload.value = '';

        if (parsedData.length === 0) {
          alert("No recognizable transactions (Swiggy, Amazon, etc.) found in this PDF!");
          return;
        }
        
        let monthlyFood = 0;
        parsedData.forEach(t => {
           totalBalance -= t.amount;
           monthlySpending += t.amount;
           budgetRemaining = monthlyBudget - monthlySpending;
           if (t.category === 'Food') { foodExpense += t.amount; monthlyFood += t.amount; }
           if (t.category === 'Travel') travelExpense += t.amount;
           if (t.category === 'Shopping') shoppingExpense += t.amount;
           
           let icon = '🍔'; let colorClass = 'food';
           if(t.category === 'Shopping') { icon = '🛍️'; colorClass = 'shopping'; }
           else if(t.category === 'Travel') { icon = '🚕'; colorClass = 'travel'; }
           
           transactionsData.unshift({ title: t.title, amount: t.amount, category: t.category + ' (PDF Extracted)', icon: icon, colorClass: colorClass, sign: '-' });
        });
        
        saveUserData();
        loadUserData(currentUserEmail);
        
        if (monthlyFood > 1000 && budgetAlert) { budgetAlert.style.display = 'flex'; setTimeout(() => { budgetAlert.style.display = 'none'; }, 6000); }
        else { alert(`Successfully extracted ${parsedData.length} transactions from your PDF!`); }
        
      } catch (error) {
        console.error("PDF Parsing Error: ", error);
        alert("Failed to parse PDF. Make sure it is a readable text-based bank statement.");
        uploadBtn.innerText = originalText;
        pdfUpload.value = '';
      }
    }
  });
}

// Handle Form Submit
if (form) {
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    
    const title = document.getElementById('t-title').value;
    const amount = parseFloat(document.getElementById('t-amount').value);
    const category = document.getElementById('t-category').value;
    
    let icon = '🍔';
    let colorClass = 'food';
    let sign = '-';
    
    if (category === 'Shopping') { icon = '🛍️'; colorClass = 'shopping'; }
    else if (category === 'Travel') { icon = '🚕'; colorClass = 'travel'; }

    // Update state
    totalBalance -= amount;
    monthlySpending += amount;
    budgetRemaining = monthlyBudget - monthlySpending;
    if (category === 'Food') foodExpense += amount;
    if (category === 'Travel') travelExpense += amount;
    if (category === 'Shopping') shoppingExpense += amount;

    transactionsData.unshift({ title: title, amount: amount, category: category, icon: icon, colorClass: colorClass, sign: sign });
    saveUserData();
    loadUserData(currentUserEmail);

    form.reset();
    modal.style.display = 'none';
  });
}

// ==========================================
// THEME TOGGLE (DARK/LIGHT MODE)
// ==========================================
const themeToggleBtn = document.getElementById('theme-toggle');
if (themeToggleBtn) {
  themeToggleBtn.addEventListener('click', () => {
    document.body.classList.toggle('light-mode');
    themeToggleBtn.innerText = document.body.classList.contains('light-mode') ? '🌙' : '☀️';
  });
}

// Auto-Login Check on Page Load
window.onload = () => {
  const activeSession = localStorage.getItem('xpance_active_session');
  if (activeSession) {
    let users = JSON.parse(localStorage.getItem('xpance_users')) || {};
    if (users[activeSession]) {
      currentUserEmail = activeSession;
      isLoggedIn = true;
      loadUserData(currentUserEmail);
      if (loginBtn) loginBtn.innerText = 'Logout';
      if (userGreeting) { userGreeting.innerText = `Welcome, ${users[activeSession].name}!`; userGreeting.style.display = 'flex'; }
      if (dashboard) dashboard.style.display = 'block';
      if (transactionsSection) transactionsSection.style.display = 'block';
      if (addBtn) addBtn.style.display = 'block';
      if (document.getElementById('upload-btn')) document.getElementById('upload-btn').style.display = 'block';
      if (document.getElementById('chart-container')) document.getElementById('chart-container').style.display = 'block';
      if (resetBtn) resetBtn.style.display = 'block';
      if (registerBtn) registerBtn.style.display = 'none';
    }
  }
};