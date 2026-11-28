// --- GAME STATE ---
let state = {
    crypto: 0,
    bank: 0,
    heat: 0,
    clickPower: 1,
    autoIncome: 0,
    explosionMultiplier: 1, // Rebirth multiplier
    rebirths: 0,
    bankCapacity: 0,
    inventory: {
        hardware: {},
        proxies: {}, // Reduces heat generation
        vpns: {},    // Protects wallet on raid
        bank: {}
    }
};

// --- SHOP DATABASE ---
const shopData = {
    hardware: [
        { id: 'cpu', name: 'Dual-Core CPU', desc: '+1 ₡/click', baseCost: 15, scale: 1.15, type: 'click', val: 1 },
        { id: 'gpu', name: 'Quantum GPU', desc: '+5 ₡/click', baseCost: 150, scale: 1.15, type: 'click', val: 5 },
        { id: 'script', name: 'Auto-Script', desc: '+1 ₡/sec', baseCost: 100, scale: 1.20, type: 'auto', val: 1 },
        { id: 'server', name: 'Botnet Server', desc: '+10 ₡/sec', baseCost: 1500, scale: 1.20, type: 'auto', val: 10 },
        { id: 'mainframe', name: 'Mainframe', desc: '+100 ₡/sec', baseCost: 20000, scale: 1.20, type: 'auto', val: 100 },
        { id: 'ai', name: 'Sentient AI', desc: '+1,000 ₡/sec', baseCost: 250000, scale: 1.20, type: 'auto', val: 1000 }
    ],
    proxies: [
        { id: 'proxy1', name: 'Datacenter Proxy', desc: '-5% Heat generation', baseCost: 500, scale: 1.30, type: 'heat', val: 0.05 },
        { id: 'proxy2', name: 'Residential Proxy', desc: '-15% Heat generation', baseCost: 5000, scale: 1.30, type: 'heat', val: 0.15 },
        { id: 'proxy3', name: 'Rotating Proxy', desc: '-30% Heat generation', baseCost: 50000, scale: 1.30, type: 'heat', val: 0.30 },
        { id: 'proxy4', name: 'Dark Web Node', desc: '-50% Heat generation', baseCost: 500000, scale: 1.30, type: 'heat', val: 0.50 }
    ],
    vpns: [
        { id: 'vpn1', name: 'Free VPN', desc: 'Keep 10% of Wallet on Raid', baseCost: 1000, scale: 1.5, type: 'vpn', val: 0.10 },
        { id: 'vpn2', name: 'Premium VPN', desc: 'Keep 25% of Wallet on Raid', baseCost: 10000, scale: 1.5, type: 'vpn', val: 0.25 },
        { id: 'vpn3', name: 'Military VPN', desc: 'Keep 50% of Wallet on Raid', baseCost: 100000, scale: 1.5, type: 'vpn', val: 0.50 },
        { id: 'vpn4', name: 'Quantum VPN', desc: 'Keep 90% of Wallet on Raid', baseCost: 1000000, scale: 1.5, type: 'vpn', val: 0.90 }
    ],
    bank: [
        { id: 'bank1', name: 'Cayman Account', desc: 'Unlocks Bank. Safe from raids.', baseCost: 25000, scale: 1.0, type: 'bank', val: 100000 },
        { id: 'bank2', name: 'Swiss Vault', desc: 'Increases Bank Cap to 1M', baseCost: 150000, scale: 1.0, type: 'bank', val: 1000000 },
        { id: 'bank3', name: 'Offshore Shell', desc: 'Increases Bank Cap to 10M', baseCost: 1000000, scale: 1.0, type: 'bank', val: 10000000 }
    ]
};

let currentShopTab = 'hardware';
let unreadEmails = 0;

// --- INITIALIZATION ---
function init() {
    loadGame();
    updateUI();
    renderShop();
    setInterval(gameTick, 1000); // Main game loop
    setInterval(randomEmailEvent, 45000); // Email every 45 seconds
    addLog("Connection established. Welcome to the Syndicate.", "success");
}

// --- CORE GAME LOOP ---
function doHack() {
    let earned = state.clickPower * state.explosionMultiplier;
    state.crypto += earned;
    
    // Heat calculation based on proxies
    let heatReduction = calculateHeatReduction();
    let heatGained = 1 * (1 - heatReduction);
    state.heat += heatGained;
    
    // Random log flavor
    if(Math.random() > 0.8) addLog(`> Bypassing firewall... [OK] +${earned.toFixed(0)} ₡`, "success");
    
    checkRaid();
    updateUI();
    saveGame();
}

