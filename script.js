// ==========================================
// AUDIO SYNTHESIZER (Web Audio API)
// ==========================================
const SoundEffects = {
    ctx: null,

    init() {
        // Init context on first user interaction
        if (!this.ctx) {
            this.ctx = new (window.AudioContext || window.webkitAudioContext)();
        }
    },

    play(type) {
        this.init();
        if (!this.ctx) return;

        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.connect(gain);
        gain.connect(this.ctx.destination);

        const now = this.ctx.currentTime;

        switch (type) {
            case 'click':
                osc.type = 'sine';
                osc.frequency.setValueAtTime(400, now);
                osc.frequency.exponentialRampToValueAtTime(800, now + 0.05);
                gain.gain.setValueAtTime(0.1, now);
                gain.gain.linearRampToValueAtTime(0, now + 0.05);
                osc.start(now); osc.stop(now + 0.05);
                break;
            case 'hit':
                osc.type = 'triangle';
                osc.frequency.setValueAtTime(300, now);
                osc.frequency.exponentialRampToValueAtTime(150, now + 0.1);
                gain.gain.setValueAtTime(0.3, now);
                gain.gain.linearRampToValueAtTime(0, now + 0.1);
                osc.start(now); osc.stop(now + 0.1);
                break;
            case 'miss':
                osc.type = 'sine';
                osc.frequency.setValueAtTime(200, now);
                osc.frequency.linearRampToValueAtTime(100, now + 0.15);
                gain.gain.setValueAtTime(0.2, now);
                gain.gain.linearRampToValueAtTime(0, now + 0.15);
                osc.start(now); osc.stop(now + 0.15);
                break;
            case 'golden':
                osc.type = 'sine';
                osc.frequency.setValueAtTime(587.33, now); // D5
                osc.frequency.setValueAtTime(880, now + 0.08); // A5
                gain.gain.setValueAtTime(0.2, now);
                gain.gain.linearRampToValueAtTime(0, now + 0.2);
                osc.start(now); osc.stop(now + 0.2);
                break;
            case 'diamond':
                osc.type = 'sine';
                osc.frequency.setValueAtTime(987.77, now); // B5
                osc.frequency.setValueAtTime(1318.51, now + 0.06); // E6
                gain.gain.setValueAtTime(0.2, now);
                gain.gain.linearRampToValueAtTime(0, now + 0.25);
                osc.start(now); osc.stop(now + 0.25);
                break;
            case 'bomb':
                osc.type = 'sawtooth';
                osc.frequency.setValueAtTime(100, now);
                osc.frequency.linearRampToValueAtTime(40, now + 0.3);
                gain.gain.setValueAtTime(0.4, now);
                gain.gain.linearRampToValueAtTime(0, now + 0.3);
                osc.start(now); osc.stop(now + 0.3);
                break;
            case 'combo':
                osc.type = 'sine';
                osc.frequency.setValueAtTime(523.25, now); // C5
                osc.frequency.exponentialRampToValueAtTime(1046.50, now + 0.15); // C6
                gain.gain.setValueAtTime(0.2, now);
                gain.gain.linearRampToValueAtTime(0, now + 0.15);
                osc.start(now); osc.stop(now + 0.15);
                break;
            case 'gameover':
                osc.type = 'sawtooth';
                osc.frequency.setValueAtTime(300, now);
                osc.frequency.linearRampToValueAtTime(150, now + 0.5);
                gain.gain.setValueAtTime(0.3, now);
                gain.gain.linearRampToValueAtTime(0, now + 0.5);
                osc.start(now); osc.stop(now + 0.5);
                break;
        }
    }
};

// ==========================================
// PARTICLE ENGINE (2D Canvas)
// ==========================================
class ParticleSystem {
    constructor() {
        this.canvas = document.getElementById('particleCanvas');
        this.ctx = this.canvas.getContext('2d');
        this.particles = [];
        this.resize();
        window.addEventListener('resize', () => this.resize());
    }

    resize() {
        this.canvas.width = window.innerWidth;
        this.canvas.height = window.innerHeight;
    }

    spawn(x, y, color, count = 10, speed = 5, size = 4) {
        for (let i = 0; i < count; i++) {
            const angle = Math.random() * Math.PI * 2;
            const velocity = Math.random() * speed + 2;
            this.particles.push({
                x, y,
                vx: Math.cos(angle) * velocity,
                vy: Math.sin(angle) * velocity,
                alpha: 1,
                color,
                size: Math.random() * size + 2,
                decay: Math.random() * 0.02 + 0.015
            });
        }
    }

