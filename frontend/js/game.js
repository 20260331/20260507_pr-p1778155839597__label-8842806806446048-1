// -*- coding: utf-8 -*-
/**
 * 赛博消消乐 - 游戏核心引擎
 */

class GameEngine {
    constructor() {
        this.canvas = null;
        this.ctx = null;
        this.status = GameStatus.IDLE;
        
        // 游戏数据
        this.currentLevel = 1;
        this.score = 0;
        this.movesLeft = 0;
        this.combo = 0;
        this.targetProgress = {};

        /** @type {string} 当前游戏模式：GameMode.CLASSIC 或 GameMode.TIMED_CHALLENGE */
        this.gameMode = GameMode.CLASSIC;
        
        // 道具数量（动态管理，不再固定每关3个）
        this.items = {
            [ItemType.QUANTUM_SHUFFLE]: 0,
            [ItemType.SUPER_HAMMER]: 0,
            [ItemType.FORCE_SWAP]: 0
        };
        
        // 玩家进度（扩展结构）
        this.playerProgress = {
            completedLevels: {},  // { levelId: stars }
            totalStars: 0,
            points: 0,            // 积分
            items: {              // 持久化道具库存
                [ItemType.QUANTUM_SHUFFLE]: 3,
                [ItemType.SUPER_HAMMER]: 3,
                [ItemType.FORCE_SWAP]: 3
            },
            currentSkin: SkinType.DEFAULT,
            unlockedSkins: [SkinType.DEFAULT],
            lastLoginDate: null,
            loginStreak: 0,
            dailyRewardClaimed: false
        };
        
        // 当前选中的道具
        this.activeItem = null;
        this.forceSwapFirst = null;
        
        // 动画帧ID
        this.animationId = null;
        this.lastTime = 0;
        
        // 拖拽状态
        this.dragStart = null;
        this.isDragging = false;
        
        // 绑定方法
        this.update = this.update.bind(this);
        this.handleTouch = this.handleTouch.bind(this);
        this.handleMouseDown = this.handleMouseDown.bind(this);
        this.handleMouseMove = this.handleMouseMove.bind(this);
        this.handleMouseUp = this.handleMouseUp.bind(this);
    }
    
    // 初始化游戏
    init(canvas) {
        this.canvas = canvas;
        this.ctx = canvas.getContext('2d');
        
        // 加载玩家进度
        this.loadProgress();
        
        // 初始化音频
        audioManager.init();
        
        // PC 端用 mousedown/mousemove/mouseup 处理点击+拖拽
        this.canvas.addEventListener('mousedown', this.handleMouseDown);
        this.canvas.addEventListener('mousemove', this.handleMouseMove);
        this.canvas.addEventListener('mouseup', this.handleMouseUp);
        // 移动端用 touch 事件
        this.canvas.addEventListener('touchstart', this.handleTouch, { passive: false });
        
        // 开始游戏循环
        this.startGameLoop();
    }
    
    // 加载玩家进度
    loadProgress() {
        const saved = localStorage.getItem('cyberMatch3Progress');
        if (saved) {
            try {
                const data = JSON.parse(saved);
                // 合并默认值（兼容旧版本存档）
                this.playerProgress = {
                    completedLevels: data.completedLevels || {},
                    totalStars: data.totalStars || 0,
                    points: data.points || 0,
                    items: data.items || {
                        [ItemType.QUANTUM_SHUFFLE]: 3,
                        [ItemType.SUPER_HAMMER]: 3,
                        [ItemType.FORCE_SWAP]: 3
                    },
                    currentSkin: data.currentSkin || SkinType.DEFAULT,
                    unlockedSkins: data.unlockedSkins || [SkinType.DEFAULT],
                    lastLoginDate: data.lastLoginDate || null,
                    loginStreak: data.loginStreak || 0,
                    dailyRewardClaimed: data.dailyRewardClaimed || false
                };
                
                // 同步道具到当前游戏
                this.items = { ...this.playerProgress.items };
            } catch (e) {
                console.warn('Failed to load progress:', e);
            }
        }
        
        // 检查每日登录状态
        this.checkDailyLogin();
    }
    
    // 保存玩家进度
    saveProgress() {
        // 同步当前道具到进度
        this.playerProgress.items = { ...this.items };
        localStorage.setItem('cyberMatch3Progress', JSON.stringify(this.playerProgress));
        eventBus.emit(GameEvents.PROGRESS_SAVE, this.playerProgress);
    }
    