function gameTick() {
    // 1. Add Auto Income
    let earned = state.autoIncome * state.explosionMultiplier;
    state.crypto += earned;
    
    // 2. Add Auto Heat (Slower than clicking)
    if (earned > 0) {
        let heatReduction = calculateHeatReduction();
        state.heat += 0.1 * (1 - heatReduction);
    }
    
    checkRaid();
    updateUI();
    saveGame();
}

function calculateHeatReduction() {
    let reduction = 0;
    for (let key in state.inventory.proxies) {
        let item = shopData.proxies.find(p => p.id === key);
        reduction += item.val * state.inventory.proxies[key];
    }
    return Math.min(0.95, reduction); // Cap at 95%
}

// --- THE RAID MECHANIC ---
function checkRaid() {
    if (state.heat >= 100) {
        triggerRaid();
    }
}

function triggerRaid() {
    document.getElementById('raid-flash').classList.add('active');
    addLog("!!! FBI RAID IN PROGRESS !!!", "error");
    
    // Calculate VPN protection
    let vpnProtection = 0;
    for (let key in state.inventory.vpns) {
        let item = shopData.vpns.find(v => v.id === key);
        if (item && state.inventory.vpns[key] > 0) {
            vpnProtection = Math.max(vpnProtection, item.val); // Take highest VPN
        }
    }
    
    let lostCrypto = state.crypto * (1 - vpnProtection);
    let keptCrypto = state.crypto * vpnProtection;
    
    setTimeout(() => {
        document.getElementById('raid-flash').classList.remove('active');
        
        // Reset Stats
        state.crypto = keptCrypto; // Only keep what VPN saved
        state.heat = 0;
        
        // Wipe Hardware, Proxies, VPNs
        state.inventory.hardware = {};
        state.inventory.proxies = {};
        state.inventory.vpns = {};
        
        // Recalculate stats based on empty hardware
        recalculateStats();
        
        alert(`BUSTED! You lost all hardware, proxies, and ${lostCrypto.toFixed(0)} ₡. You kept ${keptCrypto.toFixed(0)} ₡ (VPN) and your Bank.`);
        updateUI();
        renderShop();
        saveGame();
    }, 3000);
}

// --- RECALCULATION ---
function recalculateStats() {
    state.clickPower = 1;
    state.autoIncome = 0;
    state.bankCapacity = 0;
    
    // Hardware
    for (let key in state.inventory.hardware) {
        let item = shopData.hardware.find(h => h.id === key);
        let count = state.inventory.hardware[key];
        if (item.type === 'click') state.clickPower += item.val * count;
        if (item.type === 'auto') state.autoIncome += item.val * count;
    }
    
    // Bank Cap
    for (let key in state.inventory.bank) {
        let item = shopData.bank.find(b => b.id === key);
        if (state.inventory.bank[key] > 0) {
            state.bankCapacity = Math.max(state.bankCapacity, item.val);
        }
    }
}

// --- SHOP LOGIC ---
function switchShopTab(tab) {
    currentShopTab = tab;
    document.querySelectorAll('.shop-tab').forEach(t => t.classList.remove('active'));
    event.target.classList.add('active');
    renderShop();
}

function renderShop() {
    const list = document.getElementById('shop-list');
    list.innerHTML = '';
    
    let items = shopData[currentShopTab];
    
    items.forEach(item => {
        let owned = state.inventory[currentShopTab][item.id] || 0;
        let cost = Math.floor(item.baseCost * Math.pow(item.scale, owned));
        
        // Hide bank upgrades if you don't have the base bank
        if (currentShopTab === 'bank' && item.id !== 'bank1' && !state.inventory.bank['bank1']) return;
        if (currentShopTab === 'bank' && item.id === 'bank1' && owned > 0) return;

        let div = document.createElement('div');
        div.className = 'shop-item';
        div.innerHTML = `
            <div class="shop-item-info">
                <h3>${item.name} ${owned > 0 ? `(x${owned})` : ''}</h3>
                <p>${item.desc}</p>
            </div>
            <button class="buy-btn" onclick="buyItem('${currentShopTab}', '${item.id}')" ${state.crypto < cost ? 'disabled' : ''}>
                ${currentShopTab === 'bank' && owned > 0 ? 'MAX' : cost.toLocaleString() + ' ₡'}
            </button>
        `;
        list.appendChild(div);
    });
}

