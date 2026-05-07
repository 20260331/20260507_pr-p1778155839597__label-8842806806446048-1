// -*- coding: utf-8 -*-
/**
 * 赛博消消乐 - UI 管理器
 */

class UIManager {
    constructor() {
        this.elements = {};
        this.toastTimeout = null;
    }
    
    // 初始化UI元素引用
    init() {
        this.elements = {
            // 屏幕
            loadingScreen: document.getElementById('loading-screen'),
            mainMenu: document.getElementById('main-menu'),
            levelSelect: document.getElementById('level-select'),
            gameScreen: document.getElementById('game-screen'),
            
            // 加载
            loadingBar: document.querySelector('.loading-bar'),
            
            // 游戏UI
            scoreValue: document.getElementById('score-value'),
            movesValue: document.getElementById('moves-value'),
            targetText: document.getElementById('target-text'),
            targetProgress: document.getElementById('target-progress'),
            pointsDisplay: document.getElementById('points-display'),
            
            // 限时挑战倒计时显示
            timerDisplay: document.getElementById('timer-display'),

            // 关卡目标区域（限时模式下隐藏）
            targetBox: document.getElementById('target-box'),
            
            // 关卡网格
            levelsGrid: document.getElementById('levels-grid'),
            
            // 道具按钮
            itemShuffle: document.getElementById('item-shuffle'),
            itemHammer: document.getElementById('item-hammer'),
            itemSwap: document.getElementById('item-swap'),
            
            // 进度条
            targetBar: document.getElementById('target-bar'),
            
            // 弹窗
            pauseModal: document.getElementById('pause-modal'),
            resultModal: document.getElementById('result-modal'),
            confirmModal: document.getElementById('confirm-modal'),
            dailyRewardModal: document.getElementById('daily-reward-modal'),
            shopModal: document.getElementById('shop-modal'),
            skinModal: document.getElementById('skin-modal'),
            rankingModal: document.getElementById('ranking-modal'),
            
            // Toast容器
            toastContainer: document.getElementById('toast-container')
        };
        
        this.bindEvents();
        this.subscribeEvents();
    }
    
    // 订阅事件总线事件
    subscribeEvents() {
        eventBus.on(GameEvents.ITEM_UPDATE, (items) => {
            this.updateItemUI({ items });
        });

        /**
         * 监听计时器 TICK 事件，更新倒计时显示
         * payload: { remaining: number }
         */
        eventBus.on(TimerEvents.TICK, (data) => {
            this.updateTimerDisplay(data.remaining);
        });

        /**
         * 监听计时器 WARNING 事件，倒计时 ≤10 秒时高亮警告
         * payload: { remaining: number }
         */
        eventBus.on(TimerEvents.WARNING, (data) => {
            if (this.elements.timerDisplay) {
                this.elements.timerDisplay.classList.add('timer-warning');
            }
        });

        /**
         * 监听限时挑战结束事件，显示得分排名弹窗
         * payload: { score, rank, isNewBest, ranking }
         */
        eventBus.on(GameEvents.CHALLENGE_END, (data) => {
            setTimeout(() => {
                this.showRankingModal(data);
            }, 500);
        });
    }
    
