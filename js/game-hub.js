(function () {
/* ========================================================================== */
/* 17) Games Hub (Snake / Ludo) */
/* ========================================================================== */

const GAME_HUB = {
    overlay: null,
    modal: null,
    canvas: null,
    ctx: null,
    viewport: null,
    loader: null,
    startOverlay: null,
    startBtn: null,
    statusText: null,
    highScoreText: null,
    pauseBtn: null,
    restartBtn: null,
    soundBtn: null,
    closeBtn: null,
    tabs: [],
    gamesIcon: null,
    isOpen: false,
    isPaused: false,
    activeGameId: 'snake',
    activeGame: null,
    rafId: null,
    lastTs: 0,
    soundOn: true,
    audioCtx: null,
    resizeHandler: null,
    keyHandler: null,
    keyUpHandler: null,
    waitingToStart: false,
    gameStats: {
        snake: { scoreKey: 'games.snake.highscore', skillKey: 'games.snake.skill' },
        ludo: { scoreKey: 'games.ludo.highscore', skillKey: 'games.ludo.skill' },
        breakout: { scoreKey: 'games.breakout.highscore', skillKey: 'games.breakout.skill' },
        dodger: { scoreKey: 'games.dodger.highscore', skillKey: 'games.dodger.skill' },
        targetrush: { scoreKey: 'games.targetrush.highscore', skillKey: 'games.targetrush.skill' },
        pong: { scoreKey: 'games.pong.highscore', skillKey: 'games.pong.skill' },
        memoryflip: { scoreKey: 'games.memoryflip.highscore', skillKey: 'games.memoryflip.skill' },
        laneescape: { scoreKey: 'games.laneescape.highscore', skillKey: 'games.laneescape.skill' },
        offlinerunner: { scoreKey: 'games.offlinerunner.highscore', skillKey: 'games.offlinerunner.skill' }
    }
};

function initializeGameHub() {
    const overlay = byId('gamesOverlay');
    const modal = byId('gamesModal');
    const canvas = byId('gamesCanvas');
    if (!overlay || !modal || !canvas) return;

    GAME_HUB.overlay = overlay;
    GAME_HUB.modal = modal;
    GAME_HUB.canvas = canvas;
    GAME_HUB.ctx = canvas.getContext('2d');
    GAME_HUB.viewport = byId('gamesViewport');
    GAME_HUB.loader = byId('gamesLoader');
    GAME_HUB.startOverlay = byId('gamesStartOverlay');
    GAME_HUB.startBtn = byId('gamesStartBtn');
    GAME_HUB.statusText = byId('gamesStatusText');
    GAME_HUB.highScoreText = byId('gamesHighScoreText');
    GAME_HUB.pauseBtn = byId('gamesPauseBtn');
    GAME_HUB.restartBtn = byId('gamesRestartBtn');
    GAME_HUB.soundBtn = byId('gamesSoundToggle');
    GAME_HUB.closeBtn = byId('gamesCloseBtn');
    GAME_HUB.tabs = Array.from(document.querySelectorAll('.games-tab'));
    GAME_HUB.gamesIcon = document.querySelector('.right-sidebar [data-action="games"]');

    try {
        const storedSound = localStorage.getItem('games.soundOn');
        GAME_HUB.soundOn = storedSound !== 'false';
    } catch (_) {
        GAME_HUB.soundOn = true;
    }
    updateGamesSoundButton();

    if (GAME_HUB.closeBtn) {
        GAME_HUB.closeBtn.addEventListener('click', () => closeGameHub());
    }
    if (GAME_HUB.pauseBtn) {
        GAME_HUB.pauseBtn.addEventListener('click', () => toggleGamePause());
    }
    if (GAME_HUB.restartBtn) {
        GAME_HUB.restartBtn.addEventListener('click', () => restartActiveGame());
    }
    if (GAME_HUB.soundBtn) {
        GAME_HUB.soundBtn.addEventListener('click', () => {
            GAME_HUB.soundOn = !GAME_HUB.soundOn;
            try { localStorage.setItem('games.soundOn', GAME_HUB.soundOn ? 'true' : 'false'); } catch (_) { }
            updateGamesSoundButton();
            playGameBeep(660, 0.04);
        });
    }
    if (GAME_HUB.startBtn) {
        GAME_HUB.startBtn.addEventListener('click', () => beginCurrentGame());
    }

    GAME_HUB.tabs.forEach((tab) => {
        tab.addEventListener('click', () => switchGameTab(tab.dataset.game || 'snake'));
    });

    GAME_HUB.resizeHandler = () => {
        if (!GAME_HUB.isOpen) return;
        resizeGamesCanvas();
        if (GAME_HUB.activeGame && typeof GAME_HUB.activeGame.resize === 'function') {
            GAME_HUB.activeGame.resize(getCanvasWidth(), getCanvasHeight());
        }
    };
    window.addEventListener('resize', GAME_HUB.resizeHandler, { passive: true });

    GAME_HUB.keyHandler = (e) => {
        if (!GAME_HUB.isOpen) return;
        if (GAME_HUB.waitingToStart && (e.key === 'Enter' || e.code === 'Space')) {
            e.preventDefault();
            beginCurrentGame();
            return;
        }
        if (e.key === 'Tab') return;
        if (GAME_HUB.activeGame && typeof GAME_HUB.activeGame.onKeyDown === 'function') {
            GAME_HUB.activeGame.onKeyDown(e);
        }
    };
    window.addEventListener('keydown', GAME_HUB.keyHandler);

    GAME_HUB.keyUpHandler = (e) => {
        if (!GAME_HUB.isOpen) return;
        if (GAME_HUB.activeGame && typeof GAME_HUB.activeGame.onKeyUp === 'function') {
            GAME_HUB.activeGame.onKeyUp(e);
        }
    };
    window.addEventListener('keyup', GAME_HUB.keyUpHandler);
}

function openGameHub() {
    if (!GAME_HUB.overlay || !GAME_HUB.modal || !GAME_HUB.canvas) return;

    GAME_HUB.overlay.classList.add('show');
    GAME_HUB.overlay.setAttribute('aria-hidden', 'false');
    document.body.classList.add('freeze-scroll');
    GAME_HUB.isOpen = true;
    GAME_HUB.isPaused = false;
    if (GAME_HUB.gamesIcon) GAME_HUB.gamesIcon.classList.add('is-active');
    updateGamesPauseButton();

    switchGameTab(GAME_HUB.activeGameId || 'snake', true);
    if (GAME_HUB.viewport) {
        setTimeout(() => {
            try { GAME_HUB.viewport.focus(); } catch (_) { }
        }, 120);
    }
}

function closeGameHub() {
    if (!GAME_HUB.overlay) return;

    GAME_HUB.isOpen = false;
    GAME_HUB.overlay.classList.remove('show');
    GAME_HUB.overlay.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('freeze-scroll');
    if (GAME_HUB.gamesIcon) GAME_HUB.gamesIcon.classList.remove('is-active');
    GAME_HUB.waitingToStart = false;
    if (GAME_HUB.startOverlay) {
        GAME_HUB.startOverlay.classList.remove('show');
        GAME_HUB.startOverlay.setAttribute('aria-hidden', 'true');
    }
    destroyActiveGame();
    stopGameLoop();
}

function switchGameTab(gameId, immediate = false) {
    const next = Object.prototype.hasOwnProperty.call(GAME_HUB.gameStats, gameId) ? gameId : 'snake';
    GAME_HUB.activeGameId = next;
    GAME_HUB.tabs.forEach((tab) => {
        const active = tab.dataset.game === next;
        tab.classList.toggle('is-active', active);
        tab.setAttribute('aria-selected', active ? 'true' : 'false');
    });

    showGamesLoader(true);
    const wait = immediate ? 30 : 190;

    setTimeout(async () => {
        destroyActiveGame();
        resizeGamesCanvas();
        await createGameById(next);
        if (GAME_HUB.activeGame && typeof GAME_HUB.activeGame.resize === 'function') {
            GAME_HUB.activeGame.resize(getCanvasWidth(), getCanvasHeight());
        }
        GAME_HUB.isPaused = false;
        armGameStartOverlay();
        updateGamesPauseButton();
        updateGamesHighScoreText(next);
        showGamesLoader(false);
        startGameLoop();
    }, wait);
}

async function createGameById(gameId) {
    const width = getCanvasWidth();
    const height = getCanvasHeight();
    if (gameId === 'ludo') {
        GAME_HUB.activeGame = createLudoGame();
    } else if (gameId === 'breakout') {
        GAME_HUB.activeGame = createBreakoutGame();
    } else if (gameId === 'dodger') {
        GAME_HUB.activeGame = createDodgerGame();
    } else if (gameId === 'targetrush') {
        GAME_HUB.activeGame = createTargetRushGame();
    } else if (gameId === 'pong') {
        GAME_HUB.activeGame = createPongGame();
    } else if (gameId === 'memoryflip') {
        GAME_HUB.activeGame = createMemoryFlipGame();
    } else if (gameId === 'laneescape') {
        GAME_HUB.activeGame = createLaneEscapeGame();
    } else if (gameId === 'offlinerunner') {
        GAME_HUB.activeGame = createOfflineRunnerGame();
    } else {
        GAME_HUB.activeGame = createSnakeGame();
    }
    if (GAME_HUB.activeGame && typeof GAME_HUB.activeGame.init === 'function') {
        GAME_HUB.activeGame.init(GAME_HUB.ctx, width, height);
    }
}

function destroyActiveGame() {
    if (GAME_HUB.activeGame && typeof GAME_HUB.activeGame.destroy === 'function') {
        GAME_HUB.activeGame.destroy();
    }
    GAME_HUB.activeGame = null;
}

function startGameLoop() {
    stopGameLoop();
    GAME_HUB.lastTs = performance.now();
    const loop = (ts) => {
        if (!GAME_HUB.isOpen || !GAME_HUB.activeGame) return;
        const dt = Math.min(0.05, (ts - GAME_HUB.lastTs) / 1000);
        GAME_HUB.lastTs = ts;

        if (!GAME_HUB.waitingToStart && !GAME_HUB.isPaused && typeof GAME_HUB.activeGame.update === 'function') {
            GAME_HUB.activeGame.update(dt);
        }
        if (typeof GAME_HUB.activeGame.render === 'function') {
            GAME_HUB.activeGame.render();
        }
        if (typeof GAME_HUB.activeGame.getStatus === 'function') {
            const status = GAME_HUB.activeGame.getStatus();
            if (GAME_HUB.statusText) GAME_HUB.statusText.textContent = enrichGameStatusWithHint(status || '', GAME_HUB.activeGameId);
        }

        GAME_HUB.rafId = requestAnimationFrame(loop);
    };
    GAME_HUB.rafId = requestAnimationFrame(loop);
}

function armGameStartOverlay() {
    GAME_HUB.waitingToStart = true;
    if (GAME_HUB.startOverlay) {
        GAME_HUB.startOverlay.classList.add('show');
        GAME_HUB.startOverlay.setAttribute('aria-hidden', 'false');
    }
    if (GAME_HUB.startBtn) {
        const title = GAME_HUB.activeGameId ? GAME_HUB.activeGameId.replace(/(^\w)|(-\w)/g, (m) => m.replace('-', '').toUpperCase()) : 'Game';
        GAME_HUB.startBtn.textContent = `▶ Play ${title}`;
    }
}

function beginCurrentGame() {
    if (!GAME_HUB.waitingToStart) return;
    GAME_HUB.waitingToStart = false;
    if (GAME_HUB.startOverlay) {
        GAME_HUB.startOverlay.classList.remove('show');
        GAME_HUB.startOverlay.setAttribute('aria-hidden', 'true');
    }
    playGameBeep(700, 0.03);
    if (GAME_HUB.viewport) {
        try { GAME_HUB.viewport.focus(); } catch (_) { }
    }
}

function getGameControlHint(gameId) {
    if (gameId === 'snake') return 'Hint: Arrows/WASD or Swipe';
    if (gameId === 'ludo') return 'Hint: Click canvas or Space/Enter to roll';
    if (gameId === 'breakout') return 'Hint: Arrows/A-D or mouse move';
    if (gameId === 'dodger') return 'Hint: Arrows/WASD or mouse move';
    if (gameId === 'targetrush') return 'Hint: Click target (Enter/Space quick hit)';
    if (gameId === 'pong') return 'Hint: Up/Down or W/S';
    if (gameId === 'memoryflip') return 'Hint: Click cards to match pairs';
    if (gameId === 'laneescape') return 'Hint: Left/Right or A/D to switch lanes';
    if (gameId === 'offlinerunner') return 'Hint: Space/↑/W jump · ↓/S duck · Tap jump';
    return '';
}

function enrichGameStatusWithHint(status, gameId) {
    const hint = getGameControlHint(gameId);
    if (!hint) return status;
    if (!status) return hint;
    return `${status} · ${hint}`;
}

function stopGameLoop() {
    if (GAME_HUB.rafId) {
        cancelAnimationFrame(GAME_HUB.rafId);
        GAME_HUB.rafId = null;
    }
}

function toggleGamePause() {
    if (!GAME_HUB.activeGame) return;
    if (GAME_HUB.waitingToStart) return;
    GAME_HUB.isPaused = !GAME_HUB.isPaused;
    if (typeof GAME_HUB.activeGame.setPaused === 'function') {
        GAME_HUB.activeGame.setPaused(GAME_HUB.isPaused);
    }
    updateGamesPauseButton();
}

function restartActiveGame() {
    if (!GAME_HUB.activeGame || typeof GAME_HUB.activeGame.restart !== 'function') return;
    GAME_HUB.activeGame.restart();
    GAME_HUB.isPaused = false;
    armGameStartOverlay();
    updateGamesPauseButton();
    playGameBeep(480, 0.05);
}

function updateGamesPauseButton() {
    if (!GAME_HUB.pauseBtn) return;
    GAME_HUB.pauseBtn.textContent = GAME_HUB.isPaused ? 'Resume' : 'Pause';
}

function updateGamesSoundButton() {
    if (!GAME_HUB.soundBtn) return;
    GAME_HUB.soundBtn.textContent = GAME_HUB.soundOn ? 'Sound: On' : 'Sound: Off';
    GAME_HUB.soundBtn.setAttribute('aria-pressed', GAME_HUB.soundOn ? 'true' : 'false');
}

function showGamesLoader(show) {
    if (!GAME_HUB.loader) return;
    GAME_HUB.loader.classList.toggle('show', show);
}

function resizeGamesCanvas() {
    if (!GAME_HUB.canvas || !GAME_HUB.viewport) return;
    const rect = GAME_HUB.viewport.getBoundingClientRect();
    const dpr = Math.max(1, Math.min(2, window.devicePixelRatio || 1));
    GAME_HUB.canvas.width = Math.max(300, Math.floor(rect.width * dpr));
    GAME_HUB.canvas.height = Math.max(240, Math.floor(rect.height * dpr));
    if (GAME_HUB.ctx) {
        GAME_HUB.ctx.setTransform(1, 0, 0, 1, 0, 0);
        GAME_HUB.ctx.scale(dpr, dpr);
    }
}

function getCanvasWidth() {
    if (!GAME_HUB.canvas) return 0;
    const dpr = Math.max(1, Math.min(2, window.devicePixelRatio || 1));
    return Math.floor(GAME_HUB.canvas.width / dpr);
}

function getCanvasHeight() {
    if (!GAME_HUB.canvas) return 0;
    const dpr = Math.max(1, Math.min(2, window.devicePixelRatio || 1));
    return Math.floor(GAME_HUB.canvas.height / dpr);
}

function getStoredNumber(key, fallback = 0) {
    try {
        const raw = localStorage.getItem(key);
        if (raw == null) return fallback;
        const val = Number(raw);
        return Number.isFinite(val) ? val : fallback;
    } catch (_) {
        return fallback;
    }
}

function setStoredNumber(key, val) {
    try { localStorage.setItem(key, String(val)); } catch (_) { }
}

function updateGamesHighScoreText(gameId) {
    if (!GAME_HUB.highScoreText) return;
    const key = GAME_HUB.gameStats[gameId].scoreKey;
    const value = getStoredNumber(key, 0);
    GAME_HUB.highScoreText.textContent = `Highest Score: ${value}`;
}

function maybeUpdateHighScore(gameId, value) {
    const key = GAME_HUB.gameStats[gameId].scoreKey;
    const prev = getStoredNumber(key, 0);
    if (value > prev) {
        setStoredNumber(key, value);
        if (GAME_HUB.activeGameId === gameId) updateGamesHighScoreText(gameId);
    }
}

function playGameBeep(freq = 440, duration = 0.05) {
    if (!GAME_HUB.soundOn) return;
    try {
        if (!GAME_HUB.audioCtx) {
            const Ctx = window.AudioContext || window.webkitAudioContext;
            if (!Ctx) return;
            GAME_HUB.audioCtx = new Ctx();
        }
        const ctx = GAME_HUB.audioCtx;
        const oscillator = ctx.createOscillator();
        const gainNode = ctx.createGain();
        oscillator.type = 'sine';
        oscillator.frequency.value = freq;
        gainNode.gain.value = 0.03;
        oscillator.connect(gainNode);
        gainNode.connect(ctx.destination);
        oscillator.start();
        oscillator.stop(ctx.currentTime + duration);
    } catch (_) { }
}

function createSnakeGame() {
    const state = {
        ctx: null,
        width: 0,
        height: 0,
        cell: 22,
        cols: 0,
        rows: 0,
        boardW: 0,
        boardH: 0,
        ox: 0,
        oy: 0,
        snake: [{ x: 6, y: 6 }],
        dir: { x: 1, y: 0 },
        nextDir: { x: 1, y: 0 },
        food: { x: 12, y: 8 },
        acc: 0,
        speed: 7,
        score: 0,
        level: 0,
        movesLeft: 3,
        gameOver: false,
        touchStart: null,
        onPointerDown: null,
        onPointerUp: null
    };

    function computeGrid() {
        const adaptiveCell = Math.floor(Math.min(state.width / 30, state.height / 20));
        state.cell = Math.max(14, Math.min(28, adaptiveCell));
        state.cols = Math.max(16, Math.floor(state.width / state.cell));
        state.rows = Math.max(12, Math.floor(state.height / state.cell));
        state.boardW = state.cols * state.cell;
        state.boardH = state.rows * state.cell;
        state.ox = Math.floor((state.width - state.boardW) / 2);
        state.oy = Math.floor((state.height - state.boardH) / 2);
    }

    function reset() {
        computeGrid();
        state.snake = [{ x: Math.floor(state.cols * 0.25), y: Math.floor(state.rows * 0.5) }];
        state.dir = { x: 1, y: 0 };
        state.nextDir = { x: 1, y: 0 };
        state.acc = 0;
        state.speed = 5;
        state.score = 0;
        state.level = 0;
        state.movesLeft = 3;
        state.gameOver = false;
        spawnFood();
    }

    function spawnFood() {
        let best = null;
        let bestDist = -1;
        for (let attempt = 0; attempt < 120; attempt++) {
            const x = Math.floor(Math.random() * state.cols);
            const y = Math.floor(Math.random() * state.rows);
            if (state.snake.some((s) => s.x === x && s.y === y)) continue;
            const head = state.snake[0];
            const dist = Math.abs(x - head.x) + Math.abs(y - head.y);
            if (dist > bestDist) {
                bestDist = dist;
                best = { x, y };
            }
        }
        state.food = best || { x: 3, y: 3 };
    }

    function normalizeAfterResize() {
        const maxX = Math.max(0, state.cols - 1);
        const maxY = Math.max(0, state.rows - 1);

        const seen = new Set();
        const nextSnake = [];
        state.snake.forEach((part) => {
            const x = Math.min(maxX, Math.max(0, part.x));
            const y = Math.min(maxY, Math.max(0, part.y));
            const key = `${x},${y}`;
            if (!seen.has(key)) {
                seen.add(key);
                nextSnake.push({ x, y });
            }
        });
        if (nextSnake.length === 0) {
            nextSnake.push({ x: Math.floor(state.cols * 0.5), y: Math.floor(state.rows * 0.5) });
        }
        state.snake = nextSnake;

        const foodOutside = state.food.x < 0 || state.food.y < 0 || state.food.x >= state.cols || state.food.y >= state.rows;
        const foodOnSnake = state.snake.some((s) => s.x === state.food.x && s.y === state.food.y);
        if (foodOutside || foodOnSnake) {
            spawnFood();
        }
    }

    function setDirection(x, y) {
        if (x === -state.dir.x && y === -state.dir.y) return;
        state.nextDir = { x, y };
        state.movesLeft = Math.max(1, 3 - state.level);
    }

    function onSwipe(dx, dy) {
        if (Math.abs(dx) > Math.abs(dy)) {
            setDirection(dx > 0 ? 1 : -1, 0);
        } else {
            setDirection(0, dy > 0 ? 1 : -1);
        }
    }

    return {
        init(ctx, width, height) {
            state.ctx = ctx;
            state.width = width;
            state.height = height;
            reset();
            if (GAME_HUB.canvas) {
                state.onPointerDown = (e) => {
                    state.touchStart = { x: e.clientX, y: e.clientY };
                };
                state.onPointerUp = (e) => {
                    if (!state.touchStart) return;
                    const dx = e.clientX - state.touchStart.x;
                    const dy = e.clientY - state.touchStart.y;
                    if (Math.hypot(dx, dy) > 14) onSwipe(dx, dy);
                    state.touchStart = null;
                };
                GAME_HUB.canvas.addEventListener('pointerdown', state.onPointerDown);
                GAME_HUB.canvas.addEventListener('pointerup', state.onPointerUp);
            }
        },
        resize(width, height) {
            state.width = width;
            state.height = height;
            computeGrid();
            normalizeAfterResize();
        },
        onKeyDown(e) {
            if (e.key === 'ArrowUp' || e.key.toLowerCase() === 'w') setDirection(0, -1);
            if (e.key === 'ArrowDown' || e.key.toLowerCase() === 's') setDirection(0, 1);
            if (e.key === 'ArrowLeft' || e.key.toLowerCase() === 'a') setDirection(-1, 0);
            if (e.key === 'ArrowRight' || e.key.toLowerCase() === 'd') setDirection(1, 0);
        },
        update(dt) {
            if (state.gameOver) return;
            state.acc += dt;
            const step = 1 / state.speed;
            if (state.acc < step) return;

            let guard = 0;
            while (state.acc >= step && guard < 3 && !state.gameOver) {
                state.acc -= step;
                guard += 1;

                state.dir = state.nextDir;
                const head = { x: state.snake[0].x + state.dir.x, y: state.snake[0].y + state.dir.y };

                if (head.x < 0 || head.y < 0 || head.x >= state.cols || head.y >= state.rows || state.snake.some((s) => s.x === head.x && s.y === head.y)) {
                    state.gameOver = true;
                    maybeUpdateHighScore('snake', state.score);
                    playGameBeep(180, 0.1);
                    return;
                }

                state.snake.unshift(head);
                if (head.x === state.food.x && head.y === state.food.y) {
                    state.score += 10;
                    state.level = Math.floor(state.score / 100);
                    state.speed = Math.min(11, 5 + state.level * 0.22);
                    spawnFood();
                    playGameBeep(780, 0.04);
                } else {
                    state.snake.pop();
                }
            }
        },
        render() {
            const ctx = state.ctx;
            if (!ctx) return;
            ctx.clearRect(0, 0, state.width, state.height);
            ctx.fillStyle = 'rgba(39, 85, 210, 0.08)';
            ctx.fillRect(0, 0, state.width, state.height);

            ctx.fillStyle = 'rgba(39, 85, 210, 0.10)';
            ctx.fillRect(state.ox, state.oy, state.boardW, state.boardH);
            ctx.strokeStyle = 'rgba(39, 85, 210, 0.34)';
            ctx.lineWidth = 1;
            ctx.strokeRect(state.ox + 0.5, state.oy + 0.5, Math.max(0, state.boardW - 1), Math.max(0, state.boardH - 1));

            ctx.strokeStyle = 'rgba(39, 85, 210, 0.14)';
            for (let x = 0; x <= state.cols; x++) {
                ctx.beginPath();
                const gx = state.ox + x * state.cell;
                ctx.moveTo(gx, state.oy);
                ctx.lineTo(gx, state.oy + state.boardH);
                ctx.stroke();
            }
            for (let y = 0; y <= state.rows; y++) {
                ctx.beginPath();
                const gy = state.oy + y * state.cell;
                ctx.moveTo(state.ox, gy);
                ctx.lineTo(state.ox + state.boardW, gy);
                ctx.stroke();
            }

            state.snake.forEach((part, idx) => {
                ctx.fillStyle = idx === 0 ? '#2755d2' : '#14b8a6';
                ctx.fillRect(state.ox + part.x * state.cell + 2, state.oy + part.y * state.cell + 2, state.cell - 4, state.cell - 4);
            });

            ctx.fillStyle = '#ef4444';
            ctx.fillRect(state.ox + state.food.x * state.cell + 3, state.oy + state.food.y * state.cell + 3, state.cell - 6, state.cell - 6);

            if (state.gameOver) {
                ctx.fillStyle = 'rgba(0,0,0,0.55)';
                ctx.fillRect(state.ox, state.oy, state.boardW, state.boardH);
                ctx.fillStyle = '#ffffff';
                ctx.font = '600 24px Poppins';
                ctx.textAlign = 'center';
                ctx.fillText('Game Over', state.ox + state.boardW / 2, state.oy + state.boardH / 2 - 8);
                ctx.font = '500 14px Poppins';
                ctx.fillText('Press Restart to play again', state.ox + state.boardW / 2, state.oy + state.boardH / 2 + 20);
            }
        },
        getStatus() {
            return `Snake · Score: ${state.score} · Speed: ${state.speed.toFixed(1)}x`;
        },
        restart() { reset(); },
        setPaused() { },
        destroy() {
            if (GAME_HUB.canvas && state.onPointerDown) {
                GAME_HUB.canvas.removeEventListener('pointerdown', state.onPointerDown);
            }
            if (GAME_HUB.canvas && state.onPointerUp) {
                GAME_HUB.canvas.removeEventListener('pointerup', state.onPointerUp);
            }
            state.onPointerDown = null;
            state.onPointerUp = null;
        }
    };
}

function createLudoGame() {
    const state = {
        ctx: null,
        width: 0,
        height: 0,
        track: 24,
        playerPos: 0,
        aiPos: 0,
        playerProgress: 0,
        aiProgress: 0,
        turn: 'player',
        rollCooldown: 0,
        score: 0,
        aiLevel: Math.max(1, getStoredNumber(GAME_HUB.gameStats.ludo.skillKey, 1)),
        message: 'Tap canvas or press Space to roll.',
        wins: 0
    };

    function reset() {
        state.playerPos = 0;
        state.aiPos = 12;
        state.playerProgress = 0;
        state.aiProgress = 0;
        state.turn = 'player';
        state.rollCooldown = 0;
        state.message = 'Tap canvas or press Space to roll.';
    }

    function strategicRoll(isAi) {
        const base = 1 + Math.floor(Math.random() * 6);
        if (!isAi) return base;
        const bonusRoll = 1 + Math.floor(Math.random() * 6);
        const captureNeed = (state.playerPos - state.aiPos + state.track) % state.track;
        if (state.aiLevel >= 2 && captureNeed >= 1 && captureNeed <= 6) return captureNeed;
        if (state.aiLevel >= 3) return Math.max(base, bonusRoll);
        return base;
    }

    function moveToken(who, value) {
        if (who === 'player') {
            state.playerPos = (state.playerPos + value) % state.track;
            state.playerProgress += value;
            if (state.playerPos === state.aiPos) {
                state.aiProgress = Math.max(0, state.aiProgress - 4);
                state.message = 'You captured AI token!';
                playGameBeep(760, 0.04);
            }
        } else {
            state.aiPos = (state.aiPos + value) % state.track;
            state.aiProgress += value;
            if (state.aiPos === state.playerPos) {
                state.playerProgress = Math.max(0, state.playerProgress - 4);
                state.message = 'AI captured your token!';
                playGameBeep(260, 0.06);
            }
        }
    }

    function checkWin() {
        const finish = 48;
        if (state.playerProgress >= finish) {
            state.score += 1;
            state.wins += 1;
            state.message = 'You won! AI adapts gradually.';
            if (state.wins % 3 === 0) {
                state.aiLevel = Math.min(4, state.aiLevel + 1);
            }
            setStoredNumber(GAME_HUB.gameStats.ludo.skillKey, state.aiLevel);
            maybeUpdateHighScore('ludo', state.score);
            playGameBeep(880, 0.08);
            reset();
            return true;
        }
        if (state.aiProgress >= finish) {
            state.message = 'AI won this round. Keep going!';
            playGameBeep(180, 0.08);
            reset();
            return true;
        }
        return false;
    }

    function playerRoll() {
        if (state.turn !== 'player' || state.rollCooldown > 0) return;
        const roll = strategicRoll(false);
        moveToken('player', roll);
        if (!checkWin()) {
            state.turn = 'ai';
            state.rollCooldown = 0.55;
            state.message = `You rolled ${roll}. AI thinking...`;
        }
    }

    return {
        init(ctx, width, height) {
            state.ctx = ctx;
            state.width = width;
            state.height = height;
            reset();
            if (GAME_HUB.canvas) {
                GAME_HUB.canvas.addEventListener('pointerdown', playerRoll);
            }
        },
        resize(width, height) {
            state.width = width;
            state.height = height;
        },
        onKeyDown(e) {
            if (e.code === 'Space' || e.key === 'Enter') {
                e.preventDefault();
                playerRoll();
            }
        },
        update(dt) {
            if (state.rollCooldown > 0) state.rollCooldown -= dt;
            if (state.turn === 'ai' && state.rollCooldown <= 0) {
                const roll = strategicRoll(true);
                moveToken('ai', roll);
                checkWin();
                state.turn = 'player';
                state.message = `AI rolled ${roll}. Your turn.`;
            }
        },
        render() {
            const ctx = state.ctx;
            if (!ctx) return;
            const w = state.width;
            const h = state.height;
            const cx = w * 0.5;
            const cy = h * 0.5;
            const radius = Math.min(w, h) * 0.33;

            ctx.clearRect(0, 0, w, h);
            ctx.fillStyle = 'rgba(20, 184, 166, 0.12)';
            ctx.fillRect(0, 0, w, h);

            for (let i = 0; i < state.track; i++) {
                const a = (i / state.track) * Math.PI * 2 - Math.PI / 2;
                const x = cx + Math.cos(a) * radius;
                const y = cy + Math.sin(a) * radius;
                ctx.fillStyle = i % 2 === 0 ? 'rgba(39,85,210,0.28)' : 'rgba(20,184,166,0.22)';
                ctx.beginPath();
                ctx.arc(x, y, 12, 0, Math.PI * 2);
                ctx.fill();
            }

            const playerAngle = (state.playerPos / state.track) * Math.PI * 2 - Math.PI / 2;
            const aiAngle = (state.aiPos / state.track) * Math.PI * 2 - Math.PI / 2;
            const px = cx + Math.cos(playerAngle) * radius;
            const py = cy + Math.sin(playerAngle) * radius;
            const ax = cx + Math.cos(aiAngle) * radius;
            const ay = cy + Math.sin(aiAngle) * radius;

            ctx.fillStyle = '#2755d2';
            ctx.beginPath(); ctx.arc(px, py, 10, 0, Math.PI * 2); ctx.fill();
            ctx.fillStyle = '#ef4444';
            ctx.beginPath(); ctx.arc(ax, ay, 10, 0, Math.PI * 2); ctx.fill();

            ctx.fillStyle = 'rgba(17,24,39,0.92)';
            ctx.font = '600 14px Poppins';
            ctx.textAlign = 'center';
            ctx.fillText(state.message, cx, h - 26);
        },
        getStatus() {
            return `Ludo · Wins: ${state.score} · AI Level: ${state.aiLevel} · Turn: ${state.turn}`;
        },
        restart() { reset(); },
        setPaused() { },
        destroy() {
            if (GAME_HUB.canvas) {
                GAME_HUB.canvas.removeEventListener('pointerdown', playerRoll);
            }
        }
    };
}

function createBreakoutGame() {
    const state = {
        ctx: null,
        width: 0,
        height: 0,
        paddle: { x: 0, y: 0, w: 120, h: 14, speed: 520, vx: 0 },
        ball: { x: 0, y: 0, r: 9, vx: 240, vy: -260 },
        bricks: [],
        rows: 5,
        cols: 10,
        brickGap: 8,
        brickH: 20,
        score: 0,
        lives: 3,
        level: 1,
        over: false,
        message: 'Break all bricks. Arrow keys or swipe to move.',
        pointerMove: null
    };

    function resetBall() {
        state.ball.x = state.paddle.x + state.paddle.w * 0.5;
        state.ball.y = state.paddle.y - state.ball.r - 2;
        const speedBoost = 1 + (state.level - 1) * 0.03;
        state.ball.vx = (Math.random() > 0.5 ? 1 : -1) * 230 * speedBoost;
        state.ball.vy = -260 * speedBoost;
    }

    function buildBricks() {
        state.bricks = [];
        const padX = Math.max(14, Math.floor(state.width * 0.06));
        const available = Math.max(260, state.width - padX * 2);
        const brickW = (available - state.brickGap * (state.cols - 1)) / state.cols;
        const topY = Math.max(24, Math.floor(state.height * 0.12));
        for (let r = 0; r < state.rows; r++) {
            for (let c = 0; c < state.cols; c++) {
                state.bricks.push({
                    x: padX + c * (brickW + state.brickGap),
                    y: topY + r * (state.brickH + state.brickGap),
                    w: brickW,
                    h: state.brickH,
                    hp: 1 + Math.floor(r / 2)
                });
            }
        }
    }

    function rebuildLayout() {
        state.paddle.w = Math.max(90, Math.min(150, Math.floor(state.width * 0.18)));
        state.paddle.h = Math.max(12, Math.floor(state.height * 0.028));
        state.paddle.y = state.height - state.paddle.h - 22;
        state.paddle.x = Math.min(Math.max(0, state.paddle.x || (state.width - state.paddle.w) * 0.5), state.width - state.paddle.w);
        state.ball.r = Math.max(7, Math.min(11, Math.floor(Math.min(state.width, state.height) * 0.014)));
        buildBricks();
        resetBall();
    }

    function fullReset() {
        state.score = 0;
        state.lives = 3;
        state.level = 1;
        state.over = false;
        rebuildLayout();
    }

    function hitPaddle() {
        const rel = (state.ball.x - state.paddle.x) / state.paddle.w;
        const clamped = Math.max(0.05, Math.min(0.95, rel));
        const angle = (clamped - 0.5) * 1.3;
        const speed = Math.hypot(state.ball.vx, state.ball.vy) * 1.008;
        state.ball.vx = Math.sin(angle) * speed;
        state.ball.vy = -Math.cos(angle) * speed;
        playGameBeep(630, 0.03);
    }

    function clearBricksIfNeeded() {
        if (state.bricks.length > 0) return;
        state.level += 1;
        if (state.level % 3 === 0) {
            state.rows = Math.min(8, state.rows + 1);
        }
        buildBricks();
        resetBall();
        state.message = `Level ${state.level} started`;
        playGameBeep(920, 0.06);
    }

    return {
        init(ctx, width, height) {
            state.ctx = ctx;
            state.width = width;
            state.height = height;
            fullReset();
            if (GAME_HUB.canvas) {
                state.pointerMove = (e) => {
                    const rect = GAME_HUB.canvas.getBoundingClientRect();
                    const x = e.clientX - rect.left;
                    state.paddle.x = Math.max(0, Math.min(state.width - state.paddle.w, x - state.paddle.w * 0.5));
                };
                GAME_HUB.canvas.addEventListener('pointermove', state.pointerMove);
            }
        },
        resize(width, height) {
            state.width = width;
            state.height = height;
            rebuildLayout();
        },
        onKeyDown(e) {
            const key = e.key.toLowerCase();
            if (e.key === 'ArrowLeft' || key === 'a') state.paddle.vx = -state.paddle.speed;
            if (e.key === 'ArrowRight' || key === 'd') state.paddle.vx = state.paddle.speed;
        },
        update(dt) {
            if (state.over) return;

            state.paddle.x += state.paddle.vx * dt;
            state.paddle.vx *= 0.84;
            if (Math.abs(state.paddle.vx) < 8) state.paddle.vx = 0;
            state.paddle.x = Math.max(0, Math.min(state.width - state.paddle.w, state.paddle.x));

            state.ball.x += state.ball.vx * dt;
            state.ball.y += state.ball.vy * dt;

            if (state.ball.x - state.ball.r <= 0) {
                state.ball.x = state.ball.r;
                state.ball.vx = Math.abs(state.ball.vx);
            }
            if (state.ball.x + state.ball.r >= state.width) {
                state.ball.x = state.width - state.ball.r;
                state.ball.vx = -Math.abs(state.ball.vx);
            }
            if (state.ball.y - state.ball.r <= 0) {
                state.ball.y = state.ball.r;
                state.ball.vy = Math.abs(state.ball.vy);
            }

            if (
                state.ball.y + state.ball.r >= state.paddle.y &&
                state.ball.y - state.ball.r <= state.paddle.y + state.paddle.h &&
                state.ball.x >= state.paddle.x &&
                state.ball.x <= state.paddle.x + state.paddle.w &&
                state.ball.vy > 0
            ) {
                state.ball.y = state.paddle.y - state.ball.r;
                hitPaddle();
            }

            for (let i = state.bricks.length - 1; i >= 0; i--) {
                const brick = state.bricks[i];
                if (
                    state.ball.x + state.ball.r < brick.x ||
                    state.ball.x - state.ball.r > brick.x + brick.w ||
                    state.ball.y + state.ball.r < brick.y ||
                    state.ball.y - state.ball.r > brick.y + brick.h
                ) {
                    continue;
                }
                const leftPen = Math.abs((state.ball.x + state.ball.r) - brick.x);
                const rightPen = Math.abs((brick.x + brick.w) - (state.ball.x - state.ball.r));
                const topPen = Math.abs((state.ball.y + state.ball.r) - brick.y);
                const bottomPen = Math.abs((brick.y + brick.h) - (state.ball.y - state.ball.r));
                const minPen = Math.min(leftPen, rightPen, topPen, bottomPen);
                if (minPen === leftPen || minPen === rightPen) {
                    state.ball.vx *= -1;
                } else {
                    state.ball.vy *= -1;
                }

                brick.hp -= 1;
                if (brick.hp <= 0) {
                    state.bricks.splice(i, 1);
                    state.score += 12;
                    maybeUpdateHighScore('breakout', state.score);
                }
                playGameBeep(520, 0.025);
                break;
            }

            clearBricksIfNeeded();

            if (state.ball.y - state.ball.r > state.height + 4) {
                state.lives -= 1;
                playGameBeep(190, 0.07);
                if (state.lives <= 0) {
                    state.over = true;
                    state.message = 'Game over. Press Restart.';
                    maybeUpdateHighScore('breakout', state.score);
                } else {
                    resetBall();
                }
            }
        },
        render() {
            const ctx = state.ctx;
            if (!ctx) return;
            ctx.clearRect(0, 0, state.width, state.height);
            ctx.fillStyle = 'rgba(39, 85, 210, 0.10)';
            ctx.fillRect(0, 0, state.width, state.height);

            state.bricks.forEach((brick) => {
                const tone = brick.hp === 1 ? 'rgba(20,184,166,0.8)' : 'rgba(39,85,210,0.82)';
                ctx.fillStyle = tone;
                ctx.fillRect(brick.x, brick.y, brick.w, brick.h);
            });

            ctx.fillStyle = '#ffffff';
            ctx.fillRect(state.paddle.x, state.paddle.y, state.paddle.w, state.paddle.h);

            ctx.fillStyle = '#ef4444';
            ctx.beginPath();
            ctx.arc(state.ball.x, state.ball.y, state.ball.r, 0, Math.PI * 2);
            ctx.fill();

            if (state.over) {
                ctx.fillStyle = 'rgba(0,0,0,0.55)';
                ctx.fillRect(0, 0, state.width, state.height);
                ctx.fillStyle = '#ffffff';
                ctx.font = '600 24px Poppins';
                ctx.textAlign = 'center';
                ctx.fillText('Breakout Over', state.width * 0.5, state.height * 0.5 - 8);
                ctx.font = '500 14px Poppins';
                ctx.fillText('Press Restart to try again', state.width * 0.5, state.height * 0.5 + 20);
            }
        },
        getStatus() {
            return `Breakout · Score: ${state.score} · Lives: ${state.lives} · Level: ${state.level}`;
        },
        restart() { fullReset(); },
        setPaused() { },
        destroy() {
            if (GAME_HUB.canvas && state.pointerMove) {
                GAME_HUB.canvas.removeEventListener('pointermove', state.pointerMove);
            }
            state.pointerMove = null;
        }
    };
}

function createDodgerGame() {
    const state = {
        ctx: null,
        width: 0,
        height: 0,
        player: { x: 0, y: 0, r: 13, vx: 0, vy: 0, speed: 300 },
        danger: [],
        spawnTimer: 0,
        score: 0,
        survival: 0,
        difficulty: 1,
        over: false,
        keys: new Set(),
        pointerMove: null
    };

    function reset() {
        state.player.x = state.width * 0.5;
        state.player.y = state.height * 0.7;
        state.player.vx = 0;
        state.player.vy = 0;
        state.danger = [];
        state.spawnTimer = 0;
        state.score = 0;
        state.survival = 0;
        state.difficulty = 1;
        state.over = false;
        state.keys.clear();
    }

    function spawnDanger() {
        const side = Math.floor(Math.random() * 4);
        const size = 10 + Math.random() * 10;
        const speed = 100 + Math.random() * 85 + state.difficulty * 8;
        let x = 0;
        let y = 0;
        let vx = 0;
        let vy = 0;
        if (side === 0) {
            x = -size;
            y = Math.random() * state.height;
            vx = speed;
            vy = (Math.random() - 0.5) * 80;
        } else if (side === 1) {
            x = state.width + size;
            y = Math.random() * state.height;
            vx = -speed;
            vy = (Math.random() - 0.5) * 80;
        } else if (side === 2) {
            x = Math.random() * state.width;
            y = -size;
            vx = (Math.random() - 0.5) * 80;
            vy = speed;
        } else {
            x = Math.random() * state.width;
            y = state.height + size;
            vx = (Math.random() - 0.5) * 80;
            vy = -speed;
        }
        state.danger.push({ x, y, vx, vy, r: size });
    }

    function applyControls(dt) {
        let ax = 0;
        let ay = 0;
        if (state.keys.has('arrowleft') || state.keys.has('a')) ax -= 1;
        if (state.keys.has('arrowright') || state.keys.has('d')) ax += 1;
        if (state.keys.has('arrowup') || state.keys.has('w')) ay -= 1;
        if (state.keys.has('arrowdown') || state.keys.has('s')) ay += 1;

        const length = Math.hypot(ax, ay) || 1;
        state.player.vx = (ax / length) * state.player.speed;
        state.player.vy = (ay / length) * state.player.speed;

        state.player.x += state.player.vx * dt;
        state.player.y += state.player.vy * dt;

        state.player.x = Math.max(state.player.r, Math.min(state.width - state.player.r, state.player.x));
        state.player.y = Math.max(state.player.r, Math.min(state.height - state.player.r, state.player.y));
    }

    function moveDanger(dt) {
        for (let i = state.danger.length - 1; i >= 0; i--) {
            const d = state.danger[i];
            d.x += d.vx * dt;
            d.y += d.vy * dt;
            if (
                d.x < -80 ||
                d.x > state.width + 80 ||
                d.y < -80 ||
                d.y > state.height + 80
            ) {
                state.danger.splice(i, 1);
            }
        }
    }

    function checkCollisions() {
        const p = state.player;
        for (let i = 0; i < state.danger.length; i++) {
            const d = state.danger[i];
            const dist = Math.hypot(d.x - p.x, d.y - p.y);
            if (dist <= d.r + p.r - 2) {
                state.over = true;
                maybeUpdateHighScore('dodger', state.score);
                playGameBeep(160, 0.09);
                return;
            }
        }
    }

    return {
        init(ctx, width, height) {
            state.ctx = ctx;
            state.width = width;
            state.height = height;
            reset();
            if (GAME_HUB.canvas) {
                state.pointerMove = (e) => {
                    const rect = GAME_HUB.canvas.getBoundingClientRect();
                    state.player.x = Math.max(state.player.r, Math.min(state.width - state.player.r, e.clientX - rect.left));
                    state.player.y = Math.max(state.player.r, Math.min(state.height - state.player.r, e.clientY - rect.top));
                };
                GAME_HUB.canvas.addEventListener('pointermove', state.pointerMove);
            }
        },
        resize(width, height) {
            state.width = width;
            state.height = height;
            state.player.x = Math.max(state.player.r, Math.min(state.width - state.player.r, state.player.x));
            state.player.y = Math.max(state.player.r, Math.min(state.height - state.player.r, state.player.y));
        },
        onKeyDown(e) {
            state.keys.add(e.key.toLowerCase());
            if (e.key === ' ' && state.over) {
                e.preventDefault();
                reset();
            }
        },
        onKeyUp(e) {
            state.keys.delete(e.key.toLowerCase());
        },
        update(dt) {
            if (state.over) return;

            state.survival += dt;
            state.score = Math.floor(state.survival * 10);
            maybeUpdateHighScore('dodger', state.score);
            state.difficulty = 1 + Math.floor(state.survival / 28);

            state.spawnTimer -= dt;
            const spawnEvery = Math.max(0.56, 1.36 - state.difficulty * 0.045);
            if (state.spawnTimer <= 0) {
                spawnDanger();
                if (Math.random() < Math.min(0.14, state.difficulty * 0.022)) spawnDanger();
                state.spawnTimer = spawnEvery;
            }

            applyControls(dt);
            moveDanger(dt);
            checkCollisions();
        },
        render() {
            const ctx = state.ctx;
            if (!ctx) return;
            ctx.clearRect(0, 0, state.width, state.height);
            ctx.fillStyle = 'rgba(20, 184, 166, 0.11)';
            ctx.fillRect(0, 0, state.width, state.height);

            state.danger.forEach((d) => {
                ctx.fillStyle = 'rgba(239, 68, 68, 0.82)';
                ctx.beginPath();
                ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2);
                ctx.fill();
            });

            ctx.fillStyle = '#2755d2';
            ctx.beginPath();
            ctx.arc(state.player.x, state.player.y, state.player.r, 0, Math.PI * 2);
            ctx.fill();

            if (state.over) {
                ctx.fillStyle = 'rgba(0,0,0,0.55)';
                ctx.fillRect(0, 0, state.width, state.height);
                ctx.fillStyle = '#ffffff';
                ctx.font = '600 24px Poppins';
                ctx.textAlign = 'center';
                ctx.fillText('Dodger Over', state.width * 0.5, state.height * 0.5 - 8);
                ctx.font = '500 14px Poppins';
                ctx.fillText('Press Restart to play again', state.width * 0.5, state.height * 0.5 + 20);
            }
        },
        getStatus() {
            return `Dodger · Score: ${state.score} · Difficulty: ${state.difficulty} · Hazards: ${state.danger.length}`;
        },
        restart() { reset(); },
        setPaused() { },
        destroy() {
            if (GAME_HUB.canvas && state.pointerMove) {
                GAME_HUB.canvas.removeEventListener('pointermove', state.pointerMove);
            }
            state.pointerMove = null;
        }
    };
}

function createTargetRushGame() {
    const state = {
        ctx: null,
        width: 0,
        height: 0,
        target: { x: 0, y: 0, r: 28 },
        timer: 45,
        score: 0,
        streak: 0,
        over: false,
        pulse: 0,
        pointerDown: null
    };

    function nextTarget() {
        const margin = Math.max(34, state.target.r + 8);
        state.target.x = margin + Math.random() * Math.max(1, state.width - margin * 2);
        state.target.y = margin + Math.random() * Math.max(1, state.height - margin * 2);
        state.target.r = Math.max(20, 28 - Math.min(8, Math.floor(state.score / 18)));
    }

    function reset() {
        state.timer = 45;
        state.score = 0;
        state.streak = 0;
        state.over = false;
        state.pulse = 0;
        state.target.r = 28;
        nextTarget();
    }

    function tryHit(clientX, clientY) {
        if (state.over) return;
        const rect = GAME_HUB.canvas ? GAME_HUB.canvas.getBoundingClientRect() : { left: 0, top: 0 };
        const x = clientX - rect.left;
        const y = clientY - rect.top;
        const hit = Math.hypot(x - state.target.x, y - state.target.y) <= state.target.r + 2;
        if (hit) {
            state.streak += 1;
            const bonus = state.streak >= 4 ? 2 : 1;
            state.score += bonus;
            state.timer = Math.min(60, state.timer + 0.55);
            maybeUpdateHighScore('targetrush', state.score);
            state.pulse = 1;
            playGameBeep(760, 0.03);
            nextTarget();
        } else {
            state.streak = 0;
            state.timer = Math.max(0, state.timer - 0.25);
            playGameBeep(260, 0.02);
        }
    }

    return {
        init(ctx, width, height) {
            state.ctx = ctx;
            state.width = width;
            state.height = height;
            reset();
            if (GAME_HUB.canvas) {
                state.pointerDown = (e) => {
                    tryHit(e.clientX, e.clientY);
                };
                GAME_HUB.canvas.addEventListener('pointerdown', state.pointerDown);
            }
        },
        resize(width, height) {
            state.width = width;
            state.height = height;
            nextTarget();
        },
        onKeyDown(e) {
            if (e.key === 'Enter' || e.code === 'Space') {
                e.preventDefault();
                tryHit(state.target.x + (GAME_HUB.canvas ? GAME_HUB.canvas.getBoundingClientRect().left : 0), state.target.y + (GAME_HUB.canvas ? GAME_HUB.canvas.getBoundingClientRect().top : 0));
            }
        },
        update(dt) {
            if (state.over) return;
            state.timer -= dt;
            state.pulse = Math.max(0, state.pulse - dt * 2.4);
            if (state.timer <= 0) {
                state.timer = 0;
                state.over = true;
                maybeUpdateHighScore('targetrush', state.score);
                playGameBeep(180, 0.1);
            }
        },
        render() {
            const ctx = state.ctx;
            if (!ctx) return;
            ctx.clearRect(0, 0, state.width, state.height);
            ctx.fillStyle = 'rgba(39, 85, 210, 0.09)';
            ctx.fillRect(0, 0, state.width, state.height);

            const glow = 8 + state.pulse * 10;
            ctx.save();
            ctx.shadowColor = 'rgba(20, 184, 166, 0.55)';
            ctx.shadowBlur = glow;
            ctx.fillStyle = '#14b8a6';
            ctx.beginPath();
            ctx.arc(state.target.x, state.target.y, state.target.r, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();

            ctx.strokeStyle = 'rgba(255,255,255,0.7)';
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.arc(state.target.x, state.target.y, state.target.r + 6, 0, Math.PI * 2);
            ctx.stroke();

            if (state.over) {
                ctx.fillStyle = 'rgba(0,0,0,0.55)';
                ctx.fillRect(0, 0, state.width, state.height);
                ctx.fillStyle = '#ffffff';
                ctx.font = '600 24px Poppins';
                ctx.textAlign = 'center';
                ctx.fillText('Time Up', state.width * 0.5, state.height * 0.5 - 8);
                ctx.font = '500 14px Poppins';
                ctx.fillText('Press Restart for another round', state.width * 0.5, state.height * 0.5 + 20);
            }
        },
        getStatus() {
            return `Target Rush · Score: ${state.score} · Time: ${state.timer.toFixed(1)}s · Streak: ${state.streak}`;
        },
        restart() { reset(); },
        setPaused() { },
        destroy() {
            if (GAME_HUB.canvas && state.pointerDown) {
                GAME_HUB.canvas.removeEventListener('pointerdown', state.pointerDown);
            }
            state.pointerDown = null;
        }
    };
}

function createPongGame() {
    const state = {
        ctx: null,
        width: 0,
        height: 0,
        player: { x: 20, y: 0, w: 12, h: 92, speed: 360 },
        ai: { x: 0, y: 0, w: 12, h: 92, speed: 290 },
        ball: { x: 0, y: 0, r: 8, vx: 260, vy: 180 },
        playerScore: 0,
        aiScore: 0,
        rounds: 0,
        over: false,
        keys: new Set(),
        pointerMove: null
    };

    function resetBall(toPlayer = Math.random() > 0.5) {
        state.ball.x = state.width * 0.5;
        state.ball.y = state.height * 0.5;
        const dir = toPlayer ? -1 : 1;
        const speedMul = 1 + Math.min(0.1, state.rounds * 0.008);
        state.ball.vx = 260 * dir * speedMul;
        state.ball.vy = (Math.random() * 180 - 90) * speedMul;
    }

    function reset() {
        state.playerScore = 0;
        state.aiScore = 0;
        state.rounds = 0;
        state.over = false;
        state.keys.clear();
        state.player.h = Math.max(72, Math.min(100, Math.floor(state.height * 0.2)));
        state.ai.h = state.player.h;
        state.player.y = (state.height - state.player.h) * 0.5;
        state.ai.y = (state.height - state.ai.h) * 0.5;
        state.ai.x = state.width - state.ai.w - 20;
        resetBall(false);
    }

    function movePaddles(dt) {
        let dir = 0;
        if (state.keys.has('arrowup') || state.keys.has('w')) dir -= 1;
        if (state.keys.has('arrowdown') || state.keys.has('s')) dir += 1;
        state.player.y += dir * state.player.speed * dt;
        state.player.y = Math.max(0, Math.min(state.height - state.player.h, state.player.y));

        const aiMid = state.ai.y + state.ai.h * 0.5;
        const delta = state.ball.y - aiMid;
        const aiDir = Math.sign(delta);
        state.ai.y += aiDir * state.ai.speed * dt;
        state.ai.y = Math.max(0, Math.min(state.height - state.ai.h, state.ai.y));
    }

    function paddleBounce(paddle, isPlayer) {
        const rel = (state.ball.y - paddle.y) / paddle.h;
        const angle = (Math.max(0.05, Math.min(0.95, rel)) - 0.5) * 1.35;
        const speed = Math.min(460, Math.hypot(state.ball.vx, state.ball.vy) * 1.008);
        const dir = isPlayer ? 1 : -1;
        state.ball.vx = Math.cos(angle) * speed * dir;
        state.ball.vy = Math.sin(angle) * speed;
        playGameBeep(580, 0.025);
    }

    function checkRoundEnd() {
        if (state.ball.x < -30) {
            state.aiScore += 1;
            state.rounds += 1;
            playGameBeep(180, 0.07);
            resetBall(false);
        } else if (state.ball.x > state.width + 30) {
            state.playerScore += 1;
            state.rounds += 1;
            maybeUpdateHighScore('pong', state.playerScore);
            playGameBeep(760, 0.04);
            resetBall(true);
        }

        if (state.playerScore >= 7 || state.aiScore >= 7) {
            state.over = true;
            maybeUpdateHighScore('pong', state.playerScore);
        }
    }

    return {
        init(ctx, width, height) {
            state.ctx = ctx;
            state.width = width;
            state.height = height;
            reset();
            if (GAME_HUB.canvas) {
                state.pointerMove = (e) => {
                    const rect = GAME_HUB.canvas.getBoundingClientRect();
                    const y = e.clientY - rect.top;
                    state.player.y = Math.max(0, Math.min(state.height - state.player.h, y - state.player.h * 0.5));
                };
                GAME_HUB.canvas.addEventListener('pointermove', state.pointerMove);
            }
        },
        resize(width, height) {
            state.width = width;
            state.height = height;
            state.player.h = Math.max(72, Math.min(100, Math.floor(state.height * 0.2)));
            state.ai.h = state.player.h;
            state.ai.x = state.width - state.ai.w - 20;
            state.player.y = Math.max(0, Math.min(state.height - state.player.h, state.player.y));
            state.ai.y = Math.max(0, Math.min(state.height - state.ai.h, state.ai.y));
            state.ball.x = Math.max(state.ball.r, Math.min(state.width - state.ball.r, state.ball.x));
            state.ball.y = Math.max(state.ball.r, Math.min(state.height - state.ball.r, state.ball.y));
        },
        onKeyDown(e) {
            state.keys.add(e.key.toLowerCase());
        },
        onKeyUp(e) {
            state.keys.delete(e.key.toLowerCase());
        },
        update(dt) {
            if (state.over) return;

            movePaddles(dt);

            state.ball.x += state.ball.vx * dt;
            state.ball.y += state.ball.vy * dt;

            if (state.ball.y - state.ball.r <= 0) {
                state.ball.y = state.ball.r;
                state.ball.vy = Math.abs(state.ball.vy);
            }
            if (state.ball.y + state.ball.r >= state.height) {
                state.ball.y = state.height - state.ball.r;
                state.ball.vy = -Math.abs(state.ball.vy);
            }

            if (
                state.ball.x - state.ball.r <= state.player.x + state.player.w &&
                state.ball.y >= state.player.y &&
                state.ball.y <= state.player.y + state.player.h &&
                state.ball.vx < 0
            ) {
                state.ball.x = state.player.x + state.player.w + state.ball.r;
                paddleBounce(state.player, true);
            }

            if (
                state.ball.x + state.ball.r >= state.ai.x &&
                state.ball.y >= state.ai.y &&
                state.ball.y <= state.ai.y + state.ai.h &&
                state.ball.vx > 0
            ) {
                state.ball.x = state.ai.x - state.ball.r;
                paddleBounce(state.ai, false);
            }

            checkRoundEnd();
        },
        render() {
            const ctx = state.ctx;
            if (!ctx) return;
            ctx.clearRect(0, 0, state.width, state.height);
            ctx.fillStyle = 'rgba(39, 85, 210, 0.10)';
            ctx.fillRect(0, 0, state.width, state.height);

            ctx.strokeStyle = 'rgba(255,255,255,0.35)';
            ctx.setLineDash([10, 12]);
            ctx.beginPath();
            ctx.moveTo(state.width * 0.5, 0);
            ctx.lineTo(state.width * 0.5, state.height);
            ctx.stroke();
            ctx.setLineDash([]);

            ctx.fillStyle = '#ffffff';
            ctx.fillRect(state.player.x, state.player.y, state.player.w, state.player.h);
            ctx.fillRect(state.ai.x, state.ai.y, state.ai.w, state.ai.h);

            ctx.fillStyle = '#14b8a6';
            ctx.beginPath();
            ctx.arc(state.ball.x, state.ball.y, state.ball.r, 0, Math.PI * 2);
            ctx.fill();

            ctx.fillStyle = 'rgba(255,255,255,0.9)';
            ctx.font = '600 26px Poppins';
            ctx.textAlign = 'center';
            ctx.fillText(`${state.playerScore} : ${state.aiScore}`, state.width * 0.5, 42);

            if (state.over) {
                ctx.fillStyle = 'rgba(0,0,0,0.55)';
                ctx.fillRect(0, 0, state.width, state.height);
                ctx.fillStyle = '#ffffff';
                ctx.font = '600 24px Poppins';
                ctx.fillText(state.playerScore > state.aiScore ? 'You Win' : 'AI Wins', state.width * 0.5, state.height * 0.5 - 8);
                ctx.font = '500 14px Poppins';
                ctx.fillText('Press Restart to play again', state.width * 0.5, state.height * 0.5 + 20);
            }
        },
        getStatus() {
            return `Pong · You ${state.playerScore} - ${state.aiScore} AI · First to 7`;
        },
        restart() { reset(); },
        setPaused() { },
        destroy() {
            if (GAME_HUB.canvas && state.pointerMove) {
                GAME_HUB.canvas.removeEventListener('pointermove', state.pointerMove);
            }
            state.pointerMove = null;
        }
    };
}

function createMemoryFlipGame() {
    const state = {
        ctx: null,
        width: 0,
        height: 0,
        cards: [],
        cols: 4,
        rows: 3,
        open: [],
        locked: false,
        lockTimer: 0,
        cardW: 0,
        cardH: 0,
        gap: 12,
        offsetX: 0,
        offsetY: 0,
        moves: 0,
        matches: 0,
        score: 0,
        over: false,
        pointerDown: null
    };

    function shuffle(values) {
        for (let i = values.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [values[i], values[j]] = [values[j], values[i]];
        }
        return values;
    }

    function layout() {
        const totalGapX = state.gap * (state.cols - 1);
        const totalGapY = state.gap * (state.rows - 1);
        const usableW = Math.max(280, state.width * 0.84);
        const usableH = Math.max(220, state.height * 0.74);
        state.cardW = Math.floor((usableW - totalGapX) / state.cols);
        state.cardH = Math.floor((usableH - totalGapY) / state.rows);
        const gridW = state.cardW * state.cols + totalGapX;
        const gridH = state.cardH * state.rows + totalGapY;
        state.offsetX = Math.floor((state.width - gridW) * 0.5);
        state.offsetY = Math.floor((state.height - gridH) * 0.5);
    }

    function reset() {
        state.open = [];
        state.locked = false;
        state.lockTimer = 0;
        state.moves = 0;
        state.matches = 0;
        state.over = false;
        const pairCount = (state.cols * state.rows) / 2;
        const pool = [];
        for (let i = 1; i <= pairCount; i++) {
            pool.push(i, i);
        }
        const vals = shuffle(pool);
        layout();
        state.cards = vals.map((val, i) => {
            const col = i % state.cols;
            const row = Math.floor(i / state.cols);
            return {
                value: val,
                revealed: false,
                matched: false,
                x: state.offsetX + col * (state.cardW + state.gap),
                y: state.offsetY + row * (state.cardH + state.gap)
            };
        });
    }

    function recalcPositions() {
        layout();
        state.cards.forEach((card, i) => {
            const col = i % state.cols;
            const row = Math.floor(i / state.cols);
            card.x = state.offsetX + col * (state.cardW + state.gap);
            card.y = state.offsetY + row * (state.cardH + state.gap);
        });
    }

    function pickCardAt(x, y) {
        if (state.over || state.locked) return;
        const card = state.cards.find((c) => (
            x >= c.x && x <= c.x + state.cardW && y >= c.y && y <= c.y + state.cardH
        ));
        if (!card || card.matched || card.revealed) return;

        card.revealed = true;
        state.open.push(card);
        playGameBeep(640, 0.02);

        if (state.open.length === 2) {
            state.moves += 1;
            if (state.open[0].value === state.open[1].value) {
                state.open[0].matched = true;
                state.open[1].matched = true;
                state.open = [];
                state.matches += 1;
                state.score += 20;
                maybeUpdateHighScore('memoryflip', state.score);
                playGameBeep(820, 0.04);
                if (state.matches >= (state.cols * state.rows) / 2) {
                    state.over = true;
                    const bonus = Math.max(0, 120 - state.moves * 4);
                    state.score += bonus;
                    maybeUpdateHighScore('memoryflip', state.score);
                }
            } else {
                state.locked = true;
                state.lockTimer = 0.65;
            }
        }
    }

    return {
        init(ctx, width, height) {
            state.ctx = ctx;
            state.width = width;
            state.height = height;
            reset();
            if (GAME_HUB.canvas) {
                state.pointerDown = (e) => {
                    const rect = GAME_HUB.canvas.getBoundingClientRect();
                    pickCardAt(e.clientX - rect.left, e.clientY - rect.top);
                };
                GAME_HUB.canvas.addEventListener('pointerdown', state.pointerDown);
            }
        },
        resize(width, height) {
            state.width = width;
            state.height = height;
            recalcPositions();
        },
        onKeyDown() { },
        update(dt) {
            if (!state.locked) return;
            state.lockTimer -= dt;
            if (state.lockTimer <= 0) {
                state.locked = false;
                state.open.forEach((card) => { card.revealed = false; });
                state.open = [];
            }
        },
        render() {
            const ctx = state.ctx;
            if (!ctx) return;
            ctx.clearRect(0, 0, state.width, state.height);
            ctx.fillStyle = 'rgba(20, 184, 166, 0.10)';
            ctx.fillRect(0, 0, state.width, state.height);

            state.cards.forEach((card) => {
                const faceUp = card.revealed || card.matched;
                ctx.fillStyle = faceUp ? 'rgba(39, 85, 210, 0.78)' : 'rgba(255,255,255,0.2)';
                ctx.fillRect(card.x, card.y, state.cardW, state.cardH);
                ctx.strokeStyle = 'rgba(255,255,255,0.25)';
                ctx.strokeRect(card.x + 0.5, card.y + 0.5, state.cardW - 1, state.cardH - 1);
                if (faceUp) {
                    ctx.fillStyle = '#ffffff';
                    ctx.font = `600 ${Math.max(18, Math.floor(state.cardH * 0.28))}px Poppins`;
                    ctx.textAlign = 'center';
                    ctx.fillText(String(card.value), card.x + state.cardW * 0.5, card.y + state.cardH * 0.62);
                }
            });

            if (state.over) {
                ctx.fillStyle = 'rgba(0,0,0,0.52)';
                ctx.fillRect(0, 0, state.width, state.height);
                ctx.fillStyle = '#ffffff';
                ctx.font = '600 24px Poppins';
                ctx.textAlign = 'center';
                ctx.fillText('All Pairs Matched', state.width * 0.5, state.height * 0.5 - 8);
                ctx.font = '500 14px Poppins';
                ctx.fillText('Press Restart for a new shuffle', state.width * 0.5, state.height * 0.5 + 20);
            }
        },
        getStatus() {
            return `Memory Flip · Score: ${state.score} · Moves: ${state.moves} · Pairs: ${state.matches}/${(state.cols * state.rows) / 2}`;
        },
        restart() { reset(); },
        setPaused() { },
        destroy() {
            if (GAME_HUB.canvas && state.pointerDown) {
                GAME_HUB.canvas.removeEventListener('pointerdown', state.pointerDown);
            }
            state.pointerDown = null;
        }
    };
}

function createLaneEscapeGame() {
    const state = {
        ctx: null,
        width: 0,
        height: 0,
        lanes: 3,
        laneCenters: [],
        playerLane: 1,
        playerY: 0,
        obstacles: [],
        spawnTimer: 0,
        speed: 240,
        score: 0,
        over: false,
        pointerDown: null
    };

    function updateLaneCenters() {
        const margin = Math.max(30, Math.floor(state.width * 0.1));
        const laneW = (state.width - margin * 2) / state.lanes;
        state.laneCenters = Array.from({ length: state.lanes }, (_, i) => margin + laneW * (i + 0.5));
    }

    function reset() {
        updateLaneCenters();
        state.playerLane = 1;
        state.playerY = state.height - Math.max(48, Math.floor(state.height * 0.13));
        state.obstacles = [];
        state.spawnTimer = 0;
        state.speed = 200;
        state.score = 0;
        state.over = false;
    }

    function spawnObstacle() {
        const lane = Math.floor(Math.random() * state.lanes);
        const w = Math.max(28, Math.floor(state.width * 0.06));
        const h = Math.max(36, Math.floor(state.height * 0.08));
        state.obstacles.push({ lane, y: -h - 8, w, h });
    }

    function shiftLane(dir) {
        if (state.over) return;
        state.playerLane = Math.max(0, Math.min(state.lanes - 1, state.playerLane + dir));
        playGameBeep(530, 0.02);
    }

    function playerRect() {
        const w = Math.max(30, Math.floor(state.width * 0.065));
        const h = Math.max(40, Math.floor(state.height * 0.085));
        return {
            x: state.laneCenters[state.playerLane] - w * 0.5,
            y: state.playerY - h * 0.5,
            w,
            h
        };
    }

    function collides(a, b) {
        return (
            a.x < b.x + b.w &&
            a.x + a.w > b.x &&
            a.y < b.y + b.h &&
            a.y + a.h > b.y
        );
    }

    return {
        init(ctx, width, height) {
            state.ctx = ctx;
            state.width = width;
            state.height = height;
            reset();
            if (GAME_HUB.canvas) {
                state.pointerDown = (e) => {
                    const rect = GAME_HUB.canvas.getBoundingClientRect();
                    const x = e.clientX - rect.left;
                    const nearest = state.laneCenters.reduce((best, cx, i) => (
                        Math.abs(x - cx) < Math.abs(x - state.laneCenters[best]) ? i : best
                    ), 0);
                    if (nearest < state.playerLane) shiftLane(-1);
                    if (nearest > state.playerLane) shiftLane(1);
                };
                GAME_HUB.canvas.addEventListener('pointerdown', state.pointerDown);
            }
        },
        resize(width, height) {
            state.width = width;
            state.height = height;
            updateLaneCenters();
            state.playerY = state.height - Math.max(48, Math.floor(state.height * 0.13));
            state.playerLane = Math.max(0, Math.min(state.lanes - 1, state.playerLane));
        },
        onKeyDown(e) {
            const key = e.key.toLowerCase();
            if (e.key === 'ArrowLeft' || key === 'a') shiftLane(-1);
            if (e.key === 'ArrowRight' || key === 'd') shiftLane(1);
        },
        update(dt) {
            if (state.over) return;

            state.score += dt * 7.2;
            maybeUpdateHighScore('laneescape', Math.floor(state.score));
            state.speed = Math.min(340, 200 + state.score * 0.28);

            state.spawnTimer -= dt;
            const spawnEvery = Math.max(0.5, 1.12 - state.score * 0.0011);
            if (state.spawnTimer <= 0) {
                spawnObstacle();
                if (Math.random() < Math.min(0.12, state.score / 520)) spawnObstacle();
                state.spawnTimer = spawnEvery;
            }

            const player = playerRect();
            for (let i = state.obstacles.length - 1; i >= 0; i--) {
                const o = state.obstacles[i];
                o.y += state.speed * dt;
                const ox = state.laneCenters[o.lane] - o.w * 0.5;
                const rect = { x: ox, y: o.y, w: o.w, h: o.h };
                if (collides(player, rect)) {
                    state.over = true;
                    maybeUpdateHighScore('laneescape', Math.floor(state.score));
                    playGameBeep(170, 0.09);
                    return;
                }
                if (o.y > state.height + 24) {
                    state.obstacles.splice(i, 1);
                }
            }
        },
        render() {
            const ctx = state.ctx;
            if (!ctx) return;
            ctx.clearRect(0, 0, state.width, state.height);
            ctx.fillStyle = 'rgba(17,24,39,0.85)';
            ctx.fillRect(0, 0, state.width, state.height);

            for (let i = 0; i < state.lanes; i++) {
                const x = state.laneCenters[i];
                ctx.strokeStyle = 'rgba(255,255,255,0.18)';
                ctx.setLineDash([9, 10]);
                ctx.beginPath();
                ctx.moveTo(x, 0);
                ctx.lineTo(x, state.height);
                ctx.stroke();
            }
            ctx.setLineDash([]);

            const player = playerRect();
            ctx.fillStyle = '#14b8a6';
            ctx.fillRect(player.x, player.y, player.w, player.h);

            state.obstacles.forEach((o) => {
                const ox = state.laneCenters[o.lane] - o.w * 0.5;
                ctx.fillStyle = '#ef4444';
                ctx.fillRect(ox, o.y, o.w, o.h);
            });

            if (state.over) {
                ctx.fillStyle = 'rgba(0,0,0,0.55)';
                ctx.fillRect(0, 0, state.width, state.height);
                ctx.fillStyle = '#ffffff';
                ctx.font = '600 24px Poppins';
                ctx.textAlign = 'center';
                ctx.fillText('Crash!', state.width * 0.5, state.height * 0.5 - 8);
                ctx.font = '500 14px Poppins';
                ctx.fillText('Press Restart to run again', state.width * 0.5, state.height * 0.5 + 20);
            }
        },
        getStatus() {
            return `Lane Escape · Score: ${Math.floor(state.score)} · Speed: ${Math.floor(state.speed)} · Obstacles: ${state.obstacles.length}`;
        },
        restart() { reset(); },
        setPaused() { },
        destroy() {
            if (GAME_HUB.canvas && state.pointerDown) {
                GAME_HUB.canvas.removeEventListener('pointerdown', state.pointerDown);
            }
            state.pointerDown = null;
        }
    };
}

function createOfflineRunnerGame() {
    const state = {
        ctx: null,
        width: 0,
        height: 0,
        groundY: 0,
        gravity: 2200,
        jumpImpulse: 760,
        baseSpeed: 290,
        speed: 290,
        scoreFloat: 0,
        score: 0,
        over: false,
        player: {
            x: 78,
            y: 0,
            standingW: 42,
            standingH: 46,
            duckingW: 56,
            duckingH: 28,
            w: 42,
            h: 46,
            vy: 0,
            onGround: true,
            isDucking: false,
            legPhase: 0
        },
        obstacles: [],
        clouds: [],
        groundBits: [],
        spawnTimer: 0,
        nextGap: 0,
        distanceToNextObstacle: 0,
        elapsed: 0,
        roadPhase: 0,
        highScore: 0,
        isNight: false,
        birdFlap: 0,
        pointerDown: null
    };

    function formatScore(value) {
        return String(Math.max(0, value | 0)).padStart(5, '0');
    }

    function syncPlayerFloor() {
        state.player.y = state.groundY - state.player.h;
        if (state.player.y < 0) state.player.y = 0;
    }

    function setDuck(isDucking) {
        const player = state.player;
        if (!player.onGround) return;
        if (isDucking === player.isDucking) return;

        player.isDucking = isDucking;
        player.w = isDucking ? player.duckingW : player.standingW;
        player.h = isDucking ? player.duckingH : player.standingH;
        syncPlayerFloor();
    }

    function reset() {
        state.groundY = Math.floor(state.height * 0.78);
        state.player.w = state.player.standingW;
        state.player.h = state.player.standingH;
        state.player.isDucking = false;
        syncPlayerFloor();
        state.player.vy = 0;
        state.player.onGround = true;
        state.player.legPhase = 0;
        state.obstacles = [];
        state.clouds = [];
        state.groundBits = [];
        state.spawnTimer = 0;
        state.nextGap = 0;
        state.distanceToNextObstacle = 340;
        state.elapsed = 0;
        state.roadPhase = 0;
        state.speed = state.baseSpeed;
        state.scoreFloat = 0;
        state.score = 0;
        state.over = false;
        state.isNight = false;
        state.birdFlap = 0;
        state.highScore = getGameHighScore('offlinerunner');

        for (let i = 0; i < 4; i++) {
            state.clouds.push({
                x: Math.random() * state.width,
                y: 28 + Math.random() * (state.height * 0.35),
                w: 34 + Math.random() * 26,
                v: 18 + Math.random() * 12
            });
        }

        for (let i = 0; i < 16; i++) {
            state.groundBits.push({
                x: Math.random() * state.width,
                y: state.groundY + 6 + Math.random() * 14,
                w: 4 + Math.random() * 10,
                h: 1 + Math.random() * 3,
                v: 0.72 + Math.random() * 0.5
            });
        }
    }

    function jump() {
        if (state.over) {
            reset();
            return;
        }
        if (!state.player.onGround) return;
        setDuck(false);
        state.player.vy = -state.jumpImpulse;
        state.player.onGround = false;
        playGameBeep(720, 0.03);
    }

    function spawnObstacle(type = 'cactus') {
        if (type === 'bird') {
            const flightBand = Math.random();
            const h = 20;
            const w = 38;
            const y = state.groundY - (flightBand < 0.28 ? 34 : flightBand < 0.72 ? 64 : 92);
            state.obstacles.push({ x: state.width + 12, y, w, h, type: 'bird', passed: false, flap: Math.random() * Math.PI * 2 });
            return;
        }

        const shape = Math.random();
        if (shape < 0.35) {
            const h = 34;
            const w = 16;
            state.obstacles.push({ x: state.width + 12, y: state.groundY - h, w, h, type: 'cactus', passed: false });
        } else if (shape < 0.7) {
            const h = 46;
            const w = 20;
            state.obstacles.push({ x: state.width + 12, y: state.groundY - h, w, h, type: 'cactus', passed: false });
        } else {
            const h = 38;
            const w = 14;
            state.obstacles.push({ x: state.width + 12, y: state.groundY - h, w, h, type: 'cactus', passed: false });
            state.obstacles.push({ x: state.width + 30, y: state.groundY - h, w, h, type: 'cactus', passed: false });
        }
    }

    function collide(a, b) {
        return (
            a.x < b.x + b.w &&
            a.x + a.w > b.x &&
            a.y < b.y + b.h &&
            a.y + a.h > b.y
        );
    }

    return {
        init(ctx, width, height) {
            state.ctx = ctx;
            state.width = width;
            state.height = height;
            reset();
            if (GAME_HUB.canvas) {
                state.pointerDown = () => jump();
                GAME_HUB.canvas.addEventListener('pointerdown', state.pointerDown);
            }
        },
        resize(width, height) {
            state.width = width;
            state.height = height;
            const prevGround = state.groundY || Math.floor(height * 0.78);
            state.groundY = Math.floor(state.height * 0.78);
            state.player.y += state.groundY - prevGround;
            if (state.player.y > state.groundY - state.player.h) {
                syncPlayerFloor();
                state.player.vy = 0;
                state.player.onGround = true;
            }
            state.groundBits.forEach((bit) => {
                bit.y = state.groundY + 6 + Math.random() * 14;
            });
        },
        onKeyDown(e) {
            const key = e.key.toLowerCase();
            if (e.key === 'ArrowUp' || e.code === 'Space' || key === 'w') {
                e.preventDefault();
                jump();
            } else if (e.key === 'ArrowDown' || key === 's') {
                e.preventDefault();
                setDuck(true);
            }
        },
        onKeyUp(e) {
            const key = e.key.toLowerCase();
            if (e.key === 'ArrowDown' || key === 's') {
                e.preventDefault();
                setDuck(false);
            }
        },
        update(dt) {
            if (state.over) return;

            state.elapsed += dt;
            state.scoreFloat += dt * 46;
            state.score = Math.floor(state.scoreFloat);
            const targetSpeed = Math.min(570, state.baseSpeed + state.elapsed * 11 + state.score * 0.07);
            state.speed += (targetSpeed - state.speed) * Math.min(1, dt * 3.2);
            state.isNight = Math.floor(state.score / 1000) % 2 === 1;
            state.roadPhase = (state.roadPhase + state.speed * dt) % 36;

            const gravityScale = state.player.vy > 0 ? 1.1 : 1;
            state.player.vy += state.gravity * gravityScale * dt;
            state.player.y += state.player.vy * dt;
            state.player.legPhase += dt * (state.speed / 120);
            if (state.player.y >= state.groundY - state.player.h) {
                syncPlayerFloor();
                state.player.vy = 0;
                state.player.onGround = true;
            }

            state.distanceToNextObstacle -= state.speed * dt;
            if (state.distanceToNextObstacle <= 0) {
                const canBird = state.score > 1200;
                const spawnBird = canBird && Math.random() < 0.08;
                spawnObstacle(spawnBird ? 'bird' : 'cactus');
                const baseGap = Math.max(240, 380 - state.score * 0.035);
                state.distanceToNextObstacle = baseGap + Math.random() * 190;
            }

            const playerBox = {
                x: state.player.x + 8,
                y: state.player.y + 6,
                w: Math.max(12, state.player.w - 14),
                h: Math.max(10, state.player.h - 8)
            };
            for (let i = state.obstacles.length - 1; i >= 0; i--) {
                const obstacle = state.obstacles[i];
                obstacle.x -= state.speed * dt;
                if (obstacle.type === 'bird') {
                    obstacle.flap += dt * 11;
                }

                if (!obstacle.passed && obstacle.x + obstacle.w < state.player.x) {
                    obstacle.passed = true;
                    playGameBeep(560, 0.012);
                }

                if (collide(playerBox, obstacle)) {
                    state.over = true;
                    maybeUpdateHighScore('offlinerunner', state.score);
                    playGameBeep(160, 0.09);
                    return;
                }

                if (obstacle.x + obstacle.w < -20) {
                    state.obstacles.splice(i, 1);
                }
            }

            state.highScore = maybeUpdateHighScore('offlinerunner', state.score);

            state.birdFlap += dt * 12;

            state.clouds.forEach((cloud) => {
                cloud.x -= cloud.v * dt;
                if (cloud.x + cloud.w < -10) {
                    cloud.x = state.width + Math.random() * 80;
                    cloud.y = 28 + Math.random() * (state.height * 0.35);
                    cloud.w = 34 + Math.random() * 26;
                    cloud.v = 18 + Math.random() * 12;
                }
            });

            state.groundBits.forEach((bit) => {
                bit.x -= state.speed * bit.v * dt;
                if (bit.x + bit.w < -12) {
                    bit.x = state.width + Math.random() * 40;
                    bit.y = state.groundY + 6 + Math.random() * 14;
                    bit.w = 4 + Math.random() * 10;
                    bit.h = 1 + Math.random() * 3;
                    bit.v = 0.72 + Math.random() * 0.5;
                }
            });
        },
        render() {
            const ctx = state.ctx;
            if (!ctx) return;
            ctx.clearRect(0, 0, state.width, state.height);

            const sky = state.isNight ? '#0b1020' : '#f8fafc';
            const ink = state.isNight ? '#e5e7eb' : '#111827';
            const subInk = state.isNight ? 'rgba(229, 231, 235, 0.45)' : 'rgba(17, 24, 39, 0.42)';

            ctx.fillStyle = sky;
            ctx.fillRect(0, 0, state.width, state.height);

            ctx.fillStyle = state.isNight ? 'rgba(255,255,255,0.15)' : 'rgba(100, 116, 139, 0.16)';
            state.clouds.forEach((cloud) => {
                ctx.fillRect(cloud.x, cloud.y, cloud.w, 12);
            });

            ctx.strokeStyle = subInk;
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.moveTo(0, state.groundY + 0.5);
            ctx.lineTo(state.width, state.groundY + 0.5);
            ctx.stroke();

            ctx.fillStyle = subInk;
            for (let x = -state.roadPhase; x < state.width + 36; x += 36) {
                ctx.fillRect(Math.round(x), state.groundY + 3, 20, 2);
            }

            ctx.fillStyle = subInk;
            state.groundBits.forEach((bit) => {
                ctx.fillRect(Math.round(bit.x), Math.round(bit.y), bit.w, bit.h);
            });

            ctx.fillStyle = ink;
            state.obstacles.forEach((obstacle) => {
                if (obstacle.type === 'bird') {
                    const wingUp = Math.sin(obstacle.flap || state.birdFlap) > 0;
                    const ox = Math.round(obstacle.x);
                    const oy = Math.round(obstacle.y);
                    ctx.fillRect(ox + 8, oy + 7, 18, 7);
                    ctx.fillRect(ox + 20, oy + 4, 10, 5);
                    ctx.fillRect(ox + 4, oy + (wingUp ? 2 : 10), 10, 3);
                    ctx.fillRect(ox + 12, oy + (wingUp ? 10 : 2), 12, 3);
                } else {
                    const ox = Math.round(obstacle.x);
                    const oy = Math.round(obstacle.y);
                    ctx.fillRect(ox + 3, oy + 8, obstacle.w - 6, obstacle.h - 8);
                    ctx.fillRect(ox, oy + 14, 6, 10);
                    ctx.fillRect(ox + obstacle.w - 6, oy + 20, 6, 10);
                }
            });

            const player = state.player;
            ctx.fillStyle = ink;
            if (player.isDucking) {
                const px = Math.round(player.x);
                const py = Math.round(player.y);
                ctx.fillRect(px + 4, py + 8, 34, 14);
                ctx.fillRect(px + 30, py + 4, 16, 10);
                ctx.fillRect(px + 46, py + 10, 8, 4);
                ctx.fillRect(px + 10, py + 20, 12, 6);
                ctx.fillRect(px + 26, py + 20, 12, 6);
            } else {
                const legSwap = Math.floor(player.legPhase) % 2 === 0;
                const px = Math.round(player.x);
                const py = Math.round(player.y);
                ctx.fillRect(px + 6, py + 6, 22, 30);
                ctx.fillRect(px + 22, py, 18, 14);
                ctx.fillRect(px + 38, py + 6, 6, 4);
                ctx.fillRect(px + 12, py + 36, 8, legSwap ? 10 : 6);
                ctx.fillRect(px + 22, py + 36, 8, legSwap ? 6 : 10);
            }

            ctx.textAlign = 'right';
            ctx.font = '700 18px ui-monospace, SFMono-Regular, Menlo, monospace';
            const scoreText = formatScore(state.score);
            const hiText = `HI ${formatScore(state.highScore)}`;
            ctx.fillStyle = subInk;
            ctx.fillText(hiText, state.width - 128, 30);
            ctx.fillStyle = ink;
            ctx.fillText(scoreText, state.width - 20, 30);

            if (state.over) {
                ctx.fillStyle = ink;
                ctx.font = '700 26px ui-monospace, SFMono-Regular, Menlo, monospace';
                ctx.textAlign = 'center';
                ctx.fillText('GAME OVER', state.width * 0.5, state.height * 0.47);
                ctx.font = '600 13px ui-monospace, SFMono-Regular, Menlo, monospace';
                ctx.fillText('Press Restart / Space / Tap', state.width * 0.5, state.height * 0.53);
            }
        },
        getStatus() {
            return `Offline Runner · ${state.isNight ? 'Night' : 'Day'} · Score: ${state.score} · HI: ${state.highScore}`;
        },
        restart() { reset(); },
        setPaused(paused) {
            if (!paused) return;
            setDuck(false);
        },
        destroy() {
            if (GAME_HUB.canvas && state.pointerDown) {
                GAME_HUB.canvas.removeEventListener('pointerdown', state.pointerDown);
            }
            state.pointerDown = null;
        }
    };
}




window.portfolioGameHub = {
    mount: initializeGameHub,
    open: openGameHub,
    close: closeGameHub
};
})();
