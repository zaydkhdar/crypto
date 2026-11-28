let state = {
    crypto: 0,
    bank: 0,
    totalEarned: 0,
    heat: 0,
    clickPower: 10, // Starts at 10!
    autoIncome: 0,
    bankCapacity: 0,
    inventory: { hardware: {}, software: {}, protection: {}, bank: {} },
    lawLevel: "LOCAL POLICE",
    buffUntil: 0
};

let currentUser = "";
let bots = [];
let currentShopTab = 'hardware';

const LAW_TIERS = [
    { name: "LOCAL POLICE", threshold: 0, heatMult: 1, color: "var(--cyan)" },
    { name: "STATE TROOPERS", threshold: 100000, heatMult: 1.5, color: "var(--cyan)" },
    { name: "FBI", threshold: 1000000, heatMult: 2.5, color: "var(--gold)" },
    { name: "CIA", threshold: 10000000, heatMult: 4, color: "var(--gold)" },
    { name: "CBI", threshold: 100000000, heatMult: 6, color: "var(--danger)" },
    { name: "INTERPOL", threshold: 1000000000, heatMult: 10, color: "var(--danger)" },
    { name: "NSA", threshold: 10000000000, heatMult: 15, color: "var(--danger)" },
    { name: "UN CYBER COMMAND", threshold: 100000000000, heatMult: 25, color: "#ff00ff" }
];

const shopData = {
    hardware: [
        { id: 'cpu', name: 'Overclocked CPU', desc: '+10 ₡/click', baseCost: 50, scale: 1.15, type: 'click', val: 10 },
        { id: 'gpu', name: 'Quantum GPU', desc: '+100 ₡/click', baseCost: 500, scale: 1.18, type: 'click', val: 100 },
        { id: 'rack', name: 'Server Rack', desc: '+1,000 ₡/click', baseCost: 10000, scale: 1.20, type: 'click', val: 1000 },
        { id: 'quantum', name: 'Quantum Computer', desc: '+15,000 ₡/click', baseCost: 150000, scale: 1.25, type: 'click', val: 15000 },
        { id: 'mainframe', name: 'Sentient Mainframe', desc: '+250,000 ₡/click', baseCost: 5000000, scale: 1.30, type: 'click', val: 250000 },
        { id: 'dyson', name: 'Dyson Sphere Node', desc: '+5,000,000 ₡/click', baseCost: 100000000, scale: 1.35, type: 'click', val: 5000000 }
    ],
    software: [
        { id: 'script', name: 'Auto-Script', desc: '+5 ₡/sec', baseCost: 100, scale: 1.15, type: 'auto', val: 5 },
        { id: 'botnet', name: 'Botnet Controller', desc: '+50 ₡/sec', baseCost: 1500, scale: 1.18, type: 'auto', val: 50 },
        { id: 'worm', name: 'Self-Replicating Worm', desc: '+750 ₡/sec', baseCost: 25000, scale: 1.20, type: 'auto', val: 750 },
        { id: 'ai', name: 'Rogue AI', desc: '+10,000 ₡/sec', baseCost: 500000, scale: 1.25, type: 'auto', val: 10000 },
        { id: 'skynet', name: 'Skynet Protocol', desc: '+250,000 ₡/sec', baseCost: 20000000, scale: 1.30, type: 'auto', val: 250000 },
        { id: 'reality', name: 'Reality Hacker', desc: '+5,000,000 ₡/sec', baseCost: 1000000000, scale: 1.35, type: 'auto', val: 5000000 }
    ],
    protection: [
        { id: 'proxy1', name: 'Residential Proxies', desc: '-15% Heat Gen', baseCost: 1000, scale: 1.5, type: 'heat', val: 0.15 },
        { id: 'proxy2', name: 'Botnet Rotator', desc: '-35% Heat Gen', baseCost: 25000, scale: 1.6, type: 'heat', val: 0.35 },
        { id: 'proxy3', name: 'Tor Network Nodes', desc: '-60% Heat Gen', baseCost: 1000000, scale: 1.7, type: 'heat', val: 0.60 },
        { id: 'vpn1', name: 'Offshore VPN', desc: 'Keep 30% Wallet on Raid', baseCost: 5000, scale: 1.5, type: 'vpn', val: 0.30 },
        { id: 'vpn2', name: 'Military-Grade VPN', desc: 'Keep 60% Wallet on Raid', baseCost: 150000, scale: 1.6, type: 'vpn', val: 0.60 },
        { id: 'vpn3', name: 'Black Hole Encryption', desc: 'Keep 95% Wallet on Raid', baseCost: 25000000, scale: 1.8, type: 'vpn', val: 0.95 }
    ],
    bank: [
        { id: 'bank1', name: 'Cayman Account', desc: 'Unlocks Bank. Cap: 500K', baseCost: 25000, scale: 1.0, type: 'bank', val: 500000 },
        { id: 'bank2', name: 'Swiss Vault', desc: 'Cap: 10M', baseCost: 500000, scale: 1.0, type: 'bank', val: 10000000 },
        { id: 'bank3', name: 'Offshore Shell Corp', desc: 'Cap: 100M', baseCost: 5000000, scale: 1.0, type: 'bank', val: 100000000 },
        { id: 'bank4', name: 'Orbital Space Vault', desc: 'Cap: 1 Trillion', baseCost: 100000000, scale: 1.0, type: 'bank', val: 1000000000000 }
    ]
};