function buyItem(category, id) {
    let item = shopData[category].find(i => i.id === id);
    let owned = state.inventory[category][id] || 0;
    let cost = Math.floor(item.baseCost * Math.pow(item.scale, owned));
    
    if (state.crypto >= cost) {
        state.crypto -= cost;
        
        if (category === 'bank' && id === 'bank1') {
            state.inventory.bank[id] = 1;
        } else if (category === 'bank') {
            // Upgrade existing bank
            state.inventory.bank[id] = 1;
        } else {
            state.inventory[category][id] = owned + 1;
        }
        
        recalculateStats();
        updateUI();
        renderShop();
        saveGame();
    }
}

// --- BANK LOGIC ---
function depositBank() {
    if (state.bankCapacity === 0) return;
    let amount = prompt(`How much to deposit? (Max: ${Math.min(state.crypto, state.bankCapacity - state.bank)} ₡)`);
    if (!amount) return;
    amount = parseInt(amount);
    if (amount > 0 && amount <= state.crypto && state.bank + amount <= state.bankCapacity) {
        state.crypto -= amount;
        state.bank += amount;
        updateUI(); saveGame();
    } else {
        alert("Invalid amount or exceeds Bank Capacity.");
    }
}

function withdrawBank() {
    let amount = prompt(`How much to withdraw? (Max: ${state.bank} ₡)`);
    if (!amount) return;
    amount = parseInt(amount);
    if (amount > 0 && amount <= state.bank) {
        state.bank -= amount;
        state.crypto += amount;
        updateUI(); saveGame();
    }
}

// --- INBOX LOGIC ---
function randomEmailEvent() {
    unreadEmails++;
    document.getElementById('unread-badge').classList.remove('hidden');
    document.getElementById('unread-badge').innerText = unreadEmails;
    generateEmail();
}

function generateEmail() {
    let type = Math.random();
    let container = document.getElementById('inbox-list');
    let div = document.createElement('div');
    
    if (type < 0.4) {
        // Police Warning
        let fine = Math.floor(state.crypto * 0.2) + 500;
        div.className = 'email police';
        div.innerHTML = `
            <h4>FROM: cyber_crimes@fbi.gov</h4>
            <p>We have traced your IP. Pay a fine of ${fine.toLocaleString()} ₡ to avoid immediate raid.</p>
            <div class="email-actions">
                <button class="btn-accept" onclick="payBribe(${fine}, this)">PAY FINE</button>
                <button class="btn-decline" onclick="declineBribe(this)">IGNORE (Risky)</button>
            </div>
        `;
    } else if (type < 0.8) {
        // Collab
        let reward = Math.floor(state.autoIncome * 30) + 1000;
        div.className = 'email collab';
        div.innerHTML = `
            <h4>FROM: darkweb_broker@onion</h4>
            <p>We need your botnet for a DDoS attack. We will pay you ${reward.toLocaleString()} ₡. It will generate heat.</p>
            <div class="email-actions">
                <button class="btn-accept" onclick="doCollab(${reward}, 15, this)">ACCEPT</button>
                <button class="btn-decline" onclick="this.parentElement.parentElement.remove()">DECLINE</button>
            </div>
        `;
    } else {
        // Spam Scam
        div.className = 'email';
        div.innerHTML = `
            <h4>FROM: prince_abubu@scam.com</h4>
            <p>You won 1,000,000 ₡! Click here to claim your prize!</p>
            <div class="email-actions">
                <button class="btn-decline" onclick="fallForScam(this)">CLAIM PRIZE</button>
            </div>
        `;
    }
    container.prepend(div);
}

function payBribe(amount, btn) {
    if (state.crypto >= amount) {
        state.crypto -= amount;
        state.heat = Math.max(0, state.heat - 50);
        btn.parentElement.parentElement.remove();
        updateUI();
    } else {
        alert("Not enough Crypto to pay! Prepare for raid.");
    }
}

function declineBribe(btn) {
    state.heat = 100; // Trigger raid
    btn.parentElement.parentElement.remove();
    checkRaid();
}

function doCollab(reward, heat, btn) {
    state.crypto += reward;
    state.heat += heat;
    btn.parentElement.parentElement.remove();
    updateUI();
    checkRaid();
}