    // 检查每日登录
    checkDailyLogin() {
        const today = new Date().toDateString();
        const lastLogin = this.playerProgress.lastLoginDate;
        
        if (lastLogin !== today) {
            // 新的一天
            const yesterday = new Date();
            yesterday.setDate(yesterday.getDate() - 1);
            
            if (lastLogin === yesterday.toDateString()) {
                // 连续登录
                this.playerProgress.loginStreak = Math.min(
                    (this.playerProgress.loginStreak || 0) + 1,
                    7
                );
            } else {
                // 连续登录中断，重置
                this.playerProgress.loginStreak = 1;
            }
            
            this.playerProgress.lastLoginDate = today;
            this.playerProgress.dailyRewardClaimed = false;
            this.saveProgress();
        }
    }
    
    // 领取每日登录奖励
    claimDailyReward() {
        if (this.playerProgress.dailyRewardClaimed) {
            return { success: false, message: '今日已领取奖励' };
        }
        
        const day = this.playerProgress.loginStreak || 1;
        const rewardKey = `DAY_${day}`;
        const reward = RewardConfig.DAILY_LOGIN[rewardKey];
        
        if (!reward) {
            return { success: false, message: '奖励配置错误' };
        }
        
        // 发放奖励
        const rewardDetails = [];
        
        for (const [key, value] of Object.entries(reward)) {
            if (key === 'points') {
                this.playerProgress.points += value;
                rewardDetails.push(`${value} 积分`);
            } else if (Object.values(ItemType).includes(key)) {
                this.items[key] = (this.items[key] || 0) + value;
                const itemNames = {
                    [ItemType.QUANTUM_SHUFFLE]: '量子重排',
                    [ItemType.SUPER_HAMMER]: '超导锤',
                    [ItemType.FORCE_SWAP]: '强制交换'
                };
                rewardDetails.push(`${itemNames[key]} x${value}`);
            }
        }
        
        this.playerProgress.dailyRewardClaimed = true;
        this.saveProgress();
        
        eventBus.emit(GameEvents.DAILY_REWARD_CLAIM, { day, reward });
        eventBus.emit(GameEvents.ITEM_UPDATE, this.items);
        
        return {
            success: true,
            day,
            rewards: rewardDetails,
            message: `第${day}天登录奖励：${rewardDetails.join('、')}`
        };
    }
    
    // 获取每日奖励信息
    getDailyRewardInfo() {
        const day = this.playerProgress.loginStreak || 1;
        const claimed = this.playerProgress.dailyRewardClaimed;
        const reward = RewardConfig.DAILY_LOGIN[`DAY_${day}`];
        
        return { day, claimed, reward };
    }
    
    // 积分兑换道具
    exchangeItem(itemType) {
        const price = RewardConfig.EXCHANGE_PRICES[itemType];
        
        if (!price) {
            return { success: false, message: '无效的道具类型' };
        }
        
        if (this.playerProgress.points < price) {
            return { success: false, message: `积分不足，需要 ${price} 积分` };
        }
        
        this.playerProgress.points -= price;
        this.items[itemType] = (this.items[itemType] || 0) + 1;
        this.saveProgress();
        
        const itemNames = {
            [ItemType.QUANTUM_SHUFFLE]: '量子重排',
            [ItemType.SUPER_HAMMER]: '超导锤',
            [ItemType.FORCE_SWAP]: '强制交换'
        };
        
        eventBus.emit(GameEvents.POINTS_EXCHANGE, { itemType, price });
        eventBus.emit(GameEvents.ITEM_UPDATE, this.items);
        
        return {
            success: true,
            message: `成功兑换 ${itemNames[itemType]}！`,
            remainingPoints: this.playerProgress.points
        };
    }
    
    // 获取积分兑换信息
    getExchangeInfo() {
        return {
            points: this.playerProgress.points,
            prices: RewardConfig.EXCHANGE_PRICES
        };
    }
    
    // 获取当前皮肤
    getCurrentSkin() {
        return this.playerProgress.currentSkin;
    }
    
    // 获取皮肤颜色配置
    getSkinColors() {
        const skinType = this.playerProgress.currentSkin;
        const skinConfig = SkinConfig[skinType];
        return skinConfig ? skinConfig.colors : BlockColors;
    }
    
    // 获取皮肤配置
    getSkinConfig() {
        const skinType = this.playerProgress.currentSkin;
        return SkinConfig[skinType] || SkinConfig[SkinType.DEFAULT];
    }
    
    // 获取所有皮肤及解锁状态
    getAllSkins() {
        const skins = [];
        for (const [type, config] of Object.entries(SkinConfig)) {
            skins.push({
                type,
                name: config.name,
                unlockLevel: config.unlockLevel,
                unlockStars: config.unlockStars,
                isUnlocked: this.playerProgress.unlockedSkins.includes(type),
                isCurrent: this.playerProgress.currentSkin === type
            });
        }
        return skins;
    }
    