    // 绑定事件
    bindEvents() {
        // 主菜单按钮
        document.getElementById('btn-start')?.addEventListener('click', () => {
            audioManager.playClick();
            this.showLevelSelect();
        });
        
        document.getElementById('btn-settings')?.addEventListener('click', () => {
            audioManager.playClick();
            this.toggleSettings();
        });
        
        // 每日奖励按钮
        document.getElementById('btn-daily-reward')?.addEventListener('click', () => {
            audioManager.playClick();
            this.showDailyRewardModal();
        });
        
        // 商店按钮
        document.getElementById('btn-shop')?.addEventListener('click', () => {
            audioManager.playClick();
            this.showShopModal();
        });
        
        // 皮肤按钮
        document.getElementById('btn-skin')?.addEventListener('click', () => {
            audioManager.playClick();
            this.showSkinModal();
        });
        
        // 限时挑战按钮
        document.getElementById('btn-timed-challenge')?.addEventListener('click', () => {
            audioManager.playClick();
            this.startTimedChallenge();
        });
        
        // 返回主菜单按钮
        document.getElementById('btn-back-menu')?.addEventListener('click', () => {
            audioManager.playClick();
            this.showMainMenu();
        });
        
        // 游戏控制按钮
        document.getElementById('btn-pause')?.addEventListener('click', () => {
            audioManager.playClick();
            gameEngine.pauseGame();
        });
        
        document.getElementById('btn-sound')?.addEventListener('click', () => {
            const muted = audioManager.toggleMute();
            this.updateSoundButton(muted);
        });
        
        document.getElementById('btn-home')?.addEventListener('click', () => {
            audioManager.playClick();
            this.confirmExit();
        });
        
        // 道具按钮
        this.elements.itemShuffle?.addEventListener('click', () => {
            audioManager.playClick();
            gameEngine.useQuantumShuffle();
        });
        
        this.elements.itemHammer?.addEventListener('click', () => {
            audioManager.playClick();
            gameEngine.activateHammer();
        });
        
        this.elements.itemSwap?.addEventListener('click', () => {
            audioManager.playClick();
            gameEngine.activateForceSwap();
        });
        
        // 暂停弹窗按钮
        document.getElementById('btn-resume')?.addEventListener('click', () => {
            audioManager.playClick();
            gameEngine.resumeGame();
        });
        
        document.getElementById('btn-restart')?.addEventListener('click', () => {
            audioManager.playClick();
            this.hidePauseModal();
            gameEngine.restartLevel();
        });
        
        document.getElementById('btn-quit')?.addEventListener('click', () => {
            audioManager.playClick();
            this.hidePauseModal();
            audioManager.stopBGM();
            if (gameEngine.gameMode === GameMode.TIMED_CHALLENGE) {
                challengeTimer.stop();
                gameEngine.gameMode = GameMode.CLASSIC;
            }
            this.showLevelSelect();
        });
        
        // 结果弹窗按钮
        document.getElementById('btn-retry')?.addEventListener('click', () => {
            audioManager.playClick();
            this.hideResultModal();
            if (gameEngine.gameMode === GameMode.TIMED_CHALLENGE) {
                this.startTimedChallenge();
            } else {
                gameEngine.restartLevel();
            }
        });
        
        document.getElementById('btn-next')?.addEventListener('click', () => {
            audioManager.playClick();
            this.hideResultModal();
            const nextLevel = gameEngine.currentLevel + 1;
            if (nextLevel <= LevelsData.length) {
                gameEngine.startLevel(nextLevel);
            } else {
                this.showLevelSelect();
            }
        });
        
        document.getElementById('btn-result-home')?.addEventListener('click', () => {
            audioManager.playClick();
            this.hideResultModal();
            this.showLevelSelect();
        });

        // 排名弹窗按钮
        document.getElementById('btn-ranking-retry')?.addEventListener('click', () => {
            audioManager.playClick();
            this.hideRankingModal();
            this.startTimedChallenge();
        });
        
        document.getElementById('btn-ranking-home')?.addEventListener('click', () => {
            audioManager.playClick();
            this.hideRankingModal();
            gameEngine.gameMode = GameMode.CLASSIC;
            this.showMainMenu();
        });
    }
    
    // 模拟加载进度
    async simulateLoading() {
        let progress = 0;
        const loadingBar = this.elements.loadingBar;
        const loadingScreen = this.elements.loadingScreen;
        
        return new Promise(resolve => {
            const finish = () => {
                if (loadingBar) loadingBar.style.width = '100%';
                if (loadingScreen) loadingScreen.classList.add('hidden');
                this.showMainMenu();
                resolve();
            };
            
            if (!loadingBar) {
                finish();
                return;
            }
            
            const interval = setInterval(() => {
                progress += Math.random() * 15 + 5;
                if (progress >= 100) {
                    clearInterval(interval);
                    setTimeout(finish, 500);
                } else {
                    loadingBar.style.width = `${progress}%`;
                }
            }, 100);
        });
    }
    
    // 显示主菜单
    showMainMenu() {
        this.hideAllScreens();
        this.elements.mainMenu.classList.remove('hidden');
        this.elements.mainMenu.style.display = 'block';
        this.updatePointsDisplay();
    }
    