    spawnConfetti() {
        for (let i = 0; i < 100; i++) {
            const colors = ['#00f0ff', '#bd00ff', '#ff007c', '#ffd700'];
            this.particles.push({
                x: Math.random() * this.canvas.width,
                y: -10,
                vx: Math.random() * 4 - 2,
                vy: Math.random() * 5 + 3,
                alpha: 1,
                color: colors[Math.floor(Math.random() * colors.length)],
                size: Math.random() * 6 + 4,
                decay: 0.005
            });
        }
    }

    update() {
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        for (let i = this.particles.length - 1; i >= 0; i--) {
            const p = this.particles[i];
            p.x += p.vx;
            p.y += p.vy;
            p.alpha -= p.decay;

            if (p.alpha <= 0) {
                this.particles.splice(i, 1);
                continue;
            }

            this.ctx.save();
            this.ctx.globalAlpha = p.alpha;
            this.ctx.fillStyle = p.color;
            this.ctx.shadowBlur = 10;
            this.ctx.shadowColor = p.color;
            this.ctx.beginPath();
            this.ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
            this.ctx.fill();
            this.ctx.restore();
        }
    }
}

// ==========================================
// GAME ENGINE ARCHITECTURE
// ==========================================
class Game {
    constructor() {
        this.particles = new ParticleSystem();
        this.storageKey = 'neon_whack_amole_save';
        
        // Game States
        this.score = 0;
        this.combo = 0;
        this.maxCombo = 0;
        this.timeLeft = 60;
        this.isPlaying = false;
        this.isPaused = false;
        this.totalHits = 0;
        this.totalClicks = 0;
        
        // Difficulty and Loops
        this.currentLevel = 'easy';
        this.gameLoopInterval = null;
        this.countdownInterval = null;
        this.activeMoles = new Map(); // holeIndex -> timeoutId
        
        // Save System Data Structure
        this.saveData = {
            highScore: 0,
            totalGames: 0,
            totalMolesHit: 0,
            achievements: {
                beginnerHunter: false, // 10 hits
                comboMaster: false,     // 20 combo
                goldenCollector: false, // 10 gold
                diamondHunter: false,   // 5 diamonds
                bombSurvivor: false     // complete without hit bombs
            },
            statGoldHits: 0,
            statDiamondHits: 0,
            statBombHits: 0
        };

        this.loadGameData();
        this.initDOM();
        this.renderMenu();
        this.animateParticles();
    }

    initDOM() {
        // Screens
        this.screens = {
            menu: document.getElementById('mainMenu'),
            game: document.getElementById('gameScreen'),
            gameOver: document.getElementById('gameOverScreen')
        };

        // DOM Handles
        this.holes = document.querySelectorAll('.hole');
        this.scoreDisplay = document.getElementById('scoreDisplay');
        this.comboDisplay = document.getElementById('comboDisplay');
        this.highScoreDisplay = document.getElementById('highScoreDisplay');
        this.timerDisplay = document.getElementById('timerDisplay');
        this.timerContainer = document.getElementById('timerContainer');

        // Bind Controls
        document.getElementById('startMenuBtn').addEventListener('click', () => { SoundEffects.play('click'); this.startGame(); });
        document.getElementById('pauseBtn').addEventListener('click', () => { SoundEffects.play('click'); this.togglePause(); });
        document.getElementById('restartBtn').addEventListener('click', () => { SoundEffects.play('click'); this.startGame(); });
        document.getElementById('playAgainBtn').addEventListener('click', () => { SoundEffects.play('click'); this.startGame(); });
        document.getElementById('mainMenuBtn').addEventListener('click', () => { SoundEffects.play('click'); this.renderMenu(); });

        // Modals
        this.setupModal('howToPlayBtn', 'howToPlayModal', 'closeHowToBtn');
        this.setupModal('achievementsBtn', 'achievementsModal', 'closeAchBtn', () => this.populateAchievementsModal());

        // Interaction Grid Handling
        this.holes.forEach(hole => {
            hole.addEventListener('pointerdown', (e) => this.handleWhack(e, hole));
        });
    }