    // 切换皮肤
    changeSkin(skinType) {
        if (!this.playerProgress.unlockedSkins.includes(skinType)) {
            return { success: false, message: '该皮肤尚未解锁' };
        }
        
        if (!SkinConfig[skinType]) {
            return { success: false, message: '无效的皮肤类型' };
        }
        
        this.playerProgress.currentSkin = skinType;
        this.saveProgress();
        
        eventBus.emit(GameEvents.SKIN_CHANGE, { skinType, config: SkinConfig[skinType] });
        
        return {
            success: true,
            message: `已切换为 ${SkinConfig[skinType].name} 皮肤`
        };
    }
    
    // 检查并解锁皮肤
    checkSkinUnlock(levelId, stars) {
        const unlockedNew = [];
        
        for (const [type, config] of Object.entries(SkinConfig)) {
            if (config.unlockLevel === levelId && 
                config.unlockStars <= stars &&
                !this.playerProgress.unlockedSkins.includes(type)) {
                
                this.playerProgress.unlockedSkins.push(type);
                unlockedNew.push({
                    type,
                    name: config.name
                });
                
                eventBus.emit(GameEvents.SKIN_UNLOCK, { skinType: type, config });
            }
        }
        
        if (unlockedNew.length > 0) {
            this.saveProgress();
        }
        
        return unlockedNew;
    }
    
    // 开始关卡
    startLevel(levelId) {
        const levelData = getLevelData(levelId);
        if (!levelData) {
            console.error('Level not found:', levelId);
            return;
        }
        
        
        this.currentLevel = levelId;
        this.score = 0;
        this.movesLeft = levelData.maxMoves;
        this.combo = 0;
        this.activeItem = null;
        this.forceSwapFirst = null;
        
        // 初始化目标进度
        this.targetProgress = {};
        if (levelData.targetType === TargetType.COLLECT) {
            for (const [type, count] of Object.entries(levelData.targetValue)) {
                this.targetProgress[type] = 0;
            }
        } else if (levelData.targetType === TargetType.OBSTACLE) {
            for (const [type, count] of Object.entries(levelData.targetValue)) {
                this.targetProgress[type] = 0;
            }
        }
        
        // 确定棋盘大小
        const gridSize = this.getGridSizeForScreen(levelData.gridSize);
        
        // 调整棋盘尺寸
        this.adjustBoardSize(gridSize);
        
        // 初始化棋盘
        boardManager.init(gridSize, levelData);
        
        // 调整画布大小
        const canvasSize = boardManager.getCanvasSize();
        this.canvas.width = canvasSize;
        this.canvas.height = canvasSize;
        
        // 设置游戏特效 overlay 并同步尺寸
        const effectsCanvas = document.getElementById('game-effects-canvas');
        if (effectsCanvas) {
            effectsCanvas.width = canvasSize;
            effectsCanvas.height = canvasSize;
            particleSystem.setGameOverlay(effectsCanvas);
        }
        
        // 更新UI
        uiManager.updateGameUI(this);
        
        // 开始游戏
        this.status = GameStatus.PLAYING;
        
        // 播放音效和背景音乐
        audioManager.resume();
        audioManager.startBGM();
        
        // 立即渲染一次
        this.render();
    }
    
    // 根据屏幕大小获取棋盘尺寸
    getGridSizeForScreen(defaultSize) {
        const width = window.innerWidth;
        if (width < 640) {
            return Math.min(defaultSize, GameConfig.BOARD_SIZE.MOBILE);
        } else if (width < 1024) {
            return Math.min(defaultSize, GameConfig.BOARD_SIZE.TABLET);
        }
        return defaultSize;
    }
    
    // 调整棋盘尺寸
    adjustBoardSize(gridSize) {
        const maxWidth = Math.min(window.innerWidth - 40, 600);
        const totalSize = gridSize * (GameConfig.BLOCK_SIZE + GameConfig.BLOCK_GAP) + 
                         GameConfig.BOARD_PADDING * 2 - GameConfig.BLOCK_GAP;
        
        if (totalSize > maxWidth) {
            const scale = maxWidth / totalSize;
            boardManager.blockSize = Math.floor(GameConfig.BLOCK_SIZE * scale);
            boardManager.gap = Math.floor(GameConfig.BLOCK_GAP * scale);
            boardManager.padding = Math.floor(GameConfig.BOARD_PADDING * scale);
        } else {
            boardManager.blockSize = GameConfig.BLOCK_SIZE;
            boardManager.gap = GameConfig.BLOCK_GAP;
            boardManager.padding = GameConfig.BOARD_PADDING;
        }
    }
    
    // 重新开始当前关卡
    restartLevel() {
        if (this.gameMode === GameMode.TIMED_CHALLENGE) {
            this.startTimedChallenge();
        } else {
            this.startLevel(this.currentLevel);
        }
    }

