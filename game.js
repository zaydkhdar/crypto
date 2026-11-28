let state = {
    crypto: 0,
    bank: 0,
    heat: 0,
    totalEarned: 0,
    clicks: 0,
    clickPower: 1,
    autoIncome: 0,
    explosionMultiplier: 1,
    rebirths: 0,
    bankCapacity: 0,
    inventory: { hardware: {}, software: {}, protection: {}, bank: {} }
};

let bots = [];
let currentShopTab = 'hardware';
let unreadEmails = 0;

const shopData = {
    hardware: [
        { id: 'cpu', name: 'Overclocked CPU', desc: '+1 ₡/click', baseCost: 25, scale: 1.15, type: 'click', val: 1 },
        { id: 'gpu', name: 'Quantum GPU', desc: '+5 ₡/click', baseCost: 250, scale: 1.18, type: 'click', val: 5 },
        { id: 'rack', name: 'Server Rack', desc: '+50 ₡/click', baseCost: 5000, scale: 1.20, type: 'click', val: 50 },
        { id: 'quantum', name: 'Quantum Computer', desc: '+500 ₡/click', baseCost: 100000, scale: 1.25, type: 'click', val: 500 }
    ],
    software: [
        { id: 'script', name: 'Auto-Script', desc: '+2 ₡/sec', baseCost: 150, scale: 1.15, type: 'auto', val: 2 },
        { id: 'botnet', name: 'Botnet Controller', desc: '+20 ₡/sec', baseCost: 2500, scale: 1.18, type: 'auto', val: 20 },
        { id: 'worm', name: 'Self-Replicating Worm', desc: '+250 ₡/sec', baseCost: 50000, scale: 1.20, type: 'auto', val: 250 },
        { id: 'ai', name: 'Rogue AI', desc: '+5,000 ₡/sec', baseCost: 1000000, scale: 1.25, type: 'auto', val: 5000 }
    ],
    protection: [
        { id: 'proxy1', name: 'Residential Proxies', desc: '-10% Heat Gen', baseCost: 1000, scale: 1.5, type: 'heat', val: 0.10 },
        { id: 'proxy2', name: 'Botnet Rotator', desc: '-30% Heat Gen', baseCost: 25000, scale: 1.6, type: 'heat', val: 0.30 },
        { id: 'vpn1', name: 'Offshore VPN', desc: 'Keep 25% Wallet on Raid', baseCost: 5000, scale: 1.5, type: 'vpn', val: 0.25 },
        { id: 'vpn2', name: 'Military-Grade VPN', desc: 'Keep 75% Wallet on Raid', baseCost: 100000, scale: 1.6, type: 'vpn', val: 0.75 }
    ],
    bank: [
        { id: 'bank1', name: 'Cayman Account', desc: 'Unlocks Bank (Safe from raids)', baseCost: 50000, scale: 1.0, type: 'bank', val: 500000 },
        { id: 'bank2', name: 'Swiss Vault', desc: 'Increase Bank Cap to 10M', baseCost: 500000, scale: 1.0, type: 'bank', val: 10000000 },
        { id: 'bank3', name: 'Offshore Shell Corp', desc: 'Increase Bank Cap to 100M', baseCost: 5000000, scale: 1.0, type: 'bank', val: 100000000 }
    ]
};

function init() {
    loadGame();
    generateBots();
    updateUI();
    renderShop();
    setInterval(gameTick, 1000);
    setInterval(randomEmailEvent, 60000); // Email every 60s
    addLog("Mainframe connection established.");
}

// --- FLOATING TEXT ---
function spawnFloatText(x, y, amount) {
    const el = document.createElement('div');
    el.className = 'floating-text';
    el.innerText = `+${amount} ₡`;
    el.style.left = `${x}px`;
    el.style.top = `${y}px`;
    document.body.appendChild(el);
    setTimeout(() => el.remove(), 800);
}

// --- CLICKING ---
function doHack(e) {
    let earned = Math.floor(state.clickPower * state.explosionMultiplier);
    state.crypto += earned;
    state.totalEarned += earned;
    state.clicks++;
    
    // Spawn floating text at click location
    let x = e ? e.clientX : window.innerWidth / 2;
    let y = e ? e.clientY : window.innerHeight / 2;
    spawnFloatText(x, y, earned);

    // Heat Generation (Scales with how rich you are. The FBI only cares about big fish)
    let heatReduction = calculateHeatReduction();
    // Base heat is 0.5. Every 10,000 ₡ you earn adds 0.5 heat.
    let heatGained = (0.5 + (state.totalEarned / 10000)) * (1 - heatReduction);
    state.heat += heatGained;
    
    checkRaid();
    updateUI();
}

// --- GAME TICK ---
function gameTick() {
    let earned = Math.floor(state.autoIncome * state.explosionMultiplier);
    if (earned > 0) {
        state.crypto += earned;
        state.totalEarned += earned;
        
        let heatReduction = calculateHeatReduction();
        state.heat += (0.2 + (state.totalEarned / 50000)) * (1 - heatReduction);
    }
    
    tickBots();
    checkRaid();
    updateUI();
    saveGame();
}