    // 显示关卡选择
    showLevelSelect() {
        this.hideAllScreens();
        this.elements.levelSelect.classList.remove('hidden');
        this.elements.levelSelect.classList.add('active');
        this.renderLevelSelect();
        particleSystem.setGameOverlay(null);
        particleSystem.clear();
    }
    
    // 显示游戏界面
    showGameScreen() {
        this.hideAllScreens();
        this.elements.gameScreen.classList.remove('hidden');
        this.elements.gameScreen.classList.add('active');
        // 重置进度条，避免残留上一局宽度
        if (this.elements.targetBar) {
            this.elements.targetBar.style.width = '0%';
        }
        this._obstacleTotal = 0;
        this._obstacleLevel = null;
        // 重置顶栏：隐藏限时挑战倒计时容器，恢复目标区域和步数
        const timerBox = this.elements.timerDisplay?.parentElement;
        if (timerBox) timerBox.style.display = 'none';
        if (this.elements.timerDisplay) {
            this.elements.timerDisplay.classList.remove('timer-warning');
        }
        const movesBox = this.elements.movesValue?.parentElement;
        if (movesBox) movesBox.style.display = '';
        if (this.elements.targetBox) {
            this.elements.targetBox.style.display = '';
        }
    }
    
    // 隐藏所有屏幕
    hideAllScreens() {
        this.elements.mainMenu.style.display = 'none';
        this.elements.mainMenu.classList.add('hidden');
        this.elements.levelSelect.classList.remove('active');
        this.elements.levelSelect.classList.add('hidden');
        this.elements.gameScreen.classList.remove('active');
        this.elements.gameScreen.classList.add('hidden');
    }
    
    // 渲染关卡选择
    renderLevelSelect() {
        const grid = this.elements.levelsGrid;
        if (!grid) return;
        
        grid.innerHTML = '';
        
        const levels = getAllLevels();
        const progress = gameEngine.playerProgress;
        
        levels.forEach(level => {
            const card = document.createElement('button');
            card.className = 'level-card';
            
            const isUnlocked = isLevelUnlocked(level.id, progress.totalStars);
            const stars = progress.completedLevels[level.id] || 0;
            
            if (!isUnlocked) {
                card.classList.add('locked');
                card.innerHTML = `
                    <svg class="lock-icon" viewBox="0 0 24 24" fill="currentColor">
                        <path d="M18 8h-1V6c0-2.76-2.24-5-5-5S7 3.24 7 6v2H6c-1.1 0-2 .9-2 2v10c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2V10c0-1.1-.9-2-2-2zm-6 9c-1.1 0-2-.9-2-2s.9-2 2-2 2 .9 2 2-.9 2-2 2zm3.1-9H8.9V6c0-1.71 1.39-3.1 3.1-3.1 1.71 0 3.1 1.39 3.1 3.1v2z"/>
                    </svg>
                    <span style="font-size: 10px; color: var(--gray-500); margin-top: 4px;">需要 ${level.unlockStar} 星</span>
                `;
            } else {
                card.innerHTML = `
                    <span class="level-number">${level.id}</span>
                    <div class="level-stars">
                        ${this.renderStars(stars)}
                    </div>
                `;
                
                if (stars > 0) {
                    card.classList.add('completed');
                }
                
                card.addEventListener('click', () => {
                    audioManager.playClick();
                    this.showGameScreen();
                    gameEngine.startLevel(level.id);
                });
            }
            
            grid.appendChild(card);
        });
    }
    
    // 渲染星星
    renderStars(count) {
        let html = '';
        for (let i = 0; i < 3; i++) {
            const earned = i < count ? 'earned' : '';
            html += `
                <svg class="star ${earned}" viewBox="0 0 24 24">
                    <path d="M12 17.27L18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z"/>
                </svg>
            `;
        }
        return html;
    }
    