    /**
     * 启动限时挑战模式
     *
     * 初始化 8×8 无障碍棋盘，不限步数，60 秒倒计时。
     * 倒计时结束后自动触发 challengeEnd() 保存排名并显示结果。
     * 整个计时流程由 ChallengeTimer 实例通过事件总线驱动，
     * GameEngine 仅在 TIME_UP 事件回调中处理游戏结束逻辑。
     *
     * @param {number} [duration=60] - 倒计时秒数，默认取 TimedChallengeConfig.DURATION
     * @returns {void}
     */
    startTimedChallenge(duration = TimedChallengeConfig.DURATION) {
        this.gameMode = GameMode.TIMED_CHALLENGE;
        this.currentLevel = -1;
        this.score = 0;
        this.movesLeft = Infinity;
        this.combo = 0;
        this.activeItem = null;
        this.forceSwapFirst = null;
        this.targetProgress = {};

        const gridSize = this.getGridSizeForScreen(TimedChallengeConfig.GRID_SIZE);
        this.adjustBoardSize(gridSize);
        boardManager.init(gridSize, { obstacles: [] });

        const canvasSize = boardManager.getCanvasSize();
        this.canvas.width = canvasSize;
        this.canvas.height = canvasSize;

        const effectsCanvas = document.getElementById('game-effects-canvas');
        if (effectsCanvas) {
            effectsCanvas.width = canvasSize;
            effectsCanvas.height = canvasSize;
            particleSystem.setGameOverlay(effectsCanvas);
        }

        uiManager.updateGameUI(this);

        this.status = GameStatus.PLAYING;
        audioManager.resume();
        audioManager.startBGM();

        challengeTimer.start(duration);
        eventBus.emit(GameEvents.CHALLENGE_START, { duration });

        this.render();
    }

    /**
     * 限时挑战结束处理
     *
     * 停止计时器，将最终分数写入排名（ChallengeRanking），
     * 并通过事件总线通知 UI 显示排名弹窗。
     *
     * @returns {void}
     */
    challengeEnd() {
        this.status = GameStatus.GAME_OVER;
        challengeTimer.stop();
        audioManager.playFail();
        audioManager.stopBGM();

        const result = challengeRanking.record(this.score);
        eventBus.emit(GameEvents.CHALLENGE_END, {
            score: this.score,
            rank: result.rank,
            isNewBest: result.isNewBest,
            ranking: challengeRanking.getRanking()
        });
    }
    
    // 暂停游戏
    pauseGame() {
        if (this.status === GameStatus.PLAYING) {
            this.status = GameStatus.PAUSED;
            if (this.gameMode === GameMode.TIMED_CHALLENGE) {
                challengeTimer.pause();
            }
            uiManager.showPauseModal();
        }
    }
    
    // 继续游戏
    resumeGame() {
        if (this.status === GameStatus.PAUSED) {
            this.status = GameStatus.PLAYING;
            if (this.gameMode === GameMode.TIMED_CHALLENGE) {
                challengeTimer.resume();
            }
            uiManager.hidePauseModal();
        }
    }
    
    // PC 端 mousedown：记录拖拽起点
    handleMouseDown(e) {
        if (this.status !== GameStatus.PLAYING) return;
        
        const rect = this.canvas.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        const gridPos = boardManager.pixelToGrid(x, y);
        
        if (gridPos) {
            const block = boardManager.grid[gridPos.row][gridPos.col];
            if (block) {
                this.dragStart = gridPos;
                this.isDragging = false;
            }
        }
    }
    
    // PC 端 mousemove：拖到相邻格时立即交换
    handleMouseMove(e) {
        if (!this.dragStart || this.status !== GameStatus.PLAYING) return;
        
        const rect = this.canvas.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        const gridPos = boardManager.pixelToGrid(x, y);
        
        if (gridPos &&
            (gridPos.row !== this.dragStart.row || gridPos.col !== this.dragStart.col) &&
            boardManager.isAdjacent(this.dragStart, gridPos)) {
            this.isDragging = true;
            const start = this.dragStart;
            this.dragStart = null;
            boardManager.selectedBlock = null;
            this.trySwap(start, gridPos);
        }
    }
    
    // PC 端 mouseup：若未发生拖拽则当作点击
    handleMouseUp(e) {
        if (this.isDragging) {
            this.dragStart = null;
            this.isDragging = false;
            return;
        }
        
        const clickPos = this.dragStart;
        this.dragStart = null;
        
        if (!clickPos || this.status !== GameStatus.PLAYING) return;
        
        this.processInput(
            boardManager.padding + clickPos.col * (boardManager.blockSize + boardManager.gap) + boardManager.blockSize / 2,
            boardManager.padding + clickPos.row * (boardManager.blockSize + boardManager.gap) + boardManager.blockSize / 2
        );
    }
    
