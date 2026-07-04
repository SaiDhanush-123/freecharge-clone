// Freecharge Clone - Core Application Logic & State Persistence

// 1. Initial State Data (Pixel-perfect default values matching screenshots)
const defaultState = {
  // User Profile details
  user: {
    name: "savvana akhil",
    phone: "+91 6372848981",
    upi: "akhil.sabkq@freecharge",
    initials: "SA"
  },
  // Banners & Offers
  banner: {
    title: "0% Platform Fee<br>on mobile recharge",
    subtitle: "via UPI, Debit, or Credit Card",
    btnText: "RECHARGE NOW",
    percent: "0%",
    tc: "*T&C Apply"
  },
  // Card Headers and Action Titles
  mt: {
    title: "Money Transfer",
    action1: "Scan QR",
    action2: "UPI ID/Mobile",
    action3: "Check Balance",
    action4: "To Bank/Self",
    myQrLabel: "My QR",
    upiLiteLabel: "PIN free payments",
    upiLiteAction: "ACTIVATE UPI LITE"
  },
  recharges: {
    title: "Recharges & Bill Payments",
    myBillsLabel: "MY BILLS",
    newBadge: "NEW",
    rc1: "Mobile Recharge",
    rc2: "Mobile Postpaid",
    rc3: "Pay Credit Card Bill",
    rc4: "Electricity",
    rc5: "FASTag Recharge",
    rc6: "DTH Recharge",
    rc7: "Water",
    rc8: "View More"
  },
  gp: {
    text: "<strong>Buy Google Play recharge codes</strong> in just a few taps!",
    btn: "BUY NOW"
  },
  spotlight: {
    header: "Spotlight",
    spot1Title: "RuPay Credit Card<br>+ UPI",
    spot1Desc: "Pay anytime, earn rewards and much more.",
    spot1Btn: "TRY NOW",
    spot1Tc: "*T&C Apply",
    spot2Title: "Postpaid Bill Payment<br>Made Easy",
    spot2Desc: "Enjoy fast & secure Bill Payment using your phone.",
    spot2Btn: "PAY NOW",
    spot2Tc: "*T&C Apply"
  },
  featured: {
    header: "Featured",
    title: "Tap, scan, or swipe—<br>RuPay works every-time",
    desc: "Earn bank rewards & enjoy credit flexibility",
    btn: "BUY NOW",
    tc: "*T&C Apply"
  },
  support: {
    header: "Support",
    item1Title: "My Transactions",
    item2Title: "Need Help?",
    item3Title: "How to use UPI Safely",
    footerText: "Freecharge balance account prepaid payment instrument<br>issued by AXIS BANK"
  },
  // Transactions View static strings
  tx: {
    headerTitle: "Transactions & Balances",
    walletTitle: "Wallet Balance",
    walletVal: "₹0",
    liteTitle: "UPI Lite",
    liteDesc: "Pay without PIN superfast",
    liteBtn: "ACTIVATE",
    bankTitle: "Bank Account",
    bankBtn: "CHECK BALANCE",
    historyTitle: "Payments History"
  },
  transactions: [],
  // Account settings view
  account: {
    headerTitle: "Account",
    shortcut1: "Profile",
    shortcut2: "My QR",
    shortcut3: "Manage UPI",
    kycNotice: "Complete KYC for smooth experience:",
    kycBtn: "UPDATE KYC",
    set1Title: "Shake to Open QR Scanner",
    set1Desc: "Quick UPI payments, just a shake away",
    set2Title: "My Transactions",
    set2Desc: "View all your payments with details",
    set3Title: "UPI Payment Requests",
    set3Desc: "View all your pending requests",
    set4Title: "Payment Settings",
    set4Desc: "Add bank accounts, save cards and check KYC status",
    set5Title: "Wallet",
    set5Desc: "Use for recharges and bill payments",
    set6Title: "Rate Us",
    set6Desc: "Help us improve your experience",
    set7Title: "Cashback & Rewards",
    set7Desc: "Get cashbacks and brand vouchers",
    set8Title: "Privacy & Security",
    set8Desc: "Set SMS preference, Enable app lock and more",
    set9Title: "Help & Support",
    set9Desc: "Connect with us to resolve any query",
    set10Title: "Fraud Awareness",
    set10Desc: "Prevent yourself from financial fraud",
    set11Title: "More On FreechargeBiz",
    set11Desc: "Check stores near you and get more info",
    set12Title: "User Rights",
    set12Desc: "Manage your nominee and account data",
    logoutText: "Logout",
    versionText: "Version 22.1.0"
  },
  // Image assets (Default inline SVG graphics)
  images: {
    avatar: "", // Empty defaults to text initials
    spotlight1: "", // Holds loaded Base64 image if uploaded
    spotlight2: "",
    featured: ""
  }
};

// Main State Object
let appState = {};
let isEditingMode = false;
let currentImageKeyToEdit = null;
let selectedTxIndex = null;

// Initialize App
function initApp() {
  loadStateFromStorage();
  syncStateToUI();
  setupEventListeners();
}

// 2. Load State from Persistent Storage
function loadStateFromStorage() {
  const saved = localStorage.getItem('freecharge_clone_state');
  if (saved) {
    try {
      appState = JSON.parse(saved);
      // Fill missing fields if default schema is updated
      appState = mergeDeep({}, defaultState, appState);
    } catch (e) {
      console.error("Error parsing saved state. Restoring defaults.", e);
      appState = JSON.parse(JSON.stringify(defaultState));
    }
  } else {
    appState = JSON.parse(JSON.stringify(defaultState));
  }

  // Auto-generate random transactions list if empty
  if (!appState.transactions || !Array.isArray(appState.transactions) || appState.transactions.length === 0) {
    appState.transactions = generateRandomTransactions();
    saveStateToStorage();
  } else {
    // Ensure all existing transactions have unique IDs and details
    let modified = false;
    appState.transactions.forEach(tx => {
      if (!tx.upiTxId) {
        tx.upiTxId = Math.floor(500000000000 + Math.random() * 499999999999).toString();
        modified = true;
      }
      if (!tx.fcTxId) {
        tx.fcTxId = "AXIFRC" + Array.from({length: 32}, () => Math.floor(Math.random()*16).toString(16)).join("");
        modified = true;
      }
      if (!tx.vpa) {
        tx.vpa = "XXXXXXXXXXX" + Math.floor(1000 + Math.random() * 9000) + "@BARB0RAYAGA.ifsc.npci";
        modified = true;
      }
      if (!tx.bankMask) {
        tx.bankMask = "xxxx " + Math.floor(1000 + Math.random() * 9000);
        modified = true;
      }
    });
    if (modified) {
      saveStateToStorage();
    }
  }
}