// --- ACCOUNT SYSTEM ---
function login() {
    let u = document.getElementById('username-input').value.trim();
    if(u.length < 3) return alert("Alias must be at least 3 characters.");
    
    currentUser = u;
    localStorage.setItem('cyber_last_user', currentUser);
    
    // Load save or start fresh
    let saved = localStorage.getItem(`cyber_save_${currentUser}`);
    if (saved) {
        state = JSON.parse(saved);
        // Fill in missing inventory categories if updating
        if(!state.inventory) state.inventory = { hardware: {}, software: {}, protection: {}, bank: {} };
    } else {
        // Reset state for new user
        state = {
            crypto: 0, bank: 0, totalEarned: 0, heat: 0,
            clickPower: 10, autoIncome: 0, bankCapacity: 0,
            inventory: { hardware: {}, software: {}, protection: {}, bank: {} },
            lawLevel: "LOCAL POLICE", buffUntil: 0
        };
    }
    
    recalculateStats();
    document.getElementById('login-screen').style.display = 'none';
    document.getElementById('user-display').innerText = `ALIAS: ${currentUser}`;
    document.getElementById('user-display').style.color = 'var(--cyan)';
    
    initGame();
}

function logout() {
    saveGame();
    document.getElementById('login-screen').style.display = 'flex';
    document.getElementById('username-input').value = '';
}

// Auto-login if previously logged in
window.onload = () => {
    let lastUser = localStorage.getItem('cyber_last_user');
    if(lastUser) {
        document.getElementById('username-input').value = lastUser;
    }
};

// --- GAME ENGINE ---
function initGame() {
    generateBots();
    updateUI();
    renderShop();
    setInterval(gameTick, 1000);
    setInterval(tickBots, 2000);
    setInterval(botRaidEvent, 10000);
    addFeed("> Connection established. Mainframe online.");
}

function doHack(e) {
    let earned = Math.floor(state.clickPower);
    // Add Ad buff
    if(Date.now() < state.buffUntil) earned *= 2;
    
    state.crypto += earned;
    state.totalEarned += earned;
    
    let x = e ? e.clientX : window.innerWidth / 2;
    let y = e ? e.clientY : window.innerHeight / 2;
    spawnFloatText(x, y, earned);

    // Early game heat is tiny (0.1), scales later
    let heatReduction = calculateHeatReduction();
    let currentTier = getLawTier();
    let baseHeat = (0.1 + (state.clickPower / 50000)) * currentTier.heatMult;
    let heatGained = baseHeat * (1 - heatReduction);
    state.heat += heatGained;
    
    checkRaid();
    updateUI();
    saveGame();
}

