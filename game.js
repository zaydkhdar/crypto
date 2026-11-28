let state = {
    crypto: 0,
    bank: 0,
    totalEarned: 0,
    heat: 0,
    clickPower: 1,
    autoIncome: 0,
    bankCapacity: 0,
    inventory: { hardware: {}, software: {}, protection: {}, bank: {} },
    storyStep: 0,
    lawLevel: "LOCAL POLICE"
};

let bots = [];
let currentShopTab = 'hardware';
let lastActionTime = Date.now();

// --- LAW ENFORCEMENT TIERS ---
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

// --- SCALED SHOP DATA ---
const shopData = {
    hardware: [
        { id: 'cpu', name: 'Overclocked CPU', desc: '+1 ₡/click', baseCost: 15, scale: 1.15, type: 'click', val: 1 },
        { id: 'gpu', name: 'Quantum GPU', desc: '+10 ₡/click', baseCost: 150, scale: 1.18, type: 'click', val: 10 },
        { id: 'rack', name: 'Server Rack', desc: '+100 ₡/click', baseCost: 2500, scale: 1.20, type: 'click', val: 100 },
        { id: 'quantum', name: 'Quantum Computer', desc: '+1,500 ₡/click', baseCost: 50000, scale: 1.25, type: 'click', val: 1500 },
        { id: 'mainframe', name: 'Sentient Mainframe', desc: '+25,000 ₡/click', baseCost: 1000000, scale: 1.30, type: 'click', val: 25000 },
        { id: 'dyson', name: 'Dyson Sphere Node', desc: '+500,000 ₡/click', baseCost: 50000000, scale: 1.35, type: 'click', val: 500000 }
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

function init() {
    loadGame();
    generateBots();
    updateUI();
    renderShop();
    renderStory();
    setInterval(gameTick, 1000);
    setInterval(tickBots, 2000);
    setInterval(botRaidEvent, 10000);
    addFeed("Connection established. Watch your heat.");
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
    div.innerHTML = `> ${text}`;
    feed.prepend(div);
    if (feed.children.length > 20) feed.lastChild.remove();
}

// --- CLICKING & LOGIC ---
function doHack(e) {
    let earned = Math.floor(state.clickPower);
    state.crypto += earned;
    state.totalEarned += earned;
    lastActionTime = Date.now();
    
    let x = e ? e.clientX : window.innerWidth / 2;
    let y = e ? e.clientY : window.innerHeight / 2;
    spawnFloatText(x, y, earned);

    // HEAT LOGIC (Scales with current wealth and click power)
    let heatReduction = calculateHeatReduction();
    let currentTier = getLawTier();
    // Base heat increases based on how powerful your click is
    let baseHeat = (1 + (state.clickPower / 100)) * currentTier.heatMult;
    let heatGained = baseHeat * (1 - heatReduction);
    
    state.heat += heatGained;
    
    checkRaid();
    checkStory();
    updateUI();
}

function gameTick() {
    let earned = Math.floor(state.autoIncome);
    if (earned > 0) {
        state.crypto += earned;
        state.totalEarned += earned;
        
        let heatReduction = calculateHeatReduction();
        let currentTier = getLawTier();
        let baseHeat = (0.5 + (state.autoIncome / 1000)) * currentTier.heatMult;
        state.heat += baseHeat * (1 - heatReduction);
    }
    
    // HEAT DECAY: If you stop hacking, heat drops.
    let timeSinceAction = (Date.now() - lastActionTime) / 1000;
    if (timeSinceAction > 2 && state.heat > 0) {
        state.heat -= (0.5 + (state.heat * 0.01)); // Decays faster at high heat
        if (state.heat < 0) state.heat = 0;
    }
    
    checkRaid();
    checkStory();
    updateUI();
    saveGame();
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

function calculateHeatReduction() {
    let reduction = 0;
    for (let key in state.inventory.protection) {
        let item = shopData.protection.find(p => p.id === key);
        if (item.type === 'heat') reduction += item.val * (state.inventory.protection[key] || 0);
    }
    return Math.min(0.95, reduction); // Cap at 95%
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
    // They take your proxies, but if you have a high VPN, maybe you keep some? No, they take it all.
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
    const names = ["gh0st", "NullByte", "Zer0Day", "Cipher", "Vortex", "Neon_Raider", "D4rkw3b", "Phantom", "Overlord", "Synthetix", "Rootkit", "Kernel_Panic", "Syn4pse", "Bl4ck_H4t", "Proxy", "Daemon", "Payload", "Sn1per", "Trojan", "Worm", "Hydra", "Spectre", "Mirai", "Cobalt", "Blackout", "Glitch", "Rogue", "Viper", "Havoc", "CryptoKing", "ZeroCool", "AcidBurn", "CrashOverride", "LordNikon", "CerealKiller", "PhantomPhreak", "Joey", "Mentor", "ThePlague", "Thrax"];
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
        victim.speed = Math.random() * 50 + 5; // Reset speed after raid
        
        let agencies = ["FBI", "CIA", "CBI", "Interpol", "NSA", "UN Cyber Command"];
        // Pick agency based on victim wealth
        let agency = agencies[0];
        if (victim.crypto > 1000000000) agency = agencies[5];
        else if (victim.crypto > 100000000) agency = agencies[4];
        else if (victim.crypto > 10000000) agency = agencies[3];
        else if (victim.crypto > 1000000) agency = agencies[2];

        addFeed(`<span class="name">${victim.name}</span> was raided by ${agency}! Lost ${lost.toLocaleString()} ₡.`);
    }
}

function renderLeaderboard() {
    const list = document.getElementById('leaderboard-list');
    list.innerHTML = '';
    
    let allPlayers = [...bots, { name: "YOU", crypto: state.totalEarned, player: true }];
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

// --- STORY MODE ---
let storyMissions = [
    { title: "Script Kiddie", desc: "Earn your first 10,000 ₡.", req: () => state.totalEarned >= 10000, reward: () => { state.crypto += 5000; addFeed("Completed: Script Kiddie. +5,000 ₡"); } },
    { title: "The Botnet", desc: "Buy an Auto-Script and a Botnet Controller.", req: () => (state.inventory.software['script'] > 0 && state.inventory.software['botnet'] > 0), reward: () => { state.crypto += 50000; addFeed("Completed: The Botnet. +50,000 ₡"); } },
    { title: "Hide the Money", desc: "Unlock the Cayman Account and deposit 100,000 ₡.", req: () => (state.inventory.bank['bank1'] > 0 && state.bank >= 100000), reward: () => { state.crypto += 250000; addFeed("Completed: Hide the Money. +250,000 ₡"); } },
    { title: "The Millionaire", desc: "Reach 1,000,000 ₡ earned. The FBI is watching.", req: () => state.totalEarned >= 1000000, reward: () => { state.crypto += 500000; addFeed("Completed: The Millionaire. +500,000 ₡"); } },
    { title: "Military Grade", desc: "Buy the Military-Grade VPN.", req: () => state.inventory.protection['vpn2'] > 0, reward: () => { state.crypto += 2000000; addFeed("Completed: Military Grade. +2,000,000 ₡"); } },
    { title: "The CBI Threat", desc: "Reach 100,000,000 ₡ earned.", req: () => state.totalEarned >= 100000000, reward: () => { state.crypto += 50000000; addFeed("Completed: The CBI Threat. +50,000,000 ₡"); } },
    { title: "Rogue AI", desc: "Build the Rogue AI.", req: () => state.inventory.software['ai'] > 0, reward: () => { state.crypto += 10000000; addFeed("Completed: Rogue AI. +10,000,000 ₡"); } },
    { title: "God Mode", desc: "Reach 1,000,000,000 ₡ earned.", req: () => state.totalEarned >= 1000000000, reward: () => { addFeed("You have beaten the Syndicate storyline."); } }
];

function renderStory() {
    const list = document.getElementById('story-list');
    list.innerHTML = '';
    
    storyMissions.forEach((m, i) => {
        let div = document.createElement('div');
        div.className = `story-item ${i === state.storyStep ? 'active' : i < state.storyStep ? 'completed' : ''}`;
        let status = i < state.storyStep ? "✅ COMPLETED" : i === state.storyStep ? "▶ ACTIVE" : "🔒 LOCKED";
        div.innerHTML = `
            <h3>${i + 1}. ${m.title} <span style="float:right; font-size:10px;">${status}</span></h3>
            <p>${m.desc}</p>
        `;
        list.appendChild(div);
    });
}

function checkStory() {
    if (state.storyStep >= storyMissions.length) return;
    let currentMission = storyMissions[state.storyStep];
    if (currentMission.req()) {
        currentMission.reward();
        state.storyStep++;
        renderStory();
        saveGame();
    }
}

// --- UI & SHOP ---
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

    if (document.getElementById('tab-shop').classList.contains('active')) renderShop();
}

function switchTab(tab) {
    document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
    document.querySelectorAll('.nav-btn').forEach(b => b.classList.remove('active'));
    document.getElementById(`tab-${tab}`).classList.add('active');
    event.target.classList.add('active');
    
    if (tab === 'leaderboard') renderLeaderboard();
    if (tab === 'story') renderStory();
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

// --- SAVE / LOAD ---
function saveGame() { localStorage.setItem('cyber_syndicate_v4', JSON.stringify(state)); }
function loadGame() {
    let saved = localStorage.getItem('cyber_syndicate_v4');
    if (saved) {
        state = JSON.parse(saved);
        recalculateStats();
    }
}

init();