    // 处理触摸事件
    handleTouch(e) {
        if (this.status !== GameStatus.PLAYING) return;
        
        e.preventDefault();
        const touch = e.touches[0];
        const rect = this.canvas.getBoundingClientRect();
        const x = touch.clientX - rect.left;
        const y = touch.clientY - rect.top;
        
        this.processInput(x, y);
    }
    
    // 处理输入
    async processInput(x, y) {
        const gridPos = boardManager.pixelToGrid(x, y);
        if (!gridPos) return;
        
        const block = boardManager.grid[gridPos.row][gridPos.col];
        if (!block) return;
        
        // 超导锤道具
        if (this.activeItem === ItemType.SUPER_HAMMER) {
            await this.useHammer(gridPos);
            return;
        }
        
        // 强制交换道具
        if (this.activeItem === ItemType.FORCE_SWAP) {
            if (!this.forceSwapFirst) {
                this.forceSwapFirst = gridPos;
                boardManager.selectedBlock = gridPos;
            } else {
                await this.useForceSwap(this.forceSwapFirst, gridPos);
                this.forceSwapFirst = null;
                this.activeItem = null;
                boardManager.selectedBlock = null;
            }
            return;
        }
        
        // 正常游戏逻辑
        if (!boardManager.selectedBlock) {
            // 选中第一个方块
            if (!block.obstacle) {
                boardManager.selectedBlock = gridPos;
                audioManager.playClick();
            }
        } else {
            const selected = boardManager.selectedBlock;
            
            // 点击同一个方块，取消选中
            if (selected.row === gridPos.row && selected.col === gridPos.col) {
                boardManager.selectedBlock = null;
                return;
            }
            
            // 检查是否相邻
            if (boardManager.isAdjacent(selected, gridPos)) {
                boardManager.selectedBlock = null;
                await this.trySwap(selected, gridPos);
            } else {
                // 选择新方块
                if (!block.obstacle) {
                    boardManager.selectedBlock = gridPos;
                    audioManager.playClick();
                }
            }
        }
    }
    
    // 尝试交换
    async trySwap(pos1, pos2) {
        if (this.status !== GameStatus.PLAYING) return;
        
        const block1 = boardManager.grid[pos1.row][pos1.col];
        const block2 = boardManager.grid[pos2.row][pos2.col];
        
        this.status = GameStatus.ANIMATING;
        audioManager.playSwap();
        
        // 执行交换
        await boardManager.swap(pos1, pos2);
        
        // 检查是否有特效方块组合
        const hasSpecialCombo = block1.special !== SpecialType.NONE && block2.special !== SpecialType.NONE;
        
        if (hasSpecialCombo) {
            // 触发组合特效
            const affected = await boardManager.triggerCombinedSpecial(block1, block2);
            if (affected.length > 0) {
                if (this.gameMode !== GameMode.TIMED_CHALLENGE) {
                    this.movesLeft--;
                }
                await this.processMatches([{ blocks: affected, direction: 'special' }]);
                if (this.status === GameStatus.GAME_OVER) return;
                this.spreadVinesAfterMove();
                uiManager.updateGameUI(this);
                this.status = GameStatus.PLAYING;
                this.checkGameState();
                return;
            }
        }
        
        // 检查匹配
        const matches = boardManager.findMatches();
        
        if (matches.length > 0) {
            if (this.gameMode !== GameMode.TIMED_CHALLENGE) {
                this.movesLeft--;
            }
            await this.processMatches(matches);
            if (this.status === GameStatus.GAME_OVER) return;
            this.spreadVinesAfterMove();
            uiManager.updateGameUI(this);
            this.status = GameStatus.PLAYING;
            this.checkGameState();
        } else {
            // 无效交换，撤销
            audioManager.playError();
            await boardManager.undoSwap(pos1, pos2);
            this.status = GameStatus.PLAYING;
            
            // 震动反馈
            if (navigator.vibrate) {
                navigator.vibrate(50);
            }
        }
    }
    