    setupModal(triggerId, modalId, closeId, openCallback = null) {
        const trigger = document.getElementById(triggerId);
        const modal = document.getElementById(modalId);
        const close = document.getElementById(closeId);

        trigger.addEventListener('click', () => {
            SoundEffects.play('click');
            if(openCallback) openCallback();
            modal.classList.remove('hidden');
        });
        close.addEventListener('click', () => {
            SoundEffects.play('click');
            modal.classList.add('hidden');
        });
    }

    animateParticles() {
        this.particles.update();
        requestAnimationFrame(() => this.animateParticles());
    }

    // ==========================================
    // DATA LAYER & LOCAL STORAGE
    // ==========================================
    loadGameData() {
        const local = localStorage.getItem(this.storageKey);
        if (local) {
            try {
                const parsed = JSON.parse(local);
                this.saveData = { ...this.saveData, ...parsed };
            } catch (e) { console.error("Corrupted save file structure resetting", e); }
        }
    }

    saveGameData() {
        localStorage.setItem(this.storageKey, JSON.stringify(this.saveData));
    }

    // ==========================================
    // UI CORE CONTROLLERS
    // ==========================================
    showScreen(screenName) {
        Object.keys(this.screens).forEach(key => {
            this.screens[key].classList.add('hidden');
        });
        this.screens[screenName].classList.remove('hidden');
    }

    renderMenu() {
        document.getElementById('menuHighScore').textContent = this.saveData.highScore;
        this.showScreen('menu');
    }

    // ==========================================
    // CORE GAME LOGIC SYSTEM
    // ==========================================
    startGame() {
        this.isPlaying = true;
        this.isPaused = false;
        this.score = 0;
        this.combo = 0;
        this.maxCombo = 0;
        this.timeLeft = 60;
        this.totalHits = 0;
        this.totalClicks = 0;
        this.currentLevel = 'easy';
        
        // Reset specific running round trackers
        this.roundBombHits = 0;

        // Visual Sync
        this.scoreDisplay.textContent = '0';
        this.comboDisplay.textContent = '0';
        this.timerDisplay.textContent = '60';
        this.highScoreDisplay.textContent = this.saveData.highScore;
        this.timerContainer.className = 'hud-item timer-box';
        document.getElementById('pauseBtn').textContent = 'PAUSE';

        // Clean out structures
        this.clearAllActiveMoleLoops();
        this.holes.forEach(h => h.querySelector('.mole').className = 'mole');

        this.showScreen('game');

        // Init Dynamic Loops
        clearInterval(this.gameLoopInterval);
        clearInterval(this.countdownInterval);
        
        this.tickDifficultySetup();
        this.countdownInterval = setInterval(() => this.tickTimer(), 1000);
    }

    togglePause() {
        if (!this.isPlaying) return;
        this.isPaused = !this.isPaused;
        const pBtn = document.getElementById('pauseBtn');
        if (this.isPaused) {
            pBtn.textContent = 'RESUME';
            clearInterval(this.gameLoopInterval);
            clearInterval(this.countdownInterval);
        } else {
            pBtn.textContent = 'PAUSE';
            this.tickDifficultySetup();
            this.countdownInterval = setInterval(() => this.tickTimer(), 1000);
        }
    }

    tickTimer() {
        if (this.isPaused) return;
        this.timeLeft--;
        this.timerDisplay.textContent = this.timeLeft;

        // Visual alert shifts
        if (this.timeLeft <= 10 && this.timeLeft > 5) {
            this.timerContainer.classList.add('time-warning');
        } else if (this.timeLeft <= 5) {
            this.timerContainer.className = 'hud-item timer-box time-critical';
        }

        if (this.timeLeft <= 0) {
            this.endGame();
        } else {
            this.updateDifficultyStage();
        }
    }

    updateDifficultyStage() {
        let targetLevel = 'easy';
        if (this.timeLeft <= 40 && this.timeLeft > 20) targetLevel = 'medium';
        if (this.timeLeft <= 20) targetLevel = 'hard';

        if (targetLevel !== this.currentLevel) {
            this.currentLevel = targetLevel;
            this.tickDifficultySetup(); // dynamically recalibrate intervals
        }
    }

    tickDifficultySetup() {
        clearInterval(this.gameLoopInterval);
        let spawnRate = 1200;

        if (this.currentLevel === 'medium') spawnRate = 800;
        if (this.currentLevel === 'hard') spawnRate = 500;

        this.gameLoopInterval = setInterval(() => this.spawnMoleEvaluator(), spawnRate);
    }