// --- LEADERBOARD LOGIC ---
function generateBots() {
    const names = ["gh0st", "NullByte", "Zer0Day", "Cipher", "Vortex", "Neon_Raider", "D4rkw3b", "Phantom", "Overlord", "Synthetix", "Rootkit", "Kernel_Panic", "Syn4pse", "Bl4ck_H4t", "Proxy", "Daemon", "Payload", "Sn1per", "Trojan", "Worm"];
    const baseCrypto = state.totalEarned > 0 ? state.totalEarned : 1000;

    bots = names.map(name => {
        return {
            name: name,
            crypto: Math.floor(Math.random() * (baseCrypto * 0.8) + (baseCrypto * 0.2)),
            speed: Math.random() * 5 + 2 // How fast they gain crypto/sec
        };
    });
}

function tickBots() {
    bots.forEach(bot => {
        // Bots gain crypto based on their speed and the player's multiplier
        bot.crypto += Math.floor(bot.speed * (1 + state.explosionMultiplier));
    });
    renderLeaderboard();
}

// --- RAID ---
function checkRaid() {
    if (state.heat >= 100) triggerRaid();
}

function triggerRaid() {
    document.getElementById('raid-overlay').style.display = 'flex';
    
    let vpnProtection = 0;
    for (let key in state.inventory.protection) {
        let item = shopData.protection.find(v => v.id === key);
        if (item.type === 'vpn' && state.inventory.protection[key] > 0) {
            vpnProtection = Math.max(vpnProtection, item.val);
        }
    }

    let lost = Math.floor(state.crypto * (1 - vpnProtection));
    let kept = state.crypto - lost;

    document.getElementById('raid-text').innerHTML = `They seized all your hardware and ${lost.toLocaleString()} ₡.<br><br>Your VPN protected ${kept.toLocaleString()} ₡.<br>Your Bank is safe.`;
    
    // Wipe stats
    state.crypto = kept;
    state.heat = 0;
    state.inventory.hardware = {};
    state.inventory.software = {};
    state.inventory.protection = {}; // Wipe proxies & VPNs
    recalculateStats();
    
    updateUI();
    renderShop();
}

function endRaid() {
    document.getElementById('raid-overlay').style.display = 'none';
}

// --- CORE MATH ---
function calculateHeatReduction() {
    let reduction = 0;
    for (let key in state.inventory.protection) {
        let item = shopData.protection.find(p => p.id === key);
        if (item.type === 'heat') reduction += item.val;
    }
    return Math.min(0.90, reduction); // Cap at 90% reduction
}

function recalculateStats() {
    state.clickPower = 1;
    state.autoIncome = 0;
    state.bankCapacity = 0;
    
    for (let key in state.inventory.hardware) {
        let item = shopData.hardware.find(h => h.id === key);
        state.clickPower += item.val * state.inventory.hardware[key];
    }
    for (let key in state.inventory.software) {
        let item = shopData.software.find(s => s.id === key);
        state.autoIncome += item.val * state.inventory.software[key];
    }
    for (let key in state.inventory.bank) {
        let item = shopData.bank.find(b => b.id === key);
        if (state.inventory.bank[key] > 0) state.bankCapacity = Math.max(state.bankCapacity, item.val);
    }
}

// --- UI UPDATES ---
function updateUI() {
    document.getElementById('hud-crypto').innerText = `${Math.floor(state.crypto).toLocaleString()} ₡`;
    document.getElementById('hud-bank').innerText = `${Math.floor(state.bank).toLocaleString()} ₡`;
    document.getElementById('hud-income').innerText = `${(state.autoIncome * state.explosionMultiplier).toLocaleString()}/s`;
    
    // Heat UI
    let fill = document.getElementById('hud-heat-fill');
    fill.style.width = `${Math.min(100, state.heat)}%`;
    document.getElementById('hud-heat-text').innerText = `${Math.floor(state.heat)}%`;
    
    if (state.heat > 80) fill.style.background = 'var(--danger)';
    else if (state.heat > 50) fill.style.background = 'var(--gold)';
    else fill.style.background = 'var(--cyan)';

    // Stats bar
    document.getElementById('stat-clicks').innerText = state.clicks.toLocaleString();
    document.getElementById('stat-power').innerText = `${state.clickPower * state.explosionMultiplier}x`;
    
    // Rank calculation
    let myScore = state.totalEarned;
    let rank = 1;
    bots.forEach(b => { if (b.crypto > myScore) rank++; });
    document.getElementById('stat-rank').innerText = `#${rank}`;

    if (document.getElementById('tab-shop').classList.contains('active')) renderShop();
}