    // 处理匹配
    async processMatches(matches) {
        this.combo++;
        
        // 计算分数
        let matchScore = 0;
        const removedBlockTypes = {};
        
        for (const match of matches) {
            const baseScore = match.blocks.length * GameConfig.SCORE_PER_BLOCK;
            const comboMultiplier = Math.pow(GameConfig.COMBO_MULTIPLIER, this.combo - 1);
            matchScore += Math.floor(baseScore * comboMultiplier);
            
            // 统计消除的方块类型
            for (const pos of match.blocks) {
                const block = boardManager.grid[pos.row][pos.col];
                if (block) {
                    const type = block.type;
                    removedBlockTypes[type] = (removedBlockTypes[type] || 0) + 1;
                }
            }
        }
        
        this.score += matchScore;
        
        // 更新目标进度
        this.updateTargetProgress(removedBlockTypes);
        
        // 播放音效和显示特效
        audioManager.playMatch(this.combo);
        
        if (this.combo > 1) {
            this.showCombo(this.combo);
            audioManager.playCombo(this.combo);
            particleSystem.createGameComboEffect(
                this.canvas.width / 2,
                this.canvas.height / 2,
                this.combo
            );
        }
        
        // 显示分数弹出
        this.showScorePopup(matchScore, matches[0].blocks[0]);
        
        // 移除匹配的方块
        const removedBlocks = await boardManager.removeMatches(matches);
        
        // 在消除方块位置创建粒子效果（使用游戏画布坐标）
        for (const block of removedBlocks) {
            particleSystem.createGameExplosion(block.x, block.y, block.getColor(), 10);
        }
        
        // 检查并触发特效方块
        for (const match of matches) {
            for (const pos of match.blocks) {
                const block = boardManager.grid[pos.row][pos.col];
                if (block && block.special !== SpecialType.NONE) {
                    const affected = await boardManager.triggerSpecial(pos.row, pos.col);
                    if (affected.length > 0) {
                        await this.processMatches([{ blocks: affected, direction: 'special' }]);
                    }
                }
            }
        }
        
        // 下落填充
        await boardManager.dropBlocks();
        
        // 检查新的匹配
        const newMatches = boardManager.findMatches();
        if (newMatches.length > 0) {
            await this.processMatches(newMatches);
        } else {
            // 连击结束
            this.combo = 0;
            
            // 检查是否有可行移动
            if (!boardManager.hasPossibleMoves()) {
                if (this.gameMode === GameMode.TIMED_CHALLENGE) {
                    boardManager.shuffleBoard();
                    uiManager.showToast('没有可行移动，已重排！', 'info');
                } else {
                    uiManager.showToast('没有可行移动，游戏结束！', 'error');
                    await boardManager.wait(500);
                    this.levelFailed();
                }
            }
        }
    }
    
    // 更新目标进度
    updateTargetProgress(removedBlockTypes) {
        const levelData = getLevelData(this.currentLevel);
        if (!levelData) return;
        
        if (levelData.targetType === TargetType.COLLECT) {
            for (const [type, count] of Object.entries(removedBlockTypes)) {
                if (type in levelData.targetValue) {
                    this.targetProgress[type] = Math.min(
                        (this.targetProgress[type] || 0) + count,
                        levelData.targetValue[type]
                    );
                }
            }
        }
        
        // 障碍清除在 board.removeMatches 中处理
    }
    
    // 显示连击
    showCombo(combo) {
        const comboEl = document.createElement('div');
        comboEl.className = 'combo-display';
        comboEl.textContent = `${combo}x COMBO!`;
        document.body.appendChild(comboEl);
        
        setTimeout(() => {
            comboEl.remove();
        }, 800);
    }
    
    // 显示分数弹出
    showScorePopup(score, pos) {
        const block = boardManager.grid[pos.row]?.[pos.col];
        if (!block) return;
        
        const rect = this.canvas.getBoundingClientRect();
        const popup = document.createElement('div');
        popup.className = 'score-popup';
        popup.textContent = `+${score}`;
        popup.style.left = `${rect.left + block.x}px`;
        popup.style.top = `${rect.top + block.y}px`;
        document.body.appendChild(popup);
        
        setTimeout(() => {
            popup.remove();
        }, 1000);
    }
    
    // 检查游戏状态
    checkGameState() {
        const levelData = getLevelData(this.currentLevel);
        if (!levelData) return;
        
        // 检查是否达成目标
        let targetReached = false;
        
        switch (levelData.targetType) {
            case TargetType.SCORE:
                targetReached = this.score >= levelData.targetValue.score;
                break;
                
            case TargetType.COLLECT:
                targetReached = Object.entries(levelData.targetValue).every(([type, count]) => {
                    return (this.targetProgress[type] || 0) >= count;
                });
                break;
                
            case TargetType.OBSTACLE:
                // 检查棋盘上是否还有障碍
                let remainingObstacles = 0;
                for (let row = 0; row < boardManager.size; row++) {
                    for (let col = 0; col < boardManager.size; col++) {
                        const block = boardManager.grid[row][col];
                        if (block && block.obstacle) {
                            remainingObstacles++;
                        }
                    }
                }
                targetReached = remainingObstacles === 0;
                break;
        }
        
        if (targetReached) {
            this.levelComplete();
        } else if (this.gameMode !== GameMode.TIMED_CHALLENGE && this.movesLeft <= 0) {
            this.levelFailed();
        }
    }
    