function gameTick() {
    let earned = Math.floor(state.autoIncome);
    if(Date.now() < state.buffUntil) earned *= 2;
    
    if (earned > 0) {
        state.crypto += earned;
        state.totalEarned += earned;
        
        let heatReduction = calculateHeatReduction();
        let currentTier = getLawTier();
        let baseHeat = (0.05 + (state.autoIncome / 100000)) * currentTier.heatMult;
        state.heat += baseHeat * (1 - heatReduction);
    }
    
    // Heat decays if not clicking
    if (state.heat > 0) {
        state.heat -= 0.5; 
        if (state.heat < 0) state.heat = 0;
    }
    
    // Check Buff Expiration
    if (state.buffUntil > 0 && Date.now() > state.buffUntil) {
        state.buffUntil = 0;
        document.getElementById('buff-indicator').classList.add('hidden');
    }
    
    checkRaid();
    updateUI();
    saveGame();
}

function calculateHeatReduction() {
    let reduction = 0;
    for (let key in state.inventory.protection) {
        let item = shopData.protection.find(p => p.id === key);
        if (item.type === 'heat') reduction += item.val * (state.inventory.protection[key] || 0);
    }
    return Math.min(0.95, reduction);
}

function getLawTier() {
    let current = LAW_TIERS[0];
    for (let i = LAW_TIERS.length - 1; i >= 0; i--) {
        if (state.totalEarned >= LAW_TIERS[i].threshold) {
            current = LAW_TIERS[i];
            break;
        }
    }
    return current;
}

// --- ADS SYSTEM ---
function watchAd() {
    window.open("https://arwf.org/4/19f75ca2f23adeb51976ee9cf091d542", "_blank");
    let adOverlay = document.getElementById('ad-overlay');
    let timerEl = document.getElementById('ad-timer');
    adOverlay.style.display = 'flex';
    let timeLeft = 5;
    
    let interval = setInterval(() => {
        timeLeft--;
        timerEl.innerText = timeLeft;
        if (timeLeft <= 0) {
            clearInterval(interval);
            adOverlay.style.display = 'none';
            
            // Apply Buff: 2x for 5 minutes
            state.buffUntil = Date.now() + (5 * 60 * 1000);
            document.getElementById('buff-indicator').classList.remove('hidden');
            alert("2X INCOME ACTIVE FOR 5 MINUTES!");
        }
    }, 1000);
}

// --- RAID SYSTEM ---
function checkRaid() {
    if (state.heat >= 100) triggerRaid();
}

function triggerRaid() {
    let tier = getLawTier();
    document.getElementById('raid-overlay').style.display = 'flex';
    document.getElementById('raid-title').innerText = `${tier.name} RAID`;
    document.getElementById('raid-title').style.color = tier.color;
    
    let vpnProtection = 0;
    for (let key in state.inventory.protection) {
        let item = shopData.protection.find(v => v.id === key);
        if (item.type === 'vpn' && state.inventory.protection[key] > 0) {
            vpnProtection = Math.max(vpnProtection, item.val);
        }
    }

    let lost = Math.floor(state.crypto * (1 - vpnProtection));
    let kept = state.crypto - lost;

    document.getElementById('raid-text').innerHTML = `The ${tier.name} seized all your hardware and ${lost.toLocaleString()} ₡.<br><br>Your Security protected ${kept.toLocaleString()} ₡.<br>Your Bank is safe.`;
    
    state.crypto = kept;
    state.heat = 0;
    state.inventory.hardware = {};
    state.inventory.software = {};
    state.inventory.protection = {}; 
    
    recalculateStats();
    updateUI();
    renderShop();
    saveGame();
}

function endRaid() {
    document.getElementById('raid-overlay').style.display = 'none';
}