// Helper deep merge
function mergeDeep(target, ...sources) {
  if (!sources.length) return target;
  const source = sources.shift();

  if (isObject(target) && isObject(source)) {
    for (const key in source) {
      if (isObject(source[key])) {
        if (!target[key]) Object.assign(target, { [key]: {} });
        mergeDeep(target[key], source[key]);
      } else {
        target[key] = source[key];
      }
    }
  }
  return mergeDeep(target, ...sources);
}

function isObject(item) {
  return (item && typeof item === 'object' && !Array.isArray(item));
}

// 3. Save State to Storage
function saveStateToStorage() {
  localStorage.setItem('freecharge_clone_state', JSON.stringify(appState));
}

// 4. Sync State variables to corresponding HTML elements
function syncStateToUI() {
  // Map state keys to HTML IDs
  const mapping = {
    // User Profile
    "state-user-name": appState.user.name,
    "state-user-phone": appState.user.phone,
    "state-user-upi": appState.user.upi,
    "state-user-initials": appState.user.initials,
    // Header copy matching profile
    "state-upi-id": appState.user.upi,

    // Banners
    "state-banner-title": appState.banner.title,
    "state-banner-subtitle": appState.banner.subtitle,
    "state-banner-btn-text": appState.banner.btnText,
    "state-banner-percent": appState.banner.percent,
    "state-banner-tc": appState.banner.tc,

    // Money Transfer
    "state-mt-title": appState.mt.title,
    "state-mt-action1": appState.mt.action1,
    "state-mt-action2": appState.mt.action2,
    "state-mt-action3": appState.mt.action3,
    "state-mt-action4": appState.mt.action4,
    "state-my-qr-label": appState.mt.myQrLabel,
    "state-upi-lite-label": appState.mt.upiLiteLabel,
    "state-upi-lite-action": appState.mt.upiLiteAction,

    // Recharges
    "state-recharges-title": appState.recharges.title,
    "state-my-bills-label": appState.recharges.myBillsLabel,
    "state-badge-new": appState.recharges.newBadge,
    "state-rc-1": appState.recharges.rc1,
    "state-rc-2": appState.recharges.rc2,
    "state-rc-3": appState.recharges.rc3,
    "state-rc-4": appState.recharges.rc4,
    "state-rc-5": appState.recharges.rc5,
    "state-rc-6": appState.recharges.rc6,
    "state-rc-7": appState.recharges.rc7,
    "state-rc-8": appState.recharges.rc8,

    // Google Play
    "state-gp-text1": appState.gp.text,
    "state-gp-btn": appState.gp.btn,

    // Spotlight
    "state-spotlight-header": appState.spotlight.header,
    "state-spot1-title": appState.spotlight.spot1Title,
    "state-spot1-desc": appState.spotlight.spot1Desc,
    "state-spot1-btn": appState.spotlight.spot1Btn,
    "state-spot1-tc": appState.spotlight.spot1Tc,
    "state-spot2-title": appState.spotlight.spot2Title,
    "state-spot2-desc": appState.spotlight.spot2Desc,
    "state-spot2-btn": appState.spotlight.spot2Btn,
    "state-spot2-tc": appState.spotlight.spot2Tc,

    // Featured
    "state-featured-header": appState.featured.header,
    "state-feat-title": appState.featured.title,
    "state-feat-desc": appState.featured.desc,
    "state-feat-btn": appState.featured.btn,
    "state-feat-tc": appState.featured.tc,

    // Support
    "state-support-header": appState.support.header,
    "state-support-item1-title": appState.support.item1Title,
    "state-support-item2-title": appState.support.item2Title,
    "state-support-item3-title": appState.support.item3Title,
    "state-footer-text": appState.support.footerText,

    // Account Page
    "state-acc-header-title": appState.account.headerTitle,
    "state-shortcut-1": appState.account.shortcut1,
    "state-shortcut-2": appState.account.shortcut2,
    "state-shortcut-3": appState.account.shortcut3,
    "state-kyc-notice-text": appState.account.kycNotice,
    "state-kyc-btn-text": appState.account.kycBtn,

    // Settings Titles
    "state-set-1-title": appState.account.set1Title,
    "state-set-1-desc": appState.account.set1Desc,
    "state-set-2-title": appState.account.set2Title,
    "state-set-2-desc": appState.account.set2Desc,
    "state-set-3-title": appState.account.set3Title,
    "state-set-3-desc": appState.account.set3Desc,
    "state-set-4-title": appState.account.set4Title,
    "state-set-4-desc": appState.account.set4Desc,
    "state-set-5-title": appState.account.set5Title,
    "state-set-5-desc": appState.account.set5Desc,
    "state-set-6-title": appState.account.set6Title,
    "state-set-6-desc": appState.account.set6Desc,
    "state-set-7-title": appState.account.set7Title,
    "state-set-7-desc": appState.account.set7Desc,
    "state-set-8-title": appState.account.set8Title,
    "state-set-8-desc": appState.account.set8Desc,
    "state-set-9-title": appState.account.set9Title,
    "state-set-9-desc": appState.account.set9Desc,
    "state-set-10-title": appState.account.set10Title,
    "state-set-10-desc": appState.account.set10Desc,
    "state-set-11-title": appState.account.set11Title,
    "state-set-11-desc": appState.account.set11Desc,
    "state-set-12-title": appState.account.set12Title,
    "state-set-12-desc": appState.account.set12Desc,
    "state-logout-text": appState.account.logoutText,
    "state-version-text": appState.account.versionText,

    // Transactions Screen Balances & Header
    "state-tx-header-title": appState.tx.headerTitle,
    "state-tx-upi": appState.user.upi,
    "state-tx-wallet-title": appState.tx.walletTitle,
    "state-tx-wallet-val": appState.tx.walletVal,
    "state-tx-lite-title": appState.tx.liteTitle,
    "state-tx-lite-desc": appState.tx.liteDesc,
    "state-tx-lite-btn": appState.tx.liteBtn,
    "state-tx-bank-title": appState.tx.bankTitle,
    "state-tx-bank-btn": appState.tx.bankBtn,
    "state-tx-history-title": appState.tx.historyTitle,
  };

  // Run through mappings and populate texts
  for (const id in mapping) {
    const el = document.getElementById(id);
    if (el) {
      el.innerHTML = mapping[id];
    }
  }

  // Populate Custom Image changes if present
  renderAppImages();
  renderTransactions();
}