    // 关卡完成
    levelComplete() {
        this.status = GameStatus.LEVEL_COMPLETE;
        audioManager.playWin();
        audioManager.stopBGM();
        
        // 计算星级
        const levelData = getLevelData(this.currentLevel);
        const movesPercent = this.movesLeft / levelData.maxMoves;
        let stars = 1;
        
        if (movesPercent >= GameConfig.STAR_THRESHOLDS.THREE_STAR) {
            stars = 3;
        } else if (movesPercent >= GameConfig.STAR_THRESHOLDS.TWO_STAR) {
            stars = 2;
        }
        
        // 步数转化特效
        if (this.movesLeft >= GameConfig.BONUS_MOVES_THRESHOLD) {
            this.triggerBonusMoves();
        }
        
        // 更新进度
        const prevStars = this.playerProgress.completedLevels[this.currentLevel] || 0;
        let earnedPoints = 0;
        let unlockedSkins = [];
        
        if (stars > prevStars) {
            this.playerProgress.totalStars += (stars - prevStars);
            this.playerProgress.completedLevels[this.currentLevel] = stars;
            
            // 计算积分奖励（只奖励新增星级的积分差值）
            const pointsMap = { 1: RewardConfig.LEVEL_POINTS.ONE_STAR, 2: RewardConfig.LEVEL_POINTS.TWO_STAR, 3: RewardConfig.LEVEL_POINTS.THREE_STAR };
            earnedPoints = pointsMap[stars] - (pointsMap[prevStars] || 0);
            this.playerProgress.points = (this.playerProgress.points || 0) + earnedPoints;
            
            // 检查皮肤解锁（3星时）
            if (stars === 3) {
                unlockedSkins = this.checkSkinUnlock(this.currentLevel, stars);
            }
            
            this.saveProgress();
        }
        
        // 发布事件
        eventBus.emit(GameEvents.LEVEL_COMPLETE, {
            levelId: this.currentLevel,
            score: this.score,
            stars,
            earnedPoints,
            unlockedSkins
        });
        
        // 显示结果
        setTimeout(() => {
            uiManager.showResultModal(true, this.score, stars, earnedPoints, unlockedSkins);
        }, 500);
    }
    
    // 关卡失败
    levelFailed() {
        this.status = GameStatus.GAME_OVER;
        audioManager.playFail();
        audioManager.stopBGM();
        
        setTimeout(() => {
            uiManager.showResultModal(false, this.score, 0);
        }, 500);
    }
    
    // 触发剩余步数转化特效
    async triggerBonusMoves() {
        // 随机生成特效方块
        const emptyPositions = [];
        for (let row = 0; row < boardManager.size; row++) {
            for (let col = 0; col < boardManager.size; col++) {
                const block = boardManager.grid[row][col];
                if (block && !block.obstacle && block.special === SpecialType.NONE) {
                    emptyPositions.push({ row, col });
                }
            }
        }
        
        // 随机选择3个位置
        const count = Math.min(3, emptyPositions.length);
        for (let i = 0; i < count; i++) {
            const index = Math.floor(Math.random() * emptyPositions.length);
            const pos = emptyPositions.splice(index, 1)[0];
            const block = boardManager.grid[pos.row][pos.col];
            
            if (block) {
                const specials = [SpecialType.LINE_H, SpecialType.LINE_V, SpecialType.EXPLOSION];
                block.special = specials[Math.floor(Math.random() * specials.length)];
                
                // 触发特效
                await boardManager.triggerSpecial(pos.row, pos.col);
            }
        }
    }
    
    // 使用道具：量子重排
    async useQuantumShuffle() {
        if (this.items[ItemType.QUANTUM_SHUFFLE] <= 0) {
            uiManager.showToast('道具不足', 'error');
            return;
        }
        if (this.status !== GameStatus.PLAYING) return;
        
        this.items[ItemType.QUANTUM_SHUFFLE]--;
        audioManager.playItemUse();
        uiManager.updateItemUI(this);
        
        boardManager.shuffleBoard();
        uiManager.showToast('棋盘已重排！', 'success');
    }
    
    // 使用道具：超导锤
    activateHammer() {
        if (this.items[ItemType.SUPER_HAMMER] <= 0) {
            uiManager.showToast('道具不足', 'error');
            return;
        }
        if (this.status !== GameStatus.PLAYING) return;
        
        this.activeItem = ItemType.SUPER_HAMMER;
        uiManager.showToast('点击要消除的方块', 'info');
    }
    
    async useHammer(pos) {
        if (this.items[ItemType.SUPER_HAMMER] <= 0) return;
        
        const block = boardManager.grid[pos.row][pos.col];
        if (!block) {
            this.activeItem = null;
            return;
        }
        
        this.items[ItemType.SUPER_HAMMER]--;
        this.activeItem = null;
        audioManager.playItemUse();
        uiManager.updateItemUI(this);
        
        // 消除方块或障碍
        if (block.obstacle) {
            block.obstacle = null;
            block.obstacleHealth = 0;
            particleSystem.createGameExplosion(block.x, block.y, '#ffffff', 15);
        } else {
            block.isRemoving = true;
            particleSystem.createGameExplosion(block.x, block.y, block.getColor(), 15);
            await boardManager.animateRemoval([{ block, pos }]);
            boardManager.grid[pos.row][pos.col] = null;
            await boardManager.dropBlocks();
            
            // 检查新匹配
            const matches = boardManager.findMatches();
            if (matches.length > 0) {
                await this.processMatches(matches);
            }
        }
        
        uiManager.showToast('已使用超导锤！', 'success');
    }
    