function fallForScam(btn) {
    state.crypto = Math.max(0, state.crypto - 500);
    state.heat += 5;
    alert("It was a scam. You lost 500 ₡ and gained Heat.");
    btn.parentElement.parentElement.remove();
    updateUI();
}

// --- REBIRTH LOGIC ---
function doRebirth() {
    if (state.crypto >= 1000000) {
        if(!confirm("Are you sure? You will lose EVERYTHING except your Exploits.")) return;
        
        state.rebirths++;
        state.crypto = 0;
        state.bank = 0;
        state.heat = 0;
        state.inventory = { hardware: {}, proxies: {}, vpns: {}, bank: {} };
        state.explosionMultiplier = 1 + state.rebirths; // +100% per rebirth
        
        recalculateStats();
        updateUI();
        renderShop();
        saveGame();
        alert(`Faked your death! You now have ${state.rebirths} Zero-Day Exploits. Multiplier: ${state.explosionMultiplier}x`);
    }
}

// --- UI UPDATES ---
function updateUI() {
    document.getElementById('crypto-amount').innerText = `${state.crypto.toLocaleString(undefined, {maximumFractionDigits: 0})} ₡`;
    document.getElementById('bank-amount').innerText = `${state.bank.toLocaleString()} ₡`;
    document.getElementById('income-display').innerText = `${(state.autoIncome * state.explosionMultiplier).toLocaleString()} ₡/sec`;
    document.getElementById('prestige-display').innerText = `Zero-Days: ${state.rebirths} | Multiplier: ${state.explosionMultiplier}x`;
    
    // Heat Bar
    let heatFill = document.getElementById('heat-fill');
    heatFill.style.width = `${Math.min(100, state.heat)}%`;
    if (state.heat > 80) heatFill.style.background = 'var(--danger)';
    else if (state.heat > 50) heatFill.style.background = 'var(--warning)';
    else heatFill.style.background = 'var(--text-main)';
    
    // Rebirth button
    let rebirthBtn = document.getElementById('rebirth-btn');
    rebirthBtn.disabled = state.crypto < 1000000;
    
    // Update Bank tab UI with Deposit/Withdraw buttons
    let bankList = document.getElementById('shop-list');
    if (currentShopTab === 'bank' && state.bankCapacity > 0) {
        let bankControls = document.getElementById('bank-controls');
        if (!bankControls) {
            bankControls = document.createElement('div');
            bankControls.id = 'bank-controls';
            bankControls.style.cssText = "display:flex; gap:10px; margin-bottom:15px;";
            bankControls.innerHTML = `
                <button class="buy-btn" style="flex:1" onclick="depositBank()">DEPOSIT TO VAULT</button>
                <button class="buy-btn" style="flex:1" onclick="withdrawBank()">WITHDRAW</button>
            `;
            bankList.prepend(bankControls);
        }
    } else {
        let bankControls = document.getElementById('bank-controls');
        if (bankControls) bankControls.remove();
    }
    
    // Re-render shop buttons for affordability
    if(document.getElementById('tab-shop').classList.contains('active')){
         renderShop();
    }
}

function addLog(text, type = "") {
    let log = document.getElementById('terminal-log');
    let div = document.createElement('div');
    div.className = `log-line ${type}`;
    div.innerText = text;
    log.appendChild(div);
    log.scrollTop = log.scrollHeight;
}

// --- NAVIGATION ---
function switchTab(tab) {
    document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
    document.querySelectorAll('.nav-btn').forEach(b => b.classList.remove('active'));
    
    document.getElementById(`tab-${tab}`).classList.add('active');
    event.target.classList.add('active');
    
    if (tab === 'inbox') {
        unreadEmails = 0;
        document.getElementById('unread-badge').classList.add('hidden');
    }
}

// --- SAVE / LOAD ---
function saveGame() {
    localStorage.setItem('cyber_syndicate_save', JSON.stringify(state));
}

function loadGame() {
    let saved = localStorage.getItem('cyber_syndicate_save');
    if (saved) {
        state = JSON.parse(saved);
        // Fill in missing inventory categories if updating the game later
        if(!state.inventory.proxies) state.inventory.proxies = {};
        if(!state.inventory.vpns) state.inventory.vpns = {};
        if(!state.inventory.bank) state.inventory.bank = {};
        recalculateStats();
    }
}

// Start the game
init();