    // ==========================================
    // MOLE LIFECYCLE MANAGEMENT ENGINE
    // ==========================================
    spawnMoleEvaluator() {
        if (this.isPaused || !this.isPlaying) return;

        // Find open empty holes
        const availableHoles = [];
        this.holes.forEach((hole, idx) => {
            if (!this.activeMoles.has(idx)) availableHoles.push(hole);
        });

        if (availableHoles.length === 0) return;
        const selectedHole = availableHoles[Math.floor(Math.random() * availableHoles.length)];
        const holeIndex = parseInt(selectedHole.dataset.index);

        // Determine Mole Variant Type
        const rand = Math.random() * 100;
        let type = 'normal';
        let lifespan = Math.random() * 1000 + 1000; // 1-2s default for normal

        if (rand > 92) { // 8% chance
            type = 'diamond';
            lifespan = 800;
        } else if (rand > 80) { // 12% chance
            type = 'golden';
            lifespan = 1000;
        } else if (rand > 65) { // 15% chance
            type = 'bomb';
            lifespan = 1300;
        }

        // Apply scale speed variations depending on time
        if (this.currentLevel === 'medium') lifespan *= 0.8;
        if (this.currentLevel === 'hard') lifespan *= 0.6;

        this.deployMole(selectedHole, holeIndex, type, lifespan);
    }

    deployMole(hole, index, type, lifespan) {
        const mole = hole.querySelector('.mole');
        mole.className = `mole ${type} up`;

        const timeoutId = setTimeout(() => {
            this.retractMole(hole, index, false);
        }, lifespan);

        this.activeMoles.set(index, timeoutId);
    }

    retractMole(hole, index, whacked = false) {
        if (!this.activeMoles.has(index)) return;
        
        const mole = hole.querySelector('.mole');
        
        // If it timed out natural without whack and wasn't a hazardous item, break combo sequence
        if (!whacked && !mole.classList.contains('bomb') && this.isPlaying && !this.isPaused) {
            this.combo = 0;
            this.comboDisplay.textContent = this.combo;
        }

        mole.classList.remove('up');
        clearTimeout(this.activeMoles.get(index));
        this.activeMoles.delete(index);
    }

    clearAllActiveMoleLoops() {
        this.activeMoles.forEach((timeoutId) => clearTimeout(timeoutId));
        this.activeMoles.clear();
    }

    // ==========================================
    // INTERACTION & CALCULATION SYSTEM
    // ==========================================
    handleWhack(e, hole) {
        if (!this.isPlaying || this.isPaused) return;
        this.totalClicks++;

        const index = parseInt(hole.dataset.index);
        const mole = hole.querySelector('.mole');

        // Check validation click frame
        if (!mole.classList.contains('up') || mole.classList.contains('hit-animation')) {
            // Hit empty hole
            SoundEffects.play('miss');
            this.combo = 0;
            this.comboDisplay.textContent = this.combo;
            return;
        }

        this.totalHits++;
        
        // Detect coordinates bounding for precision particle sparks
        const rect = hole.getBoundingClientRect();
        const clientX = e.clientX || rect.left + rect.width/2;
        const clientY = e.clientY || rect.top + rect.height/2;

        // Process Type Scoring attributes
        let pointsEarned = 0;
        if (mole.classList.contains('normal')) {
            pointsEarned = 10;
            SoundEffects.play('hit');
            this.particles.spawn(clientX, clientY, '#965838', 8);
        } else if (mole.classList.contains('golden')) {
            pointsEarned = 50;
            this.saveData.statGoldHits++;
            SoundEffects.play('golden');
            this.particles.spawn(clientX, clientY, varStyle('--neon-gold'), 15, 7);
        } else if (mole.classList.contains('diamond')) {
            pointsEarned = 100;
            this.saveData.statDiamondHits++;
            SoundEffects.play('diamond');
            this.particles.spawn(clientX, clientY, varStyle('--neon-blue'), 20, 9, 5);
        } else if (mole.classList.contains('bomb')) {
            pointsEarned = -25;
            this.roundBombHits++;
            this.saveData.statBombHits++;
            SoundEffects.play('bomb');
            this.particles.spawn(clientX, clientY, varStyle('--neon-pink'), 25, 12, 6);
            this.combo = 0;
            this.comboDisplay.textContent = this.combo;
        }

        // Compute combo structures if not hitting bomb hazards
        if (!mole.classList.contains('bomb')) {
            this.combo++;
            if (this.combo > this.maxCombo) this.maxCombo = this.combo;
            
            // Audio cue trigger benchmarks
            if (this.combo % 5 === 0) SoundEffects.play('combo');

            // Apply multiplier ratios
            let multiplier = 1;
            if (this.combo >= 15) multiplier = 3;
            else if (this.combo >= 10) multiplier = 2;
            else if (this.combo >= 5) multiplier = 1.5;

            pointsEarned = Math.floor(pointsEarned * multiplier);
            this.comboDisplay.textContent = this.combo;
        }

        this.score = Math.max(0, this.score + pointsEarned);
        this.scoreDisplay.textContent = this.score;

        // Play element visual hit sequence
        mole.classList.add('hit-animation');
        setTimeout(() => {
            mole.classList.remove('hit-animation');
            this.retractMole(hole, index, true);
        }, 100);
    }