    // 更新游戏UI
    updateGameUI(game) {
        if (this.elements.scoreValue) {
            this.elements.scoreValue.textContent = game.score.toLocaleString();
        }
        
        if (game.gameMode === GameMode.TIMED_CHALLENGE) {
            const movesBox = this.elements.movesValue?.parentElement;
            if (movesBox) movesBox.style.display = 'none';
            const timerBox = this.elements.timerDisplay?.parentElement;
            if (timerBox) timerBox.style.display = '';
            if (this.elements.timerDisplay) {
                this.elements.timerDisplay.textContent = challengeTimer.formatTime();
            }
            if (this.elements.targetBox) {
                this.elements.targetBox.style.display = 'none';
            }
        } else {
            const movesBox = this.elements.movesValue?.parentElement;
            if (movesBox) movesBox.style.display = '';
            const timerBox = this.elements.timerDisplay?.parentElement;
            if (timerBox) timerBox.style.display = 'none';
            if (this.elements.movesValue) {
                this.elements.movesValue.textContent = game.movesLeft;
            }
            if (this.elements.targetBox) {
                this.elements.targetBox.style.display = '';
            }
        }
        
        this.updateTargetUI(game);
        this.updateItemUI(game);
    }
    
    // 更新目标UI
    updateTargetUI(game) {
        const levelData = getLevelData(game.currentLevel);
        if (!levelData) return;
        
        let targetText = '';
        let progressText = '';
        let percent = 0;
        
        switch (levelData.targetType) {
            case TargetType.SCORE: {
                const target = levelData.targetValue.score;
                const current = Math.min(game.score, target);
                targetText = '目标分数';
                progressText = `${game.score.toLocaleString()} / ${target.toLocaleString()}`;
                percent = target > 0 ? current / target : 0;
                break;
            }
                
            case TargetType.COLLECT: {
                targetText = '收集目标';
                const entries = Object.entries(levelData.targetValue);
                const totalNeeded = entries.reduce((s, [, c]) => s + c, 0);
                const totalDone  = entries.reduce((s, [type, c]) => s + Math.min(game.targetProgress[type] || 0, c), 0);
                const collectItems = entries.map(([type, count]) => {
                    const cur = game.targetProgress[type] || 0;
                    return `${Math.min(cur, count)}/${count}`;
                });
                progressText = collectItems.join(' · ');
                percent = totalNeeded > 0 ? totalDone / totalNeeded : 0;
                break;
            }
                
            case TargetType.OBSTACLE: {
                targetText = '清除障碍';
                // 计算初始障碍总数（第一次调用时缓存）
                if (!this._obstacleTotal || this._obstacleLevel !== game.currentLevel) {
                    let total = 0;
                    for (let row = 0; row < boardManager.size; row++) {
                        for (let col = 0; col < boardManager.size; col++) {
                            if (boardManager.grid[row]?.[col]?.obstacle) total++;
                        }
                    }
                    // 也将所有消除目标数加进来
                    if (levelData.targetValue) {
                        const sumTarget = Object.values(levelData.targetValue).reduce((s, v) => s + v, 0);
                        this._obstacleTotal = Math.max(total, sumTarget);
                    } else {
                        this._obstacleTotal = Math.max(total, 1);
                    }
                    this._obstacleLevel = game.currentLevel;
                }
                let remaining = 0;
                for (let row = 0; row < boardManager.size; row++) {
                    for (let col = 0; col < boardManager.size; col++) {
                        if (boardManager.grid[row]?.[col]?.obstacle) remaining++;
                    }
                }
                progressText = `剩余 ${remaining}`;
                percent = this._obstacleTotal > 0
                    ? 1 - remaining / this._obstacleTotal
                    : 1;
                break;
            }
        }
        
        if (this.elements.targetText) {
            this.elements.targetText.textContent = targetText;
        }
        if (this.elements.targetProgress) {
            this.elements.targetProgress.textContent = progressText;
        }
        // 更新进度条宽度（clamp 到 0-100%）
        if (this.elements.targetBar) {
            const pct = Math.min(1, Math.max(0, percent)) * 100;
            this.elements.targetBar.style.width = `${pct.toFixed(1)}%`;
        }
    }
    
    // 更新道具UI
    updateItemUI(game) {
        const updateItem = (element, count) => {
            if (element) {
                const countEl = element.querySelector('.item-count');
                if (countEl) {
                    countEl.textContent = count;
                }
                element.disabled = count <= 0;
            }
        };
        
        updateItem(this.elements.itemShuffle, game.items[ItemType.QUANTUM_SHUFFLE]);
        updateItem(this.elements.itemHammer, game.items[ItemType.SUPER_HAMMER]);
        updateItem(this.elements.itemSwap, game.items[ItemType.FORCE_SWAP]);
    }
    