// --- BOTS & LEADERBOARD ---
function generateBots() {
    const names = ["gh0st", "NullByte", "Zer0Day", "Cipher", "Vortex", "Neon_Raider", "D4rkw3b", "Phantom", "Overlord", "Synthetix", "Rootkit", "Kernel_Panic", "Syn4pse", "Bl4ck_H4t", "Proxy", "Daemon", "Payload", "Sn1per", "Trojan", "Worm"];
    const baseCrypto = state.totalEarned > 0 ? state.totalEarned : 1000;

    bots = names.map(name => {
        return {
            name: name,
            crypto: Math.floor(Math.random() * (baseCrypto * 0.8) + (baseCrypto * 0.1)),
            speed: Math.random() * 100 + 10
        };
    });
}

function tickBots() {
    bots.forEach(bot => {
        bot.crypto += Math.floor(bot.speed * (1 + state.totalEarned / 500000));
    });
    if (document.getElementById('tab-leaderboard').classList.contains('active')) renderLeaderboard();
}

function botRaidEvent() {
    let sorted = [...bots].sort((a,b) => b.crypto - a.crypto);
    let topBots = sorted.slice(0, 10);
    let victim = topBots[Math.floor(Math.random() * topBots.length)];
    
    if (victim && victim.crypto > 10000) {
        let lost = Math.floor(victim.crypto * 0.9);
        victim.crypto -= lost;
        victim.speed = Math.random() * 50 + 5;
        
        let agency = "FBI";
        if (victim.crypto > 1000000000) agency = "UN Cyber Command";
        else if (victim.crypto > 100000000) agency = "NSA";
        else if (victim.crypto > 10000000) agency = "CBI";

        addFeed(`<span class="name">${victim.name}</span> was raided by ${agency}! Lost ${lost.toLocaleString()} ₡.`);
    }
}

// --- UI ---
function updateUI() {
    document.getElementById('hud-crypto').innerText = `${Math.floor(state.crypto).toLocaleString()} ₡`;
    document.getElementById('hud-bank').innerText = `${Math.floor(state.bank).toLocaleString()} ₡`;
    
    let fill = document.getElementById('hud-heat-fill');
    fill.style.width = `${Math.min(100, state.heat)}%`;
    document.getElementById('hud-heat-text').innerText = `${Math.floor(state.heat)}%`;
    
    if (state.heat > 80) fill.style.background = 'var(--danger)';
    else if (state.heat > 50) fill.style.background = 'var(--gold)';
    else fill.style.background = 'var(--cyan)';

    let tier = getLawTier();
    let lawEl = document.getElementById('hud-law');
    lawEl.innerText = tier.name;
    lawEl.style.color = tier.color;
    
    document.getElementById('stat-power').innerText = `${state.clickPower.toLocaleString()}x`;
    document.getElementById('stat-auto').innerText = `${state.autoIncome.toLocaleString()}/s`;
}

function switchTab(tab) {
    document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
    document.querySelectorAll('.nav-btn').forEach(b => b.classList.remove('active'));
    document.getElementById(`tab-${tab}`).classList.add('active');
    event.target.classList.add('active');
    
    if (tab === 'leaderboard') renderLeaderboard();
}

function switchShopTab(tab) {
    currentShopTab = tab;
    document.querySelectorAll('.s-btn').forEach(t => t.classList.remove('active'));
    event.target.classList.add('active');
    renderShop();
}

