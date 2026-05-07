// -*- coding: utf-8 -*-
/**
 * 赛博消消乐 - 主入口
 * 初始化所有系统并启动游戏
 */

// 确保加载完成后显示主菜单（防止卡在加载页）
function ensureShowMainMenu() {
    const loadingScreen = document.getElementById('loading-screen');
    const mainMenu = document.getElementById('main-menu');
    if (loadingScreen && !loadingScreen.classList.contains('hidden')) {
        loadingScreen.classList.add('hidden');
        if (mainMenu) {
            mainMenu.classList.remove('hidden');
            mainMenu.style.display = 'block';
        }
        if (typeof uiManager !== 'undefined') {
            uiManager.updatePointsDisplay?.();
        }
    }
}

// 等待DOM加载完成
document.addEventListener('DOMContentLoaded', async () => {
    console.log('赛博消消乐 - 初始化中...');
    
    try {
        // 初始化粒子系统（背景效果）
        const particleCanvas = document.getElementById('particle-canvas');
        if (particleCanvas && typeof particleSystem !== 'undefined') {
            particleSystem.init(particleCanvas);
        }
        
        // 初始化UI管理器
        uiManager.init();
        
        // 初始化游戏引擎
        const gameCanvas = document.getElementById('game-canvas');
        if (gameCanvas && typeof gameEngine !== 'undefined') {
            gameEngine.init(gameCanvas);
        }
        
        // 模拟加载并显示主菜单（带超时保护，5秒后强制进入）
        await Promise.race([
            uiManager.simulateLoading(),
            new Promise(resolve => setTimeout(resolve, 5000))
        ]);
        ensureShowMainMenu();
        
        // 更新积分显示
        uiManager.updatePointsDisplay();
        
        // 检查并显示每日登录奖励
        uiManager.checkAndShowDailyReward();
        
        console.log('赛博消消乐 - 初始化完成！');
        
    } catch (error) {
        console.error('初始化失败:', error);
        ensureShowMainMenu();
    }
});

// 处理窗口大小变化
window.addEventListener('resize', () => {
    // 更新粒子系统画布大小
    const particleCanvas = document.getElementById('particle-canvas');
    if (particleCanvas) {
        particleCanvas.width = window.innerWidth;
        particleCanvas.height = window.innerHeight;
    }
    
    // 如果正在游戏中，更新棋盘大小
    if (gameEngine.status === GameStatus.PLAYING || gameEngine.status === GameStatus.PAUSED) {
        if (gameEngine.gameMode === GameMode.TIMED_CHALLENGE) {
            const gridSize = gameEngine.getGridSizeForScreen(TimedChallengeConfig.GRID_SIZE);
            gameEngine.adjustBoardSize(gridSize);
            boardManager.updateAllPositions();

            const canvasSize = boardManager.getCanvasSize();
            const gameCanvas = document.getElementById('game-canvas');
            if (gameCanvas) {
                gameCanvas.width = canvasSize;
                gameCanvas.height = canvasSize;
            }
            const effectsCanvas = document.getElementById('game-effects-canvas');
            if (effectsCanvas) {
                effectsCanvas.width = canvasSize;
                effectsCanvas.height = canvasSize;
            }
        } else {
            const levelData = getLevelData(gameEngine.currentLevel);
            if (levelData) {
                const gridSize = gameEngine.getGridSizeForScreen(levelData.gridSize);
                gameEngine.adjustBoardSize(gridSize);
                boardManager.updateAllPositions();

                const canvasSize = boardManager.getCanvasSize();
                const gameCanvas = document.getElementById('game-canvas');
                if (gameCanvas) {
                    gameCanvas.width = canvasSize;
                    gameCanvas.height = canvasSize;
                }
                const effectsCanvas = document.getElementById('game-effects-canvas');
                if (effectsCanvas) {
                    effectsCanvas.width = canvasSize;
                    effectsCanvas.height = canvasSize;
                }
            }
        }
    }
});

// 处理可见性变化（切换标签页时暂停）
document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
        if (gameEngine.status === GameStatus.PLAYING) {
            gameEngine.pauseGame();
        }
        audioManager.stopBGM();
    }
});

// 处理键盘事件
document.addEventListener('keydown', (e) => {
    // ESC 键暂停/继续
    if (e.key === 'Escape') {
        if (gameEngine.status === GameStatus.PLAYING) {
            gameEngine.pauseGame();
        } else if (gameEngine.status === GameStatus.PAUSED) {
            gameEngine.resumeGame();
        }
    }
    
    // R 键重新开始
    if (e.key === 'r' || e.key === 'R') {
        if (gameEngine.status === GameStatus.PLAYING || 
            gameEngine.status === GameStatus.PAUSED) {
            uiManager.hidePauseModal();
            gameEngine.restartLevel();
        }
    }
    
    // 数字键使用道具
    if (gameEngine.status === GameStatus.PLAYING) {
        switch (e.key) {
            case '1':
                gameEngine.useQuantumShuffle();
                break;
            case '2':
                gameEngine.activateHammer();
                break;
            case '3':
                gameEngine.activateForceSwap();
                break;
        }
    }
});

// 防止页面滚动（触摸设备）
document.body.addEventListener('touchmove', (e) => {
    if (e.target.closest('#game-canvas')) {
        e.preventDefault();
    }
}, { passive: false });

// 首次点击时初始化音频上下文（浏览器策略要求）
document.addEventListener('click', () => {
    audioManager.init();
    audioManager.resume();
}, { once: true });

document.addEventListener('touchstart', () => {
    audioManager.init();
    audioManager.resume();
}, { once: true });