// Render dynamic image replacements
function renderAppImages() {
  // Spotlight 1
  if (appState.images.spotlight1) {
    const s1 = document.getElementById("img-spotlight1");
    if (s1) s1.outerHTML = `<img src="${appState.images.spotlight1}" id="img-spotlight1" style="max-width:90%; max-height:90%; object-fit:contain;">`;
  }
  // Spotlight 2
  if (appState.images.spotlight2) {
    const s2 = document.getElementById("img-spotlight2");
    if (s2) s2.outerHTML = `<img src="${appState.images.spotlight2}" id="img-spotlight2" style="max-width:90%; max-height:90%; object-fit:contain;">`;
  }
  // Featured Image
  if (appState.images.featured) {
    const f = document.getElementById("img-featured");
    if (f) f.outerHTML = `<img src="${appState.images.featured}" id="img-featured" style="max-width:100%; max-height:100%; object-fit:contain;">`;
  }
  // Avatar Circle
  if (appState.images.avatar) {
    const av = document.getElementById("profile-initials-btn");
    if (av) {
      av.innerHTML = `
        <div class="image-edit-overlay" data-img-key="avatar">
          <svg fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M16.862 4.487l1.687-1.688a1.875 1.875 0 112.652 2.652L6.832 19.82a4.5 4.5 0 01-1.897 1.13l-2.685.8.8-2.685a4.5 4.5 0 011.13-1.897L16.863 4.487zm0 0L19.5 7.125"/></svg>
        </div>
        <img src="${appState.images.avatar}" style="width:100%; height:100%; border-radius:50%; object-fit:cover;">
      `;
    }
  }
}

// 5. Global Editing Mode Switch logic
function setEditingMode(active) {
  isEditingMode = active;
  const container = document.getElementById("app-container");
  const editButtons = [
    document.getElementById("edit-mode-toggle-bell")
  ];
  
  // Also sync dev panel button
  const devToggleEdit = document.getElementById("dev-toggle-edit");

  if (active) {
    container.classList.add("editing-active");
    editButtons.forEach(btn => {
      if (btn) {
        btn.classList.add("editing-on");
        const txtEl = btn.querySelector(".edit-btn-text");
        if (txtEl) txtEl.innerText = "Disable Editing";
      }
    });
    if (devToggleEdit) {
      devToggleEdit.classList.add("editing-on");
      devToggleEdit.innerHTML = `<span class="pulse-dot"></span> Disable Editing Mode`;
    }
    
    // Enable contenteditable on elements
    document.querySelectorAll('[data-editable="text"]').forEach(el => {
      el.setAttribute("contenteditable", "true");
    });
  } else {
    container.classList.remove("editing-active");
    editButtons.forEach(btn => {
      if (btn) {
        btn.classList.remove("editing-on");
        const txtEl = btn.querySelector(".edit-btn-text");
        if (txtEl) txtEl.innerText = "Enable Editing";
      }
    });
    if (devToggleEdit) {
      devToggleEdit.classList.remove("editing-on");
      devToggleEdit.innerHTML = `<span class="pulse-dot"></span> Enable Editing Mode`;
    }

    // Disable contenteditable
    document.querySelectorAll('[data-editable="text"]').forEach(el => {
      el.removeAttribute("contenteditable");
      // Clean inline breaks/div formatting inserted by contenteditable
      el.innerHTML = el.innerHTML.replace(/<div>/g, '').replace(/<\/div>/g, '<br>').trim();
      
      // Save changes back to state model
      updateStateFromElement(el);
    });

    saveStateToStorage();
  }
}