    // 使用道具：强制交换
    activateForceSwap() {
        if (this.items[ItemType.FORCE_SWAP] <= 0) {
            uiManager.showToast('道具不足', 'error');
            return;
        }
        if (this.status !== GameStatus.PLAYING) return;
        
        this.activeItem = ItemType.FORCE_SWAP;
        this.forceSwapFirst = null;
        uiManager.showToast('选择两个要交换的方块', 'info');
    }
    
    async useForceSwap(pos1, pos2) {
        if (this.items[ItemType.FORCE_SWAP] <= 0) return;
        
        const block1 = boardManager.grid[pos1.row][pos1.col];
        const block2 = boardManager.grid[pos2.row][pos2.col];
        
        if (!block1 || !block2 || block1.obstacle || block2.obstacle) {
            uiManager.showToast('无法交换这些方块', 'error');
            return;
        }
        
        this.items[ItemType.FORCE_SWAP]--;
        audioManager.playItemUse();
        uiManager.updateItemUI(this);
        
        this.status = GameStatus.ANIMATING;
        await boardManager.swap(pos1, pos2);
        
        // 检查匹配
        const matches = boardManager.findMatches();
        if (matches.length > 0) {
            await this.processMatches(matches);
        }
        
        this.status = GameStatus.PLAYING;
        uiManager.showToast('已使用强制交换！', 'success');
    }
    
    // 每步结束后藤蔓扩散
    spreadVinesAfterMove() {
        const levelData = getLevelData(this.currentLevel);
        if (!levelData) return;
        
        const hasVineObstacle = levelData.obstacles &&
            levelData.obstacles.some(o => o.type === ObstacleType.VINE);
        if (!hasVineObstacle) return;
        
        const didSpread = boardManager.spreadVines();
        if (didSpread) {
            uiManager.showToast('藤蔓扩散了！', 'error');
        }
    }
    
    // 取消道具使用
    cancelItem() {
        this.activeItem = null;
        this.forceSwapFirst = null;
        boardManager.selectedBlock = null;
    }
    
    // 游戏循环
    startGameLoop() {
        this.animationId = requestAnimationFrame(this.update);
    }
    
    update(timestamp) {
        const dt = timestamp - this.lastTime;
        this.lastTime = timestamp;
        
        // 只有在游戏中时才更新和渲染
        if (this.status === GameStatus.PLAYING || this.status === GameStatus.ANIMATING) {
            // 更新棋盘
            boardManager.update(dt);
            
            // 渲染
            this.render();
        }
        
        // 继续循环
        this.animationId = requestAnimationFrame(this.update);
    }
    
    // 渲染
    render() {
        if (!this.ctx) {
            console.warn('GameEngine.render: no context');
            return;
        }
        
        const w = this.canvas.width;
        const h = this.canvas.height;
        
        // 清除并填充画布背景（确保方块在可见背景下绘制）
        this.ctx.save();
        this.ctx.setTransform(1, 0, 0, 1, 0, 0);
        this.ctx.globalAlpha = 1;
        this.ctx.fillStyle = '#0f1118';
        this.ctx.fillRect(0, 0, w, h);
        this.ctx.restore();
        
        // 绘制棋盘
        if (boardManager && boardManager.grid) {
            boardManager.draw(this.ctx);
        } else {
            console.warn('GameEngine.render: boardManager not ready');
        }
    }
    
    // 销毁
    destroy() {
        if (this.animationId) {
            cancelAnimationFrame(this.animationId);
        }
        this.canvas.removeEventListener('mousedown', this.handleMouseDown);
        this.canvas.removeEventListener('mousemove', this.handleMouseMove);
        this.canvas.removeEventListener('mouseup', this.handleMouseUp);
        this.canvas.removeEventListener('touchstart', this.handleTouch);
    }
}

// 创建全局游戏引擎实例
const gameEngine = new GameEngine();

/**
 * 监听限时挑战计时器 TIME_UP 事件
 *
 * 当倒计时归零时，调用 challengeEnd() 结束挑战，
 * 保存分数到排名并通知 UI 显示排名弹窗。
 */
eventBus.on(TimerEvents.TIME_UP, () => {
    if (gameEngine.gameMode === GameMode.TIMED_CHALLENGE && gameEngine.status === GameStatus.PLAYING) {
        gameEngine.challengeEnd();
    }
});
