let state = {
    crypto: 0,
    bank: 0,
    totalEarned: 0,
    heat: 0,
    professionalism: 0,
    clickPower: 1,
    autoIncome: 0,
    bankCapacity: 0,
    inventory: { hardware: {}, software: {}, protection: {}, bank: {} },
    storyStep: 0,
    lawLevel: "NO THREAT"
};

let bots = [];
let currentShopTab = 'hardware';
let storyMissions = [
    { title: "Script Kiddie", desc: "Earn your first 10,000 ₡.", req: () => state.totalEarned >= 10000, reward: () => { state.crypto += 5000; addFeed("You completed the Script Kiddie contract."); } },
    { title: "The Botnet", desc: "Buy an Auto-Script and a Botnet Controller.", req: () => (state.inventory.software['script'] > 0 && state.inventory.software['botnet'] > 0), reward: () => { state.crypto += 50000; addFeed("Syndicate promoted you. +50,000 ₡."); } },
    { title: "Hide the Money", desc: "Unlock the Cayman Account and deposit 100,000 ₡.", req: () => (state.inventory.bank['bank1'] > 0 && state.bank >= 100000), reward: () => { state.professionalism += 10; addFeed("Professionalism increased. The cops can't track you as easily."); } },
    { title: "The Millionaire", desc: "Reach 1,000,000 ₡ earned. The FBI is watching.", req: () => state.totalEarned >= 1000000, reward: () => { state.crypto += 250000; addFeed("FBI has flagged your IP. Heat generation is now active."); } },
    { title: "Military Grade", desc: "Buy the Military-Grade VPN.", req: () => state.inventory.protection['vpn2'] > 0, reward: () => { state.professionalism += 25; addFeed("You are now untraceable by standard agencies."); } },
    { title: "The CBI Threat", desc: "Reach 5,000,000 ₡ earned.", req: () => state.totalEarned >= 5000000, reward: () => { state.crypto += 1000000; addFeed("The CBI has taken over your case. Extremely high risk of raid."); } },
    { title: "Rogue AI", desc: "Build the Rogue AI.", req: () => state.inventory.software['ai'] > 0, reward: () => { state.professionalism += 50; addFeed("Your network is self-sustaining."); } },
    { title: "Fake Your Death", desc: "Reach 100,000,000 ₡ earned.", req: () => state.totalEarned >= 100000000, reward: () => { addFeed("You have beaten the Syndicate storyline."); } }
];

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
        { id: 'bank1', name: 'Cayman Account', desc: 'Unlocks Bank. Safe from raids.', baseCost: 50000, scale: 1.0, type: 'bank', val: 100000 },
        { id: 'bank2', name: 'Swiss Vault', desc: 'Increase Bank Cap to 1M', baseCost: 500000, scale: 1.0, type: 'bank', val: 1000000 },
        { id: 'bank3', name: 'Offshore Shell', desc: 'Increase Bank Cap to 10M', baseCost: 5000000, scale: 1.0, type: 'bank', val: 10000000 }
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
    setInterval(botRaidEvent, 15000);
    saveGame();
}

// --- FLOATING TEXT & FEED ---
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
    let earned = Math.floor(state.clickPower * (1 + state.professionalism / 100));
    state.crypto += earned;
    state.totalEarned += earned;
    
    let x = e ? e.clientX : window.innerWidth / 2;
    let y = e ? e.clientY : window.innerHeight / 2;
    spawnFloatText(x, y, earned);

    // HEAT LOGIC: Only starts generating after 1M total earned
    if (state.totalEarned > 1000000) {
        let heatReduction = calculateHeatReduction();
        // Base heat scales with wealth. Professionalism reduces it.
        let baseHeat = 0.5 + (state.totalEarned / 5000000);
        let heatGained = baseHeat * (1 - heatReduction) * (1 - (state.professionalism / 200));
        state.heat += Math.max(0.1, heatGained);
    }
    
    checkRaid();
    checkStory();
    updateUI();
}

function gameTick() {
    let earned = Math.floor(state.autoIncome * (1 + state.professionalism / 100));
    if (earned > 0) {
        state.crypto += earned;
        state.totalEarned += earned;
        
        if (state.totalEarned > 1000000) {
            let heatReduction = calculateHeatReduction();
            let baseHeat = 0.2 + (state.totalEarned / 5000000);
            state.heat += baseHeat * (1 - heatReduction) * (1 - (state.professionalism / 200));
        }
    }
    
    // Heat decay
    if (state.heat > 0) state.heat -= 0.5; 
    
    checkRaid();
    checkStory();
    updateUI();
    saveGame();
}