// Transaction Generator (From Nov 2025 to July 4, 2026)
function generateRandomTransactions() {
  const names = [
    "Ummed", "Amrendra Kumar", "A Rajesh", "Rukhsar", "Amit Sharma", 
    "Pooja Patel", "Rohan Das", "Sneha Rao", "Suresh Kumar", "Vikram Singh", 
    "Ananya Sen", "Rahul Verma", "Karan Johar", "Deepak Gupta", "Sunita Devi", 
    "Arjun Mehta", "Nehal Shah", "Preeti Mishra", "Ganesh Hegde", "Jyoti Sharma", 
    "Karthik R", "Divya N", "Siddharth Malhotra", "Kriti Sanon", "Varun Dhawan"
  ];
  
  const paymentTypes = ["received", "sent", "recharge", "electricity"];
  
  // Date range: from November 1, 2025 to July 4, 2026
  const startDate = new Date("2025-11-01T00:00:00");
  const endDate = new Date("2026-07-04T18:00:00");
  
  const list = [];
  let currentDate = new Date(endDate.getTime()); // Start from end date and walk backwards
  
  let idCounter = 1;
  let isFirst = true;
  
  while (currentDate >= startDate) {
    if (!isFirst) {
      // Generate a transaction every 2 to 6 days to have a highly realistic list
      const daysGap = Math.floor(Math.random() * 5) + 2;
      currentDate.setDate(currentDate.getDate() - daysGap);
      if (currentDate < startDate) break;
    }
    isFirst = false;
    
    // Random hour & minute
    const hours = Math.floor(Math.random() * 24);
    const minutes = Math.floor(Math.random() * 60);
    currentDate.setHours(hours, minutes, 0, 0);
    
    const name = names[Math.floor(Math.random() * names.length)];
    const type = paymentTypes[Math.floor(Math.random() * paymentTypes.length)];
    
    let title = "";
    let amount = 0;
    let isPositive = false;
    let dest = "Bank Account";
    let isWallet = false;
    
    if (type === "received") {
      title = `Received From ${name}`;
      amount = (Math.random() * 400 + 10).toFixed(2);
      isPositive = true;
      dest = Math.random() > 0.3 ? "Bank Account" : "Wallet";
      isWallet = dest === "Wallet";
    } else if (type === "sent") {
      title = `Paid To ${name}`;
      amount = (Math.random() * 300 + 5).toFixed(2);
      isPositive = false;
      dest = Math.random() > 0.4 ? "Bank Account" : "Wallet";
      isWallet = dest === "Wallet";
    } else if (type === "recharge") {
      const providers = ["Jio Mobile", "Airtel Prepaid", "Vi Postpaid", "BSNL Mobile"];
      const prov = providers[Math.floor(Math.random() * providers.length)];
      title = `Recharge for ${prov}`;
      const packages = [19, 99, 149, 199, 239, 299, 666, 719, 2999];
      amount = packages[Math.floor(Math.random() * packages.length)].toFixed(2);
      isPositive = false;
      dest = Math.random() > 0.5 ? "Bank Account" : "Wallet";
      isWallet = dest === "Wallet";
    } else {
      const billers = ["Electricity Bill", "Water Board", "FASTag Auto", "DTH Recharge"];
      const biller = billers[Math.floor(Math.random() * billers.length)];
      title = `${biller}`;
      amount = (Math.random() * 1500 + 50).toFixed(2);
      isPositive = false;
      dest = "Bank Account";
      isWallet = false;
    }
    
    // Create Date representation strings
    const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    const month = months[currentDate.getMonth()];
    const day = currentDate.getDate();
    
    // Format Time e.g., "11:33 PM"
    let ampm = currentDate.getHours() >= 12 ? 'PM' : 'AM';
    let hr = currentDate.getHours() % 12;
    hr = hr ? hr : 12;
    let min = currentDate.getMinutes().toString().padStart(2, '0');
    const timeStr = `${hr}:${min} ${ampm}`;
    
    const dateStr = `${day} ${month}, ${timeStr}`;
    
    const fullMonths = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
    const monthYear = `${fullMonths[currentDate.getMonth()]} ${currentDate.getFullYear()}`;

    let initials = "TX";
    if (name) {
      const parts = name.trim().split(/\s+/);
      if (parts.length >= 2) {
        initials = (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
      } else if (parts.length === 1 && parts[0].length > 0) {
        initials = parts[0].substring(0, 2).toUpperCase();
      }
    }

    const randomUpiTxId = Math.floor(500000000000 + Math.random() * 499999999999).toString();
    const randomFcTxId = "AXIFRC" + Array.from({length: 32}, () => Math.floor(Math.random()*16).toString(16)).join("");
    const randomVpa = "XXXXXXXXXXX" + Math.floor(1000 + Math.random() * 9000) + "@BARB0RAYAGA.ifsc.npci";
    const randomBankMask = "xxxx " + Math.floor(1000 + Math.random() * 9000);
    
    list.push({
      id: `tx-${idCounter++}`,
      title: title,
      name: name,
      initials: initials,
      amount: `${isPositive ? '+' : '-'} ₹${amount}`,
      dateStr: dateStr,
      monthYear: monthYear,
      isPositive: isPositive,
      dest: dest,
      isWallet: isWallet,
      timestamp: currentDate.getTime(),
      upiTxId: randomUpiTxId,
      fcTxId: randomFcTxId,
      vpa: randomVpa,
      bankMask: randomBankMask
    });
  }
  
  return list;
}

// Render dynamic transaction rows grouped by month
function renderTransactions() {
  const container = document.getElementById("payments-history-list");
  if (!container) return;

  container.innerHTML = "";

  if (!appState.transactions || appState.transactions.length === 0) {
    container.innerHTML = `<div style="text-align:center; padding:24px; color:var(--text-muted); font-size:13px;">No transactions yet.</div>`;
    return;
  }

  const groups = {};
  appState.transactions.forEach((tx, idx) => {
    const groupKey = tx.monthYear || "Transactions";
    if (!groups[groupKey]) {
      groups[groupKey] = [];
    }
    groups[groupKey].push({ tx, idx });
  });

  for (const monthYear in groups) {
    const monthHeader = document.createElement("div");
    monthHeader.className = "tx-month-header";
    monthHeader.innerText = monthYear;
    container.appendChild(monthHeader);

    groups[monthYear].forEach(({ tx, idx }) => {
      const itemRow = document.createElement("div");
      itemRow.className = "tx-item-row";

      let initials = tx.initials;
      if (!initials && tx.name) {
        const parts = tx.name.trim().split(/\s+/);
        if (parts.length >= 2) {
          initials = (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
        } else if (parts.length === 1 && parts[0].length > 0) {
          initials = parts[0].substring(0, 2).toUpperCase();
        }
      }
      if (!initials) initials = "TX";

      itemRow.innerHTML = `
        <div class="tx-item-left">
          <div class="tx-avatar-circle" data-editable="text" data-tx-index="${idx}" data-tx-prop="initials">${initials}</div>
          <div class="tx-info-block">
            <span class="tx-name-title" data-editable="text" data-tx-index="${idx}" data-tx-prop="title">${tx.title || ""}</span>
            <span class="tx-date-subtitle" data-editable="text" data-tx-index="${idx}" data-tx-prop="dateStr">${tx.dateStr || ""}</span>
          </div>
        </div>
        <div class="tx-item-right">
          <span class="tx-amount-text ${tx.isPositive ? 'amount-received' : 'amount-spent'}" data-editable="text" data-tx-index="${idx}" data-tx-prop="amount">${tx.amount || ""}</span>
          <span class="tx-dest-subtitle">
            <span class="tx-dest-badge-dot ${tx.isWallet ? 'wallet-dest' : ''}"></span>
            <span data-editable="text" data-tx-index="${idx}" data-tx-prop="dest">${tx.dest || "Bank Account"}</span>
          </span>
        </div>
      `;

      itemRow.addEventListener("click", (e) => {
        if (isEditingMode && e.target.closest('[data-editable="text"]')) {
          return;
        }
        selectedTxIndex = idx;
        syncTransactionDetailsToUI(idx);
        navigateTo("tx-detail");
      });

      container.appendChild(itemRow);
    });
  }

  if (isEditingMode) {
    container.querySelectorAll('[data-editable="text"]').forEach(el => {
      el.setAttribute("contenteditable", "true");
    });
  }
}

// Reverse mapping to save edited markup back to State Model
function updateStateFromElement(el) {
  const val = el.innerHTML.trim();
  
  // Intercept dynamically generated transaction items & details page
  if (el.dataset.txIndex !== undefined && el.dataset.txProp) {
    const idx = parseInt(el.dataset.txIndex, 10);
    const prop = el.dataset.txProp;
    if (appState.transactions && appState.transactions[idx]) {
      if (prop === "name_header") {
        const valClean = val.replace(/^(To|From)\s+/i, '');
        appState.transactions[idx].name = valClean;
      } else if (prop === "amount_detail") {
        const valClean = val.replace(/[₹\s]/g, '');
        const sign = appState.transactions[idx].isPositive ? '+' : '-';
        appState.transactions[idx].amount = `${sign} ₹${valClean}`;
        const otherAmtId = el.id === "state-tx-detail-amount" ? "state-tx-detail-source-amount" : "state-tx-detail-amount";
        const otherEl = document.getElementById(otherAmtId);
        if (otherEl) otherEl.innerText = val;
      } else {
        appState.transactions[idx][prop] = val;
      }
      renderTransactions();
    }
    return;
  }
  
  switch(el.id) {
    // User profile keys
    case "state-user-name":
      appState.user.name = val;
      break;
    case "state-user-phone":
      appState.user.phone = val;
      break;
    case "state-user-upi":
      appState.user.upi = val;
      appState.user.upi = val; // keep synced
      break;
    case "state-user-initials":
      appState.user.initials = val;
      break;
    case "state-upi-id":
      appState.user.upi = val;
      break;

    // Banners
    case "state-banner-title":
      appState.banner.title = val;
      break;
    case "state-banner-subtitle":
      appState.banner.subtitle = val;
      break;
    case "state-banner-btn-text":
      appState.banner.btnText = val;
      break;
    case "state-banner-percent":
      appState.banner.percent = val;
      break;
    case "state-banner-tc":
      appState.banner.tc = val;
      break;

    // Money Transfer
    case "state-mt-title":
      appState.mt.title = val;
      break;
    case "state-mt-action1":
      appState.mt.action1 = val;
      break;
    case "state-mt-action2":
      appState.mt.action2 = val;
      break;
    case "state-mt-action3":
      appState.mt.action3 = val;
      break;
    case "state-mt-action4":
      appState.mt.action4 = val;
      break;
    case "state-my-qr-label":
      appState.mt.myQrLabel = val;
      break;
    case "state-upi-lite-label":
      appState.mt.upiLiteLabel = val;
      break;
    case "state-upi-lite-action":
      appState.mt.upiLiteAction = val;
      break;

    // Recharges
    case "state-recharges-title":
      appState.recharges.title = val;
      break;
    case "state-my-bills-label":
      appState.recharges.myBillsLabel = val;
      break;
    case "state-badge-new":
      appState.recharges.newBadge = val;
      break;
    case "state-rc-1":
      appState.recharges.rc1 = val;
      break;
    case "state-rc-2":
      appState.recharges.rc2 = val;
      break;
    case "state-rc-3":
      appState.recharges.rc3 = val;
      break;
    case "state-rc-4":
      appState.recharges.rc4 = val;
      break;
    case "state-rc-5":
      appState.recharges.rc5 = val;
      break;
    case "state-rc-6":
      appState.recharges.rc6 = val;
      break;
    case "state-rc-7":
      appState.recharges.rc7 = val;
      break;
    case "state-rc-8":
      appState.recharges.rc8 = val;
      break;

    // Google Play
    case "state-gp-text1":
      appState.gp.text = val;
      break;
    case "state-gp-btn":
      appState.gp.btn = val;
      break;

    // Spotlight
    case "state-spotlight-header":
      appState.spotlight.header = val;
      break;
    case "state-spot1-title":
      appState.spotlight.spot1Title = val;
      break;
    case "state-spot1-desc":
      appState.spotlight.spot1Desc = val;
      break;
    case "state-spot1-btn":
      appState.spotlight.spot1Btn = val;
      break;
    case "state-spot1-tc":
      appState.spotlight.spot1Tc = val;
      break;
    case "state-spot2-title":
      appState.spotlight.spot2Title = val;
      break;
    case "state-spot2-desc":
      appState.spotlight.spot2Desc = val;
      break;
    case "state-spot2-btn":
      appState.spotlight.spot2Btn = val;
      break;
    case "state-spot2-tc":
      appState.spotlight.spot2Tc = val;
      break;

    // Featured
    case "state-featured-header":
      appState.featured.header = val;
      break;
    case "state-feat-title":
      appState.featured.title = val;
      break;
    case "state-feat-desc":
      appState.featured.desc = val;
      break;
    case "state-feat-btn":
      appState.featured.btn = val;
      break;
    case "state-feat-tc":
      appState.featured.tc = val;
      break;

    // Support
    case "state-support-header":
      appState.support.header = val;
      break;
    case "state-support-item1-title":
      appState.support.item1Title = val;
      break;
    case "state-support-item2-title":
      appState.support.item2Title = val;
      break;
    case "state-support-item3-title":
      appState.support.item3Title = val;
      break;
    case "state-footer-text":
      appState.support.footerText = val;
      break;

    // Account Page
    case "state-acc-header-title":
      appState.account.headerTitle = val;
      break;
    case "state-shortcut-1":
      appState.account.shortcut1 = val;
      break;
    case "state-shortcut-2":
      appState.account.shortcut2 = val;
      break;
    case "state-shortcut-3":
      appState.account.shortcut3 = val;
      break;
    case "state-kyc-notice-text":
      appState.account.kycNotice = val;
      break;
    case "state-kyc-btn-text":
      appState.account.kycBtn = val;
      break;

    // Settings Items
    case "state-set-1-title":
      appState.account.set1Title = val;
      break;
    case "state-set-1-desc":
      appState.account.set1Desc = val;
      break;
    case "state-set-2-title":
      appState.account.set2Title = val;
      break;
    case "state-set-2-desc":
      appState.account.set2Desc = val;
      break;
    case "state-set-3-title":
      appState.account.set3Title = val;
      break;
    case "state-set-3-desc":
      appState.account.set3Desc = val;
      break;
    case "state-set-4-title":
      appState.account.set4Title = val;
      break;
    case "state-set-4-desc":
      appState.account.set4Desc = val;
      break;
    case "state-set-5-title":
      appState.account.set5Title = val;
      break;
    case "state-set-5-desc":
      appState.account.set5Desc = val;
      break;
    case "state-set-6-title":
      appState.account.set6Title = val;
      break;
    case "state-set-6-desc":
      appState.account.set6Desc = val;
      break;
    case "state-set-7-title":
      appState.account.set7Title = val;
      break;
    case "state-set-7-desc":
      appState.account.set7Desc = val;
      break;
    case "state-set-8-title":
      appState.account.set8Title = val;
      break;
    case "state-set-8-desc":
      appState.account.set8Desc = val;
      break;
    case "state-set-9-title":
      appState.account.set9Title = val;
      break;
    case "state-set-9-desc":
      appState.account.set9Desc = val;
      break;
    case "state-set-10-title":
      appState.account.set10Title = val;
      break;
    case "state-set-10-desc":
      appState.account.set10Desc = val;
      break;
    case "state-set-11-title":
      appState.account.set11Title = val;
      break;
    case "state-set-11-desc":
      appState.account.set11Desc = val;
      break;
    case "state-set-12-title":
      appState.account.set12Title = val;
      break;
    case "state-set-12-desc":
      appState.account.set12Desc = val;
      break;
    case "state-logout-text":
      appState.account.logoutText = val;
      break;
    case "state-version-text":
      appState.account.versionText = val;
      break;

    // Transactions Page
    case "state-tx-header-title":
      appState.tx.headerTitle = val;
      break;
    case "state-tx-upi":
      appState.user.upi = val;
      break;
    case "state-tx-wallet-title":
      appState.tx.walletTitle = val;
      break;
    case "state-tx-wallet-val":
      appState.tx.walletVal = val;
      break;
    case "state-tx-lite-title":
      appState.tx.liteTitle = val;
      break;
    case "state-tx-lite-desc":
      appState.tx.liteDesc = val;
      break;
    case "state-tx-lite-btn":
      appState.tx.liteBtn = val;
      break;
    case "state-tx-bank-title":
      appState.tx.bankTitle = val;
      break;
    case "state-tx-bank-btn":
      appState.tx.bankBtn = val;
      break;
    case "state-tx-history-title":
      appState.tx.historyTitle = val;
      break;
  }
}

// 6. Navigation Switching
// 6. Navigation Switching
function navigateTo(pageId) {
  const views = {
    home: document.getElementById("view-home"),
    account: document.getElementById("view-account"),
    transactions: document.getElementById("view-transactions"),
    "tx-detail": document.getElementById("view-tx-detail"),
    "to-bank-self": document.getElementById("view-to-bank-self")
  };

  const configurations = {
    home: {
      home: "active",
      account: "slide-right",
      transactions: "slide-right",
      "tx-detail": "slide-right",
      "to-bank-self": "slide-right"
    },
    account: {
      home: "slide-left",
      account: "active",
      transactions: "slide-right",
      "tx-detail": "slide-right",
      "to-bank-self": "slide-right"
    },
    transactions: {
      home: "slide-left",
      account: "slide-right",
      transactions: "active",
      "tx-detail": "slide-right",
      "to-bank-self": "slide-right"
    },
    "tx-detail": {
      home: "slide-left",
      account: "slide-left",
      transactions: "slide-left",
      "tx-detail": "active",
      "to-bank-self": "slide-left"
    },
    "to-bank-self": {
      home: "slide-left",
      account: "slide-right",
      transactions: "slide-right",
      "tx-detail": "slide-right",
      "to-bank-self": "active"
    }
  };

  const config = configurations[pageId];
  if (!config) return;

  for (const id in views) {
    const el = views[id];
    if (!el) continue;
    
    // Remove all layout states
    el.classList.remove("active", "slide-left", "slide-right");
    
    // Set correct layout state
    const state = config[id];
    if (state === "active") {
      el.classList.add("active");
    } else if (state === "slide-left") {
      el.classList.add("slide-left");
    } else if (state === "slide-right") {
      el.classList.add("slide-right");
    }
  }

  if (pageId === "transactions") {
    renderTransactions();
  }
}

// Helper to bind selected transaction details to Receipt page DOM
function syncTransactionDetailsToUI(idx) {
  const tx = appState.transactions[idx];
  if (!tx) return;

  const fields = {
    "state-tx-detail-header": tx.title,
    "state-tx-detail-avatar": tx.initials || "TX",
    "state-tx-detail-to-label": tx.isPositive ? `From ${tx.name}` : `To ${tx.name}`,
    "state-tx-detail-vpa": tx.vpa || `XXXXXXXXXXX1234@BARB0RAYAGA.ifsc.npci`,
    "state-tx-detail-date": tx.dateStr,
    "state-tx-detail-amount": tx.amount ? tx.amount.replace(/^[+-]\s*₹/, '₹') : "₹0",
    "state-tx-detail-source-name": tx.isWallet ? "Freecharge Wallet" : "Freecharge UPI",
    "state-tx-detail-source-amount": tx.amount ? tx.amount.replace(/^[+-]\s*₹/, '₹') : "₹0",
    "state-tx-detail-bank-mask": tx.bankMask || "xxxx 1234",
    "state-tx-detail-upi-id": tx.upiTxId || "530750171856",
    "state-tx-detail-fc-id": tx.fcTxId || "AXIFRC3d70937584055b74984ab54fda850"
  };

  for (const id in fields) {
    const el = document.getElementById(id);
    if (el) {
      el.innerHTML = fields[id];
      el.dataset.txIndex = idx;
      
      if (id === "state-tx-detail-header") el.dataset.txProp = "title";
      else if (id === "state-tx-detail-avatar") el.dataset.txProp = "initials";
      else if (id === "state-tx-detail-to-label") el.dataset.txProp = "name_header";
      else if (id === "state-tx-detail-vpa") el.dataset.txProp = "vpa";
      else if (id === "state-tx-detail-date") el.dataset.txProp = "dateStr";
      else if (id === "state-tx-detail-amount" || id === "state-tx-detail-source-amount") el.dataset.txProp = "amount_detail";
      else if (id === "state-tx-detail-bank-mask") el.dataset.txProp = "bankMask";
      else if (id === "state-tx-detail-upi-id") el.dataset.txProp = "upiTxId";
      else if (id === "state-tx-detail-fc-id") el.dataset.txProp = "fcTxId";
    }
  }

  const detailView = document.getElementById("view-tx-detail");
  if (detailView) {
    detailView.querySelectorAll('[data-editable="text"]').forEach(el => {
      if (isEditingMode) {
        el.setAttribute("contenteditable", "true");
      } else {
        el.removeAttribute("contenteditable");
      }
    });
  }
}

// 7. Modal Utilities
let alertModalCallback = null;

function showModalAlert(title, message, icon = "💬", callback = null) {
  document.getElementById("alert-modal-title").innerText = title;
  document.getElementById("alert-modal-message").innerHTML = message;
  document.getElementById("alert-modal-icon").innerText = icon;
  document.getElementById("alert-modal").classList.add("show");
  alertModalCallback = callback;
}

function hideModalAlert() {
  document.getElementById("alert-modal").classList.remove("show");
  if (alertModalCallback) {
    const cb = alertModalCallback;
    alertModalCallback = null;
    cb();
  }
}

function openImageEditModal(key) {
  currentImageKeyToEdit = key;
  document.getElementById("image-url-input").value = "";
  document.getElementById("image-file-input").value = "";
  document.getElementById("image-edit-modal").classList.add("show");
}

function closeImageEditModal() {
  document.getElementById("image-edit-modal").classList.remove("show");
  currentImageKeyToEdit = null;
}

// Apply Selected Image Asset (file upload or URL)
function applyImageAsset() {
  const urlInput = document.getElementById("image-url-input").value.trim();
  const fileInput = document.getElementById("image-file-input");

  if (fileInput.files && fileInput.files[0]) {
    const reader = new FileReader();
    reader.onload = function(e) {
      updateImageStateAndSave(e.target.result);
    };
    reader.readAsDataURL(fileInput.files[0]);
  } else if (urlInput) {
    updateImageStateAndSave(urlInput);
  } else {
    closeImageEditModal();
  }
}

function updateImageStateAndSave(imageSrc) {
  if (currentImageKeyToEdit) {
    appState.images[currentImageKeyToEdit] = imageSrc;
    saveStateToStorage();
    renderAppImages();
  }
  closeImageEditModal();
}

// 8. Event Listeners Config
function setupEventListeners() {
  // Navigation Profile Avatar
  document.getElementById("header-avatar-btn").addEventListener("click", () => {
    navigateTo("account");
  });

  // Navigation Back to Home
  document.getElementById("account-back-btn").addEventListener("click", () => {
    navigateTo("home");
  });

  // Edit Mode Bell Dropdown toggling
  const notificationsBtn = document.getElementById("notifications-btn");
  const bellDropdown = document.getElementById("bell-edit-dropdown");
  if (notificationsBtn && bellDropdown) {
    notificationsBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      bellDropdown.classList.toggle("hidden");
    });
    document.addEventListener("click", () => {
      bellDropdown.classList.add("hidden");
    });
  }

  const toggleBell = document.getElementById("edit-mode-toggle-bell");
  if (toggleBell) {
    toggleBell.addEventListener("click", (e) => {
      e.stopPropagation();
      setEditingMode(!isEditingMode);
      bellDropdown.classList.add("hidden");
    });
  }

  const transactionsBack = document.getElementById("transactions-back-btn");
  if (transactionsBack) {
    transactionsBack.addEventListener("click", () => {
      navigateTo("home");
    });
  }

  const txDetailBack = document.getElementById("tx-detail-back-btn");
  if (txDetailBack) {
    txDetailBack.addEventListener("click", () => {
      navigateTo("transactions");
    });
  }

  const btnCopyTxUpi = document.getElementById("btn-copy-tx-upi");
  if (btnCopyTxUpi) {
    btnCopyTxUpi.addEventListener("click", () => {
      const idText = document.getElementById("state-tx-detail-upi-id").innerText.trim();
      copyTextToClipboard(idText);
    });
  }

  const btnCopyTxFc = document.getElementById("btn-copy-tx-fc");
  if (btnCopyTxFc) {
    btnCopyTxFc.addEventListener("click", () => {
      const idText = document.getElementById("state-tx-detail-fc-id").innerText.trim();
      copyTextToClipboard(idText);
    });
  }

  const btnHomeTx = document.getElementById("btn-home-transactions");
  if (btnHomeTx) {
    btnHomeTx.addEventListener("click", (e) => {
      e.preventDefault();
      navigateTo("transactions");
    });
  }

  const btnAccTx = document.getElementById("btn-acc-transactions");
  if (btnAccTx) {
    btnAccTx.addEventListener("click", (e) => {
      e.preventDefault();
      navigateTo("transactions");
    });
  }

  const devToggle = document.getElementById("dev-toggle-edit");
  if (devToggle) {
    devToggle.addEventListener("click", () => {
      setEditingMode(!isEditingMode);
    });
  }

  // Reset Data Defaults
  const resetBtn = document.getElementById("dev-reset-defaults");
  if (resetBtn) {
    resetBtn.addEventListener("click", () => {
      if (confirm("Are you sure you want to restore original default mock details?")) {
        localStorage.removeItem('freecharge_clone_state');
        loadStateFromStorage();
        syncStateToUI();
        setEditingMode(false);
        // Force refresh SVG layout representations
        window.location.reload();
      }
    });
  }

  // Export JSON Config
  const exportBtn = document.getElementById("dev-export-data");
  if (exportBtn) {
    exportBtn.addEventListener("click", () => {
      const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(appState, null, 2));
      const downloadAnchor = document.createElement('a');
      downloadAnchor.setAttribute("href", dataStr);
      downloadAnchor.setAttribute("download", "freecharge_edited_state.json");
      document.body.appendChild(downloadAnchor);
      downloadAnchor.click();
      downloadAnchor.remove();
    });
  }

  // Clipboard Copiers
  document.getElementById("copy-upi-btn").addEventListener("click", (e) => {
    e.stopPropagation();
    copyTextToClipboard(appState.user.upi);
  });

  document.getElementById("copy-upi-profile").addEventListener("click", (e) => {
    e.stopPropagation();
    copyTextToClipboard(appState.user.upi);
  });

  // Google Play Close Button logic
  document.getElementById("google-play-close-btn").addEventListener("click", (e) => {
    e.preventDefault();
    e.stopPropagation();
    document.getElementById("google-play-banner-popup").classList.add("hidden");
  });

  // Navigation Links Click Handling
  document.getElementById("nav-btn-home").addEventListener("click", (e) => {
    e.preventDefault();
    navigateTo("home");
  });

  document.getElementById("nav-btn-loans").addEventListener("click", (e) => {
    e.preventDefault();
    showModalAlert("Loans & Invest", "Apply for Personal Loans, Mutual Funds, and Investment products directly inside the app.<br><br>Feature locked in demo mode.", "🛡️");
  });

  document.getElementById("nav-btn-scan").addEventListener("click", () => {
    showModalAlert("Scan QR Code", "Camera permissions are required to scan UPI QR codes.<br><br>Please grant permission or upload a QR code image to pay.", "📷");
  });

  // Navigation event listener triggers are bound in setupEventListeners above
  // (btn-home-transactions and btn-acc-transactions navigate to transactions view directly)

  // Image Edit listeners
  document.body.addEventListener("click", (e) => {
    if (!isEditingMode) return;
    
    // Find if clicked image overlay
    const overlay = e.target.closest(".image-edit-overlay");
    if (overlay) {
      e.preventDefault();
      e.stopPropagation();
      const imgKey = overlay.getAttribute("data-img-key");
      openImageEditModal(imgKey);
    }
  });

  // Modals close triggers
  document.getElementById("img-modal-close").addEventListener("click", closeImageEditModal);
  document.getElementById("img-modal-cancel").addEventListener("click", closeImageEditModal);
  document.getElementById("img-modal-save").addEventListener("click", applyImageAsset);

  document.getElementById("alert-modal-ok-btn").addEventListener("click", hideModalAlert);

  // Prevent Rich Text in contenteditable fields
  document.body.addEventListener("keypress", (e) => {
    if (e.target.getAttribute("contenteditable") === "true") {
      if (e.key === "Enter") {
        e.preventDefault();
        e.target.blur(); // Trigger blur to save data
      }
    }
  });

  // To Bank/Self View Event Listeners
  const btnHomeToBank = document.getElementById("btn-home-to-bank-self");
  if (btnHomeToBank) {
    btnHomeToBank.addEventListener("click", (e) => {
      e.preventDefault();
      navigateTo("to-bank-self");
    });
  }

  const toBankBack = document.getElementById("to-bank-back-btn");
  if (toBankBack) {
    toBankBack.addEventListener("click", (e) => {
      e.preventDefault();
      navigateTo("home");
    });
  }

  const tabSelf = document.getElementById("btn-bank-tab-self");
  const tabBank = document.getElementById("btn-bank-tab-bank");
  if (tabSelf && tabBank) {
    tabSelf.addEventListener("click", () => {
      tabSelf.classList.add("active");
      tabBank.classList.remove("active");
    });
    tabBank.addEventListener("click", () => {
      tabBank.classList.add("active");
      tabSelf.classList.remove("active");
    });
  }

  const inputAcc = document.getElementById("bank-input-acc");
  const inputIfsc = document.getElementById("bank-input-ifsc");
  const inputName = document.getElementById("bank-input-name");
  const inputAmount = document.getElementById("bank-input-amount");
  const btnSubmit = document.getElementById("btn-bank-pay-submit");

  function validateBankForm() {
    const acc = inputAcc.value.trim();
    const ifsc = inputIfsc.value.trim();
    const name = inputName.value.trim();
    const amount = parseFloat(inputAmount.value);

    if (acc.length >= 6 && ifsc.length >= 6 && name.length >= 3 && amount > 0) {
      btnSubmit.removeAttribute("disabled");
      btnSubmit.classList.add("btn-active");
    } else {
      btnSubmit.setAttribute("disabled", "true");
      btnSubmit.classList.remove("btn-active");
    }
  }

  if (inputAcc && inputIfsc && inputName && inputAmount) {
    inputAcc.addEventListener("input", validateBankForm);
    inputIfsc.addEventListener("input", validateBankForm);
    inputName.addEventListener("input", validateBankForm);
    inputAmount.addEventListener("input", validateBankForm);
  }

  if (btnSubmit) {
    btnSubmit.addEventListener("click", () => {
      const acc = inputAcc.value.trim();
      const ifsc = inputIfsc.value.trim().toUpperCase();
      const name = inputName.value.trim();
      const amount = parseFloat(inputAmount.value).toFixed(2);

      const upiTxId = Math.floor(500000000000 + Math.random() * 499999999999).toString();
      const fcTxId = "AXIFRC" + Array.from({length: 32}, () => Math.floor(Math.random()*16).toString(16)).join("");
      const vpa = name.toLowerCase().replace(/[^a-z0-9]/g, "") + "@BARB0RAYAGA.ifsc.npci";
      const bankMask = "xxxx " + acc.substring(acc.length - 4);

      const now = new Date();
      let ampm = now.getHours() >= 12 ? 'PM' : 'AM';
      let hr = now.getHours() % 12;
      hr = hr ? hr : 12;
      let min = now.getMinutes().toString().padStart(2, '0');
      const dateStr = `${now.getDate()} ${["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"][now.getMonth()]}, ${hr}:${min} ${ampm}`;

      const newTx = {
        id: `tx-${Date.now()}`,
        title: `Paid To ${name}`,
        name: name,
        initials: (name.split(/\s+/).length >= 2 ? (name.split(/\s+/)[0][0] + name.split(/\s+/)[1][0]) : name.substring(0, 2)).toUpperCase(),
        amount: `- ₹${amount}`,
        dateStr: dateStr,
        monthYear: `${["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"][now.getMonth()]} ${now.getFullYear()}`,
        isPositive: false,
        dest: "Bank Account",
        isWallet: false,
        timestamp: Date.now(),
        upiTxId: upiTxId,
        fcTxId: fcTxId,
        vpa: vpa,
        bankMask: bankMask
      };

      if (!appState.transactions) {
        appState.transactions = [];
      }
      appState.transactions.unshift(newTx);
      saveStateToStorage();

      // Clear inputs
      inputAcc.value = "";
      inputIfsc.value = "";
      inputName.value = "";
      inputAmount.value = "";
      btnSubmit.setAttribute("disabled", "true");
      btnSubmit.classList.remove("btn-active");

      showModalAlert("Payment Successful", `Successfully paid ₹${amount} to ${name}.<br>UPI Ref No: <strong>${upiTxId}</strong>`, "✅", () => {
        navigateTo("transactions");
      });
    });
  }
}

// Clipboard copier function
function copyTextToClipboard(text) {
  navigator.clipboard.writeText(text).then(() => {
    showModalAlert("Copied to Clipboard", `Successfully copied UPI ID:<br><strong>${text}</strong>`, "📋");
  }).catch(err => {
    // Fallback
    const textArea = document.createElement("textarea");
    textArea.value = text;
    document.body.appendChild(textArea);
    textArea.focus();
    textArea.select();
    try {
      document.execCommand('copy');
      showModalAlert("Copied to Clipboard", `Successfully copied UPI ID:<br><strong>${text}</strong>`, "📋");
    } catch (err) {
      console.error('Fallback: Oops, unable to copy', err);
    }
    document.body.removeChild(textArea);
  });
}

// Bootstrapping the app
document.addEventListener("DOMContentLoaded", () => {
  initApp();
});