function renderShop() {
    const list = document.getElementById('shop-list');
    list.innerHTML = '';
    
    if (currentShopTab === 'bank' && state.bankCapacity > 0) {
        let controls = document.createElement('div');
        controls.style.cssText = "display:flex; gap:10px; margin-bottom:15px;";
        controls.innerHTML = `
            <button class="buy-btn" style="flex:1; border-color: var(--cyan);" onclick="depositBank()">DEPOSIT</button>
            <button class="buy-btn" style="flex:1; border-color: var(--gold); color: var(--gold);" onclick="withdrawBank()">WITHDRAW</button>
        `;
        list.appendChild(controls);
    }

    shopData[currentShopTab].forEach(item => {
        let owned = state.inventory[currentShopTab][item.id] || 0;
        let cost = Math.floor(item.baseCost * Math.pow(item.scale, owned));
        
        if (currentShopTab === 'bank' && item.id !== 'bank1' && !state.inventory.bank['bank1']) return;
        if (currentShopTab === 'bank' && item.id === 'bank1' && owned > 0) return;

        let div = document.createElement('div');
        div.className = 'item';
        div.innerHTML = `
            <div class="item-info">
                <h3>${item.name} ${owned > 0 ? `<span style="color:var(--pink)">(x${owned})</span>` : ''}</h3>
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
        state.inventory[category][id] = (category === 'bank') ? 1 : owned + 1;
        recalculateStats();
        updateUI();
        saveGame();
    }
}

function recalculateStats() {
    state.clickPower = 10; // Base power
    state.autoIncome = 0;
    state.bankCapacity = 0;
    
    for (let key in state.inventory.hardware) {
        let item = shopData.hardware.find(h => h.id === key);
        state.clickPower += item.val * (state.inventory.hardware[key] || 0);
    }
    for (let key in state.inventory.software) {
        let item = shopData.software.find(s => s.id === key);
        state.autoIncome += item.val * (state.inventory.software[key] || 0);
    }
    for (let key in state.inventory.bank) {
        let item = shopData.bank.find(b => b.id === key);
        if (state.inventory.bank[key] > 0) state.bankCapacity = Math.max(state.bankCapacity, item.val);
    }
}

function depositBank() {
    let amount = prompt(`Deposit amount (Max: ${Math.floor(state.crypto)}):`);
    if (!amount) return;
    amount = Math.floor(Number(amount));
    if (amount > 0 && amount <= state.crypto && state.bank + amount <= state.bankCapacity) {
        state.crypto -= amount;
        state.bank += amount;
        updateUI(); saveGame();
    } else alert("Invalid or exceeds capacity.");
}

function withdrawBank() {
    let amount = prompt(`Withdraw amount (Max: ${Math.floor(state.bank)}):`);
    if (!amount) return;
    amount = Math.floor(Number(amount));
    if (amount > 0 && amount <= state.bank) {
        state.bank -= amount;
        state.crypto += amount;
        updateUI(); saveGame();
    }
}

function renderLeaderboard() {
    const list = document.getElementById('leaderboard-list');
    list.innerHTML = '';
    
    let allPlayers = [...bots, { name: currentUser.toUpperCase() || "YOU", crypto: state.totalEarned, player: true }];
    allPlayers.sort((a, b) => b.crypto - a.crypto);
    
    allPlayers.slice(0, 50).forEach((p, index) => {
        let div = document.createElement('div');
        div.className = `lb-item ${p.player ? 'player' : ''}`;
        div.innerHTML = `
            <div class="lb-rank">#${index + 1}</div>
            <div class="lb-name">${p.name}</div>
            <div class="lb-score">${Math.floor(p.crypto).toLocaleString()} ₡</div>
        `;
        list.appendChild(div);
    });
}

function spawnFloatText(x, y, amount) {
    const el = document.createElement('div');
    el.className = 'floating-text';
    el.innerText = `+${amount} ₡`;
    el.style.left = `${x}px`; el.style.top = `${y}px`;
    document.body.appendChild(el);
    setTimeout(() => el.remove(), 800);
}

function addFeed(text) {
    const feed = document.getElementById('live-feed');
    let div = document.createElement('div');
    div.className = 'feed-item';
    div.innerHTML = text;
    feed.prepend(div);
    if (feed.children.length > 20) feed.lastChild.remove();
}

// --- SAVE / LOAD ---
function saveGame() {
    if(!currentUser) return;
    localStorage.setItem(`cyber_save_${currentUser}`, JSON.stringify(state));
         }