    // ==========================================
    // GAME OVER & ACHIEVEMENT COMPUTATION
    // ==========================================
    endGame() {
        this.isPlaying = false;
        clearInterval(this.gameLoopInterval);
        clearInterval(this.countdownInterval);
        this.clearAllActiveMoleLoops();
        SoundEffects.play('gameover');

        // Analytics conversion calculations
        const accuracy = this.totalClicks > 0 ? Math.round((this.totalHits / this.totalClicks) * 100) : 0;

        // Track global continuous numbers
        this.saveData.totalGames++;
        this.saveData.totalMolesHit += this.totalHits;

        if (this.score > this.saveData.highScore) {
            this.saveData.highScore = this.score;
            this.particles.spawnConfetti();
        }

        this.evaluateAchievements();
        this.saveGameData();

        // Feed elements results interface text fields
        document.getElementById('finalScore').textContent = this.score;
        document.getElementById('finalCombo').textContent = this.maxCombo;
        document.getElementById('finalAccuracy').textContent = `${accuracy}%`;
        document.getElementById('finalHits').textContent = this.totalHits;
        document.getElementById('finalHighScore').textContent = this.saveData.highScore;

        this.showScreen('gameOver');
    }

    evaluateAchievements() {
        const ach = this.saveData.achievements;
        if (this.totalHits >= 10) ach.beginnerHunter = true;
        if (this.maxCombo >= 20) ach.comboMaster = true;
        if (this.saveData.statGoldHits >= 10) ach.goldenCollector = true;
        if (this.saveData.statDiamondHits >= 5) ach.diamondHunter = true;
        if (this.roundBombHits === 0 && this.timeLeft <= 0) ach.bombSurvivor = true;
    }

    populateAchievementsModal() {
        const list = document.getElementById('achievementsList');
        list.innerHTML = '';

        const descriptions = {
            beginnerHunter: { name: 'Beginner Hunter', desc: 'Hit 10 moles total' },
            comboMaster: { name: 'Combo Master', desc: 'Reach a 20 combo sequence' },
            goldenCollector: { name: 'Golden Collector', desc: 'Collect 10 Golden Moles' },
            diamondHunter: { name: 'Diamond Hunter', desc: 'Collect 5 Diamond Moles' },
            bombSurvivor: { name: 'Bomb Survivor', desc: 'Finish a whole game without whacking bombs' }
        };

        Object.keys(descriptions).forEach(key => {
            const unlocked = this.saveData.achievements[key];
            const item = document.createElement('div');
            item.className = `achievement-item ${unlocked ? 'unlocked' : ''}`;
            item.innerHTML = `
                <div>
                    <strong>${descriptions[key].name}</strong><br>
                    <small style="color: #8a8ab0;">${descriptions[key].desc}</small>
                </div>
                <span style="color: ${unlocked ? 'var(--neon-blue)' : '#444'}">${unlocked ? 'UNLOCKED' : 'LOCKED'}</span>
            `;
            list.appendChild(item);
        });
    }
}

// Utility Shortcut extraction helper for Root Stylings
function varStyle(variableName) {
    return getComputedStyle(document.documentElement).getPropertyValue(variableName).trim();
}

// Global Core Instantiate Trigger on Document finish load ready sequence
window.addEventListener('DOMContentLoaded', () => {
    new Game();
});