    // 更新音效按钮
    updateSoundButton(muted) {
        const btn = document.getElementById('btn-sound');
        if (btn) {
            btn.innerHTML = muted ? 
                '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M16.5 12c0-1.77-1.02-3.29-2.5-4.03v2.21l2.45 2.45c.03-.2.05-.41.05-.63zm2.5 0c0 .94-.2 1.82-.54 2.64l1.51 1.51C20.63 14.91 21 13.5 21 12c0-4.28-2.99-7.86-7-8.77v2.06c2.89.86 5 3.54 5 6.71zM4.27 3L3 4.27 7.73 9H3v6h4l5 5v-6.73l4.25 4.25c-.67.52-1.42.93-2.25 1.18v2.06c1.38-.31 2.63-.95 3.69-1.81L19.73 21 21 19.73l-9-9L4.27 3zM12 4L9.91 6.09 12 8.18V4z"/></svg>' :
                '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M3 9v6h4l5 5V4L7 9H3zm13.5 3c0-1.77-1.02-3.29-2.5-4.03v8.05c1.48-.73 2.5-2.25 2.5-4.02zM14 3.23v2.06c2.89.86 5 3.54 5 6.71s-2.11 5.85-5 6.71v2.06c4.01-.91 7-4.49 7-8.77s-2.99-7.86-7-8.77z"/></svg>';
        }
    }
    
    // 显示暂停弹窗
    showPauseModal() {
        this.elements.pauseModal?.classList.add('active');
    }
    
    // 隐藏暂停弹窗
    hidePauseModal() {
        this.elements.pauseModal?.classList.remove('active');
    }
    
    // 显示结果弹窗
    showResultModal(isWin, score, stars, earnedPoints = 0, unlockedSkins = []) {
        const modal = this.elements.resultModal;
        if (!modal) return;
        
        const title = modal.querySelector('.modal-title');
        const starsContainer = modal.querySelector('.result-stars');
        const scoreDisplay = modal.querySelector('.result-score');
        const pointsDisplay = modal.querySelector('.result-points');
        const skinUnlockDisplay = modal.querySelector('.skin-unlock-info');
        const nextBtn = document.getElementById('btn-next');
        
        if (title) {
            title.textContent = isWin ? '关卡完成！' : '挑战失败';
            title.style.color = isWin ? 'var(--color-neon-green)' : 'var(--color-error)';
        }
        
        if (starsContainer) {
            starsContainer.innerHTML = '';
            for (let i = 0; i < 3; i++) {
                const star = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
                star.setAttribute('class', `result-star ${i < stars ? 'earned' : ''}`);
                star.setAttribute('viewBox', '0 0 24 24');
                star.innerHTML = '<path d="M12 17.27L18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z"/>';
                starsContainer.appendChild(star);
                
                // 延迟动画
                if (i < stars) {
                    setTimeout(() => {
                        star.classList.add('earned');
                    }, 300 + i * 300);
                }
            }
        }
        
        if (scoreDisplay) {
            scoreDisplay.textContent = score.toLocaleString();
        }
        
        // 显示积分奖励
        if (pointsDisplay) {
            if (earnedPoints > 0) {
                pointsDisplay.textContent = `+${earnedPoints} 积分`;
                pointsDisplay.style.display = 'block';
            } else {
                pointsDisplay.style.display = 'none';
            }
        }
        
        // 显示皮肤解锁信息
        if (skinUnlockDisplay) {
            if (unlockedSkins.length > 0) {
                const skinNames = unlockedSkins.map(s => s.name).join('、');
                skinUnlockDisplay.textContent = `解锁新皮肤：${skinNames}！`;
                skinUnlockDisplay.style.display = 'block';
            } else {
                skinUnlockDisplay.style.display = 'none';
            }
        }
        
        if (nextBtn) {
            nextBtn.style.display = isWin && gameEngine.currentLevel < LevelsData.length ? 'block' : 'none';
        }
        
        modal.classList.add('active');
    }
    
    // 隐藏结果弹窗
    hideResultModal() {
        this.elements.resultModal?.classList.remove('active');
    }
    