// --- NAVIGATION ---
function switchTab(tab) {
    document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
    document.querySelectorAll('.nav-btn').forEach(b => b.classList.remove('active'));
    document.getElementById(`tab-${tab}`).classList.add('active');
    event.target.classList.add('active');
    
    if (tab === 'inbox') {
        unreadEmails = 0;
        document.getElementById('inbox-badge').classList.add('hidden');
    }
    if (tab === 'leaderboard') renderLeaderboard();
}

// --- SHOP ---
function switchShopTab(tab) {
    currentShopTab = tab;
    document.querySelectorAll('.s-btn').forEach(t => t.classList.remove('active'));
    event.target.classList.add('active');
    renderShop();
}

function renderShop() {
    const list = document.getElementById('shop-list');
    list.innerHTML = '';
    
    // Add deposit/withdraw UI for Bank tab
    if (currentShopTab === 'bank' && state.bankCapacity > 0) {
        let controls = document.createElement('div');
        controls.style.cssText = "display:flex; gap:10px; margin-bottom:15px;";
        controls.innerHTML = `
            <button class="buy-btn" style="flex:1; border-color: var(--cyan);" onclick="depositBank()">DEPOSIT</button>
            <button class="buy-btn" style="flex:1; border-color: var(--gold); color: var(--gold);" onclick="withdrawBank()">WITHDRAW</button>
        `;
        list.appendChild(controls);
    }

    let items = shopData[currentShopTab];
    items.forEach(item => {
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

// --- BANK ---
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

// --- LEADERBOARD RENDER ---
function renderLeaderboard() {
    const list = document.getElementById('leaderboard-list');
    list.innerHTML = '';
    
    let allPlayers = [...bots, { name: "YOU", crypto: state.totalEarned, player: true }];
    allPlayers.sort((a, b) => b.crypto - a.crypto);
    
    allPlayers.slice(0, 15).forEach((p, index) => {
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

// --- INBOX ---
function randomEmailEvent() {
    unreadEmails++;
    document.getElementById('inbox-badge').classList.remove('hidden');
    document.getElementById('inbox-badge').innerText = unreadEmails;
}

function spawnEmail() {
    let type = Math.random();
    let container = document.getElementById('inbox-list');
    let div = document.createElement('div');
    
    if (type < 0.4) {
        let fine = Math.floor(state.totalEarned * 0.15) + 500;
        div.className = 'email police';
        div.innerHTML = `
            <h4>FBI CYBER CRIMES</h4>
            <p>We have traced your IP. Pay a fine of ${fine.toLocaleString()} ₡ to avoid immediate raid.</p>
            <div class="email-actions">
                <button class="btn-yes" onclick="payBribe(${fine}, this)">PAY ${fine.toLocaleString()} ₡</button>
                <button class="btn-no" onclick="declineBribe(this)">IGNORE</button>
            </div>
        `;
    } else if (type < 0.8) {
        let reward = Math.floor(state.autoIncome * 60) + 1000;
        div.className = 'email';
        div.innerHTML = `
            <h4>BLACK MARKET CONTRACT</h4>
            <p>We need your botnet for a DDoS. We'll pay ${reward.toLocaleString()} ₡. It will generate heat.</p>
            <div class="email-actions">
                <button class="btn-yes" onclick="doCollab(${reward}, 15, this)">ACCEPT</button>
                <button class="btn-no" onclick="this.parentElement.parentElement.remove()">DECLINE</button>
            </div>
        `;
    } else {
        div.className = 'email scam';
        div.innerHTML = `
            <h4>FREE CRYPTO GENERATOR</h4>
            <p>Claim 1,000,000 ₡! Just pay 500 ₡ gas fee.</p>
            <div class="email-actions">
                <button class="btn-no" onclick="fallForScam(this)">CLAIM</button>
            </div>
        `;
    }
    container.prepend(div);
}

function payBribe(amount, btn) {
    if (state.crypto >= amount) {
        state.crypto -= amount;
        state.heat = Math.max(0, state.heat - 100);
        btn.parentElement.parentElement.remove();
        updateUI();
    } else alert("Not enough Crypto! Prepare for raid.");
}

function declineBribe(btn) {
    state.heat = 100; checkRaid(); btn.parentElement.parentElement.remove();
}

function doCollab(reward, heat, btn) {
    state.crypto += reward; state.totalEarned += reward; state.heat += heat;
    btn.parentElement.parentElement.remove(); updateUI(); checkRaid();
}

function fallForScam(btn) {
    state.crypto = Math.max(0, state.crypto - 500);
    alert("It was a scam. You lost 500 ₡.");
    btn.parentElement.parentElement.remove(); updateUI();
}

// --- SAVE / LOAD ---
function saveGame() { localStorage.setItem('cyber_syndicate_v2', JSON.stringify(state)); }
function loadGame() {
    let saved = localStorage.getItem('cyber_syndicate_v2');
    if (saved) {
        state = JSON.parse(saved);
        recalculateStats();
    }
}

init();