function calculateHeatReduction() {
    let reduction = 0;
    for (let key in state.inventory.protection) {
        let item = shopData.protection.find(p => p.id === key);
        if (item.type === 'heat') reduction += item.val * (state.inventory.protection[key] || 0);
    }
    return Math.min(0.90, reduction);
}

// --- LAW ENFORCEMENT TIERS ---
function updateLawStatus() {
    if (state.totalEarned >= 5000000) {
        state.lawLevel = "CBI";
        document.getElementById('hud-law').className = 'value';
        document.getElementById('hud-law').style.color = 'var(--danger)';
        document.getElementById('hud-heat-desc').innerText = "CBI TRACKING ACTIVE";
    } else if (state.totalEarned >= 1000000) {
        state.lawLevel = "FBI";
        document.getElementById('hud-law').className = 'value';
        document.getElementById('hud-law').style.color = 'var(--gold)';
        document.getElementById('hud-heat-desc').innerText = "FBI SURVEILLANCE";
    } else {
        state.lawLevel = "POLICE";
        document.getElementById('hud-law').className = 'value cyan';
        document.getElementById('hud-heat-desc').innerText = "LOCAL POLICE ONLY";
    }
    document.getElementById('hud-law').innerText = state.lawLevel;
}

// --- RAID SYSTEM ---
function checkRaid() {
    if (state.heat >= 100) triggerRaid();
}

function triggerRaid() {
    document.getElementById('raid-overlay').style.display = 'flex';
    document.getElementById('raid-title').innerText = `${state.lawLevel} RAID`;
    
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
    const names = ["gh0st", "NullByte", "Zer0Day", "Cipher", "Vortex", "Neon_Raider", "D4rkw3b", "Phantom", "Overlord", "Synthetix", "Rootkit", "Kernel_Panic", "Syn4pse", "Bl4ck_H4t", "Proxy", "Daemon", "Payload", "Sn1per", "Trojan", "Worm", "Hydra", "Spectre", "Mirai", "Cobalt", "Blackout", "Glitch", "Rogue", "Viper", "Havoc", "CryptoKing", "ZeroCool", "AcidBurn", "CrashOverride", "LordNikon", "CerealKiller", "PhantomPhreak", "Joey", "Mentor", "ThePlague", "Thrax"];
    const baseCrypto = state.totalEarned > 0 ? state.totalEarned : 1000;

    bots = names.map(name => {
        return {
            name: name,
            crypto: Math.floor(Math.random() * (baseCrypto * 0.5) + (baseCrypto * 0.1)),
            speed: Math.random() * 50 + 10
        };
    });
}

function tickBots() {
    bots.forEach(bot => {
        bot.crypto += Math.floor(bot.speed * (1 + state.totalEarned / 1000000));
    });
    if (document.getElementById('tab-leaderboard').classList.contains('active')) renderLeaderboard();
}

function botRaidEvent() {
    // Pick a random top 10 bot and raid them
    let sorted = [...bots].sort((a,b) => b.crypto - a.crypto);
    let topBots = sorted.slice(0, 10);
    let victim = topBots[Math.floor(Math.random() * topBots.length)];
    
    if (victim && victim.crypto > 10000) {
        let lost = Math.floor(victim.crypto * 0.8);
        victim.crypto -= lost;
        victim.speed = Math.random() * 20 + 5; // Reset speed after raid
        
        let agencies = ["FBI", "CBI", "Interpol", "NSA"];
        let agency = agencies[Math.floor(Math.random() * agencies.length)];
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
function renderStory() {
    const list = document.getElementById('story-list');
    list.innerHTML = '';
    
    storyMissions.forEach((m, i) => {
        let div = document.createElement('div');
        div.className = `story-item ${i === state.storyStep ? 'active' : i < state.storyStep ? 'completed' : ''}`;
        
        let status = i < state.storyStep ? "✅ COMPLETED" : i === state.storyStep ? "▶ ACTIVE CONTRACT" : "🔒 LOCKED";
        
        div.innerHTML = `
            <h3>${i + 1}. ${m.title} <span style="float:right; font-size:10px;">${status}</span></h3>
            <p>${m.desc}</p>
            ${i === state.storyStep ? `<div class="req">In Progress...</div>` : ''}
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

    document.getElementById('stat-power').innerText = `${state.clickPower}x`;
    document.getElementById('stat-prof').innerText = `${state.professionalism}%`;

    updateLawStatus();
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
function saveGame() { localStorage.setItem('cyber_syndicate_v3', JSON.stringify(state)); }
function loadGame() {
    let saved = localStorage.getItem('cyber_syndicate_v3');
    if (saved) {
        state = JSON.parse(saved);
        recalculateStats();
    }
}

init();