    // 显示Toast消息
    showToast(message, type = 'info') {
        const container = this.elements.toastContainer;
        if (!container) return;
        
        const toast = document.createElement('div');
        toast.className = `toast ${type}`;
        toast.textContent = message;
        container.appendChild(toast);
        
        setTimeout(() => {
            toast.style.opacity = '0';
            setTimeout(() => {
                toast.remove();
            }, 300);
        }, 2000);
    }
    
    // 显示确认弹窗（替代原生 confirm）
    confirm(options = {}) {
        return new Promise((resolve) => {
            const modal = this.elements.confirmModal;
            const titleEl = document.getElementById('confirm-title');
            const messageEl = document.getElementById('confirm-message');
            const cancelBtn = document.getElementById('btn-confirm-cancel');
            const okBtn = document.getElementById('btn-confirm-ok');
            
            if (!modal || !messageEl) {
                resolve(false);
                return;
            }
            
            const cleanup = () => {
                modal.classList.remove('active');
                cancelBtn.onclick = null;
                okBtn.onclick = null;
            };
            
            if (titleEl) titleEl.textContent = options.title || '确认';
            messageEl.textContent = options.message || '';
            
            cancelBtn.onclick = () => {
                cleanup();
                resolve(false);
            };
            
            okBtn.onclick = () => {
                cleanup();
                resolve(true);
            };
            
            modal.classList.add('active');
        });
    }
    
    // 确认退出
    async confirmExit() {
        const ok = await this.confirm({
            title: '退出确认',
            message: '确定要退出当前关卡吗？'
        });
        if (ok) {
            audioManager.stopBGM();
            if (gameEngine.gameMode === GameMode.TIMED_CHALLENGE) {
                challengeTimer.stop();
                gameEngine.gameMode = GameMode.CLASSIC;
            }
            this.showLevelSelect();
        }
    }
    
    // 切换设置
    toggleSettings() {
        const bgmEnabled = audioManager.toggleBGM();
        this.showToast(bgmEnabled ? '背景音乐已开启' : '背景音乐已关闭', 'info');
    }
    
    // 更新积分显示
    updatePointsDisplay() {
        const pointsEl = this.elements.pointsDisplay;
        if (pointsEl) {
            pointsEl.textContent = `积分: ${gameEngine.playerProgress.points || 0}`;
        }
    }
    
    // 显示每日奖励弹窗
    showDailyRewardModal() {
        const modal = this.elements.dailyRewardModal;
        if (!modal) return;
        
        const info = gameEngine.getDailyRewardInfo();
        const content = modal.querySelector('.daily-reward-content');
        
        if (content) {
            const itemNames = {
                [ItemType.QUANTUM_SHUFFLE]: '量子重排',
                [ItemType.SUPER_HAMMER]: '超导锤',
                [ItemType.FORCE_SWAP]: '强制交换'
            };
            
            // 生成7天奖励预览
            let html = `<div class="login-streak">连续登录第 <span class="streak-day">${info.day}</span> 天</div>`;
            html += '<div class="reward-days">';
            
            for (let i = 1; i <= 7; i++) {
                const dayReward = RewardConfig.DAILY_LOGIN[`DAY_${i}`];
                const isToday = i === info.day;
                const isPast = i < info.day;
                const isClaimed = isPast || (isToday && info.claimed);
                
                let rewardContent = [];
                for (const [key, value] of Object.entries(dayReward)) {
                    if (key === 'points') {
                        rewardContent.push(`<span class="reward-points">${value}积分</span>`);
                    } else if (ItemIcons[key]) {
                        rewardContent.push(
                            `<span class="reward-item-icon" title="${itemNames[key]}">` +
                            `<svg viewBox="0 0 24 24" fill="currentColor">${ItemIcons[key]}</svg>` +
                            `<span class="reward-count">×${value}</span></span>`
                        );
                    }
                }
                
                html += `
                    <div class="reward-day ${isToday ? 'today' : ''} ${isClaimed ? 'claimed' : ''}">
                        <div class="day-label">第${i}天</div>
                        <div class="day-reward">${rewardContent.join('')}</div>
                        ${isClaimed ? '<div class="claimed-mark">✓</div>' : ''}
                    </div>
                `;
            }
            
            html += '</div>';
            
            // 领取按钮
            if (!info.claimed) {
                html += `<button class="cyber-btn claim-reward-btn" id="btn-claim-reward">领取奖励</button>`;
            } else {
                html += `<div class="already-claimed">今日已领取，明天再来！</div>`;
            }
            
            content.innerHTML = html;
            
            // 绑定领取按钮
            document.getElementById('btn-claim-reward')?.addEventListener('click', () => {
                const result = gameEngine.claimDailyReward();
                if (result.success) {
                    this.showToast(result.message, 'success');
                    this.hideDailyRewardModal();
                    this.updatePointsDisplay();
                } else {
                    this.showToast(result.message, 'error');
                }
            });
        }
        
        modal.classList.add('active');
    }
    
    // 隐藏每日奖励弹窗
    hideDailyRewardModal() {
        this.elements.dailyRewardModal?.classList.remove('active');
    }
    
    // 显示商店弹窗
    showShopModal() {
        const modal = this.elements.shopModal;
        if (!modal) return;
        
        const content = modal.querySelector('.shop-content');
        const info = gameEngine.getExchangeInfo();
        
        if (content) {
            const itemNames = {
                [ItemType.QUANTUM_SHUFFLE]: '量子重排',
                [ItemType.SUPER_HAMMER]: '超导锤',
                [ItemType.FORCE_SWAP]: '强制交换'
            };
            
            const itemDescriptions = {
                [ItemType.QUANTUM_SHUFFLE]: '重置棋盘所有方块位置',
                [ItemType.SUPER_HAMMER]: '直接消除单个方块或障碍',
                [ItemType.FORCE_SWAP]: '无视位置交换任意两个方块'
            };
            
            let html = `<div class="shop-points">当前积分: <span class="points-value">${info.points}</span></div>`;
            html += '<div class="shop-items">';
            
            for (const [itemType, price] of Object.entries(info.prices)) {
                const canAfford = info.points >= price;
                html += `
                    <div class="shop-item ${canAfford ? '' : 'cannot-afford'}">
                        <div class="item-name">${itemNames[itemType]}</div>
                        <div class="item-desc">${itemDescriptions[itemType]}</div>
                        <div class="item-price">${price} 积分</div>
                        <button class="cyber-btn exchange-btn" data-item="${itemType}" ${canAfford ? '' : 'disabled'}>
                            兑换
                        </button>
                    </div>
                `;
            }
            
            html += '</div>';
            content.innerHTML = html;
            
            // 绑定兑换按钮
            content.querySelectorAll('.exchange-btn').forEach(btn => {
                btn.addEventListener('click', () => {
                    const itemType = btn.dataset.item;
                    const result = gameEngine.exchangeItem(itemType);
                    if (result.success) {
                        this.showToast(result.message, 'success');
                        this.showShopModal(); // 刷新显示
                        this.updatePointsDisplay();
                    } else {
                        this.showToast(result.message, 'error');
                    }
                });
            });
        }
        
        modal.classList.add('active');
    }
    
    // 隐藏商店弹窗
    hideShopModal() {
        this.elements.shopModal?.classList.remove('active');
    }
    
    // 显示皮肤弹窗
    showSkinModal() {
        const modal = this.elements.skinModal;
        if (!modal) return;
        
        const content = modal.querySelector('.skin-content');
        const skins = gameEngine.getAllSkins();
        
        if (content) {
            let html = '<div class="skin-list">';
            
            for (const skin of skins) {
                const config = SkinConfig[skin.type];
                const statusClass = skin.isCurrent ? 'current' : (skin.isUnlocked ? 'unlocked' : 'locked');
                
                html += `
                    <div class="skin-card ${statusClass}" data-skin="${skin.type}">
                        <div class="skin-preview" style="background: linear-gradient(135deg, ${Object.values(config.colors).slice(0,3).join(', ')})"></div>
                        <div class="skin-name">${skin.name}</div>
                        ${!skin.isUnlocked ? `<div class="skin-unlock-req">关卡${skin.unlockLevel} 3星解锁</div>` : ''}
                        ${skin.isCurrent ? '<div class="skin-current-badge">使用中</div>' : ''}
                        ${skin.isUnlocked && !skin.isCurrent ? '<button class="cyber-btn skin-select-btn">选择</button>' : ''}
                    </div>
                `;
            }
            
            html += '</div>';
            content.innerHTML = html;
            
            // 绑定选择按钮
            content.querySelectorAll('.skin-select-btn').forEach(btn => {
                btn.addEventListener('click', (e) => {
                    const skinType = e.target.closest('.skin-card').dataset.skin;
                    const result = gameEngine.changeSkin(skinType);
                    if (result.success) {
                        this.showToast(result.message, 'success');
                        this.showSkinModal(); // 刷新显示
                    } else {
                        this.showToast(result.message, 'error');
                    }
                });
            });
        }
        
        modal.classList.add('active');
    }
    
    // 隐藏皮肤弹窗
    hideSkinModal() {
        this.elements.skinModal?.classList.remove('active');
    }
    
    // 检查并显示每日登录弹窗
    checkAndShowDailyReward() {
        const info = gameEngine.getDailyRewardInfo();
        if (!info.claimed) {
            // 延迟显示，让主界面先加载完
            setTimeout(() => {
                this.showDailyRewardModal();
            }, 500);
        }
    }

    /**
     * 更新倒计时显示
     *
     * 由 TimerEvents.TICK 事件触发，将剩余秒数格式化为 mm:ss 显示；
     * 剩余 ≤10 秒时添加 timer-warning 样式类实现红色闪烁效果。
     *
     * @param {number} remaining - 剩余秒数
     * @returns {void}
     */
    updateTimerDisplay(remaining) {
        if (!this.elements.timerDisplay) return;
        this.elements.timerDisplay.textContent = challengeTimer.formatTime(remaining);
        if (remaining <= TimedChallengeConfig.WARNING_THRESHOLD) {
            this.elements.timerDisplay.classList.add('timer-warning');
        } else {
            this.elements.timerDisplay.classList.remove('timer-warning');
        }
    }

    /**
     * 启动限时挑战
     *
     * 切换到游戏界面并调用 gameEngine.startTimedChallenge()。
     * 重置计时器显示的警告样式。
     *
     * @returns {void}
     */
    startTimedChallenge() {
        this.showGameScreen();
        if (this.elements.timerDisplay) {
            this.elements.timerDisplay.classList.remove('timer-warning');
        }
        gameEngine.startTimedChallenge();
    }

    /**
     * 显示限时挑战得分排名弹窗
     *
     * 渲染本局得分、排名、是否刷新最佳纪录，
     * 以及历史排名列表（前 10 名）。
     * 提供"再来一局"和"返回主菜单"按钮。
     *
     * @param {{ score: number, rank: number, isNewBest: boolean, ranking: Array }} data - 挑战结束数据
     * @returns {void}
     */
    showRankingModal(data) {
        const modal = this.elements.rankingModal;
        if (!modal) return;

        const content = modal.querySelector('.ranking-content');
        if (!content) return;

        const { score, rank, isNewBest, ranking } = data;

        let html = '';

        html += `<div class="ranking-header">`;
        html += `<div class="ranking-final-score">${score.toLocaleString()}</div>`;
        html += `<div class="ranking-score-label">最终得分</div>`;
        if (isNewBest) {
            html += `<div class="ranking-new-best">新纪录！</div>`;
        }
        html += `<div class="ranking-current-rank">第 ${rank} 名</div>`;
        html += `</div>`;

        html += `<div class="ranking-list">`;
        html += `<div class="ranking-list-title">历史排名</div>`;
        if (ranking.length === 0) {
            html += `<div class="ranking-empty">暂无记录</div>`;
        } else {
            ranking.forEach((record, index) => {
                const isCurrent = record.score === score && index === rank - 1;
                html += `
                    <div class="ranking-item ${isCurrent ? 'current' : ''} ${index === 0 ? 'first' : ''}">
                        <span class="ranking-item-rank">#${index + 1}</span>
                        <span class="ranking-item-score">${record.score.toLocaleString()}</span>
                        <span class="ranking-item-date">${record.date}</span>
                    </div>
                `;
            });
        }
        html += `</div>`;

        content.innerHTML = html;

        modal.classList.add('active');
    }

    /**
     * 隐藏得分排名弹窗
     *
     * @returns {void}
     */
    hideRankingModal() {
        this.elements.rankingModal?.classList.remove('active');
    }
}

// 创建全局UI管理器实例
const uiManager = new UIManager();
