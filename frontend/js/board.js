// -*- coding: utf-8 -*-
/**
 * 赛博消消乐 - 棋盘管理
 */

// roundRect 兼容（部分旧浏览器不支持）
if (!CanvasRenderingContext2D.prototype.roundRect) {
    CanvasRenderingContext2D.prototype.roundRect = function(x, y, w, h, r) {
        r = Math.min(r, w/2, h/2);
        this.beginPath();
        this.moveTo(x + r, y);
        this.lineTo(x + w - r, y);
        this.quadraticCurveTo(x + w, y, x + w, y + r);
        this.lineTo(x + w, y + h - r);
        this.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
        this.lineTo(x + r, y + h);
        this.quadraticCurveTo(x, y + h, x, y + h - r);
        this.lineTo(x, y + r);
        this.quadraticCurveTo(x, y, x + r, y);
        this.closePath();
    };
}

// 方块类
class Block {
    constructor(row, col, type) {
        this.row = row;
        this.col = col;
        this.type = type;
        this.special = SpecialType.NONE;
        this.obstacle = null;
        this.obstacleHealth = 0;
        
        // 动画属性
        this.x = 0;
        this.y = 0;
        this.targetX = 0;
        this.targetY = 0;
        this.scale = 1;
        this.alpha = 1;
        this.rotation = 0;
        this.isAnimating = false;
        this.isRemoving = false;
        
        // 特效动画
        this.glowPhase = Math.random() * Math.PI * 2;
    }
    
    // 获取颜色（支持皮肤系统）
    getColor() {
        // 优先使用游戏引擎的皮肤颜色配置
        if (typeof gameEngine !== 'undefined' && gameEngine.getSkinColors) {
            const skinColors = gameEngine.getSkinColors();
            return skinColors[this.type] || BlockColors[this.type] || '#ffffff';
        }
        return BlockColors[this.type] || '#ffffff';
    }
    
    // 更新位置
    updatePosition(blockSize, gap, padding) {
        this.targetX = padding + this.col * (blockSize + gap) + blockSize / 2;
        this.targetY = padding + this.row * (blockSize + gap) + blockSize / 2;
        
        if (!this.isAnimating) {
            this.x = this.targetX;
            this.y = this.targetY;
        }
    }
    
    // 动画更新
    update(dt) {
        if (this.isAnimating) {
            const speed = 0.15;
            this.x += (this.targetX - this.x) * speed;
            this.y += (this.targetY - this.y) * speed;
            
            if (Math.abs(this.x - this.targetX) < 0.5 && Math.abs(this.y - this.targetY) < 0.5) {
                this.x = this.targetX;
                this.y = this.targetY;
                this.isAnimating = false;
            }
        }
        
        // 特效方块脉冲
        if (this.special !== SpecialType.NONE) {
            this.glowPhase += 0.1;
        }
    }
    
    // 绘制方块
    draw(ctx, blockSize) {
        if (this.alpha <= 0) return;
        
        ctx.save();
        ctx.globalAlpha = this.alpha;
        ctx.translate(this.x, this.y);
        ctx.scale(this.scale, this.scale);
        ctx.rotate(this.rotation);
        
        const color = this.getColor();
        if (!color || typeof color !== 'string') {
            console.warn('Block.draw: invalid color', color, 'for type', this.type);
            ctx.restore();
            return;
        }
        
        const halfSize = blockSize / 2 - 4;
        
        // 绘制发光效果
        const glowIntensity = this.special !== SpecialType.NONE ? 
            0.5 + Math.sin(this.glowPhase) * 0.3 : 0.3;
        
        ctx.shadowColor = color;
        ctx.shadowBlur = 15 * glowIntensity;
        
        // 绘制背景（霓虹边框）
        ctx.strokeStyle = color;
        ctx.lineWidth = 2;
        
        // 根据类型绘制不同形状
        this.drawShape(ctx, halfSize, color);
        
        // 绘制特效标识
        if (this.special !== SpecialType.NONE) {
            this.drawSpecialIndicator(ctx, halfSize, color);
        }
        
        // 绘制障碍物覆盖层
        if (this.obstacle) {
            this.drawObstacle(ctx, halfSize);
        }
        
        ctx.restore();
    }
    
    // 根据类型绘制形状
    drawShape(ctx, size, color) {
        const gradient = ctx.createRadialGradient(0, 0, 0, 0, 0, size);
        gradient.addColorStop(0, color);
        gradient.addColorStop(0.7, this.adjustColor(color, -30));
        gradient.addColorStop(1, this.adjustColor(color, -60));
        
        ctx.fillStyle = gradient;
        
        switch (this.type) {
            case BlockType.ENERGY_CORE: // 圆形
                ctx.beginPath();
                ctx.arc(0, 0, size * 0.8, 0, Math.PI * 2);
                ctx.fill();
                ctx.stroke();
                // 内部光晕
                ctx.beginPath();
                ctx.arc(0, 0, size * 0.4, 0, Math.PI * 2);
                ctx.fillStyle = 'rgba(255,255,255,0.3)';
                ctx.fill();
                break;
                
            case BlockType.QUANTUM_CHIP: // 方形
                ctx.beginPath();
                ctx.roundRect(-size * 0.75, -size * 0.75, size * 1.5, size * 1.5, 4);
                ctx.fill();
                ctx.stroke();
                // 内部电路图案
                ctx.strokeStyle = 'rgba(255,255,255,0.3)';
                ctx.lineWidth = 1;
                ctx.beginPath();
                ctx.moveTo(-size * 0.4, 0);
                ctx.lineTo(size * 0.4, 0);
                ctx.moveTo(0, -size * 0.4);
                ctx.lineTo(0, size * 0.4);
                ctx.stroke();
                break;
                
            case BlockType.PULSE_BATTERY: // 三角形
                ctx.beginPath();
                ctx.moveTo(0, -size * 0.85);
                ctx.lineTo(size * 0.75, size * 0.6);
                ctx.lineTo(-size * 0.75, size * 0.6);
                ctx.closePath();
                ctx.fill();
                ctx.stroke();
                break;
                
            case BlockType.SUPER_CRYSTAL: // 菱形
                ctx.beginPath();
                ctx.moveTo(0, -size * 0.85);
                ctx.lineTo(size * 0.65, 0);
                ctx.lineTo(0, size * 0.85);
                ctx.lineTo(-size * 0.65, 0);
                ctx.closePath();
                ctx.fill();
                ctx.stroke();
                break;
                
            case BlockType.HOLO_PROJECTOR: // 五边形
                this.drawPolygon(ctx, 5, size * 0.8);
                ctx.fill();
                ctx.stroke();
                break;
                
            case BlockType.NEURAL_LINK: // 六边形
                this.drawPolygon(ctx, 6, size * 0.8);
                ctx.fill();
                ctx.stroke();
                break;
        }
    }
    
    // 绘制多边形
    drawPolygon(ctx, sides, radius) {
        ctx.beginPath();
        for (let i = 0; i < sides; i++) {
            const angle = (Math.PI * 2 / sides) * i - Math.PI / 2;
            const x = Math.cos(angle) * radius;
            const y = Math.sin(angle) * radius;
            if (i === 0) {
                ctx.moveTo(x, y);
            } else {
                ctx.lineTo(x, y);
            }
        }
        ctx.closePath();
    }
    
    // 绘制特效指示器
    drawSpecialIndicator(ctx, size, color) {
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 2;
        
        switch (this.special) {
            case SpecialType.LINE_H:
                // 横向箭头
                ctx.beginPath();
                ctx.moveTo(-size * 0.5, 0);
                ctx.lineTo(size * 0.5, 0);
                ctx.moveTo(size * 0.3, -size * 0.2);
                ctx.lineTo(size * 0.5, 0);
                ctx.lineTo(size * 0.3, size * 0.2);
                ctx.moveTo(-size * 0.3, -size * 0.2);
                ctx.lineTo(-size * 0.5, 0);
                ctx.lineTo(-size * 0.3, size * 0.2);
                ctx.stroke();
                break;
                
            case SpecialType.LINE_V:
                // 纵向箭头
                ctx.beginPath();
                ctx.moveTo(0, -size * 0.5);
                ctx.lineTo(0, size * 0.5);
                ctx.moveTo(-size * 0.2, size * 0.3);
                ctx.lineTo(0, size * 0.5);
                ctx.lineTo(size * 0.2, size * 0.3);
                ctx.moveTo(-size * 0.2, -size * 0.3);
                ctx.lineTo(0, -size * 0.5);
                ctx.lineTo(size * 0.2, -size * 0.3);
                ctx.stroke();
                break;
                
            case SpecialType.EXPLOSION:
                // 爆炸图标
                ctx.beginPath();
                for (let i = 0; i < 8; i++) {
                    const angle = (Math.PI * 2 / 8) * i;
                    const innerRadius = size * 0.2;
                    const outerRadius = size * 0.5;
                    ctx.moveTo(Math.cos(angle) * innerRadius, Math.sin(angle) * innerRadius);
                    ctx.lineTo(Math.cos(angle) * outerRadius, Math.sin(angle) * outerRadius);
                }
                ctx.stroke();
                break;
                
            case SpecialType.MAGIC_CORE:
                // 魔力核心 - 星形
                ctx.beginPath();
                for (let i = 0; i < 5; i++) {
                    const angle = (Math.PI * 2 / 5) * i - Math.PI / 2;
                    const x = Math.cos(angle) * size * 0.5;
                    const y = Math.sin(angle) * size * 0.5;
                    if (i === 0) ctx.moveTo(x, y);
                    else ctx.lineTo(x, y);
                    
                    const nextAngle = angle + Math.PI / 5;
                    const innerX = Math.cos(nextAngle) * size * 0.2;
                    const innerY = Math.sin(nextAngle) * size * 0.2;
                    ctx.lineTo(innerX, innerY);
                }
                ctx.closePath();
                ctx.fillStyle = 'rgba(255,255,255,0.8)';
                ctx.fill();
                ctx.stroke();
                break;
        }
    }
    
    // 绘制障碍物
    drawObstacle(ctx, size) {
        ctx.globalAlpha = 0.8;
        
        switch (this.obstacle) {
            case ObstacleType.ICE:
                // 冰块效果
                ctx.fillStyle = 'rgba(200, 230, 255, 0.6)';
                ctx.strokeStyle = 'rgba(150, 200, 255, 0.8)';
                ctx.lineWidth = 2;
                ctx.beginPath();
                ctx.roundRect(-size, -size, size * 2, size * 2, 4);
                ctx.fill();
                ctx.stroke();
                // 冰晶裂纹
                ctx.strokeStyle = 'rgba(255,255,255,0.5)';
                ctx.lineWidth = 1;
                ctx.beginPath();
                ctx.moveTo(-size * 0.5, -size * 0.5);
                ctx.lineTo(size * 0.2, size * 0.1);
                ctx.lineTo(size * 0.5, size * 0.5);
                ctx.stroke();
                break;
                
            case ObstacleType.QUANTUM_BARRIER:
                // 量子屏障
                const barrierColor = this.obstacleHealth > 1 ? 'rgba(208, 0, 255, 0.6)' : 'rgba(208, 0, 255, 0.3)';
                ctx.fillStyle = barrierColor;
                ctx.strokeStyle = '#d000ff';
                ctx.lineWidth = 3;
                ctx.beginPath();
                ctx.roundRect(-size, -size, size * 2, size * 2, 4);
                ctx.fill();
                ctx.stroke();
                // 能量波纹
                ctx.strokeStyle = 'rgba(255,255,255,0.3)';
                ctx.lineWidth = 1;
                ctx.beginPath();
                ctx.arc(0, 0, size * 0.5, 0, Math.PI * 2);
                ctx.stroke();
                break;
                
            case ObstacleType.VINE:
                // 藤蔓
                ctx.strokeStyle = '#00aa44';
                ctx.lineWidth = 3;
                ctx.beginPath();
                for (let i = 0; i < 3; i++) {
                    const startX = -size + i * size;
                    ctx.moveTo(startX, -size);
                    ctx.quadraticCurveTo(startX + size * 0.3, 0, startX, size);
                }
                ctx.stroke();
                break;
        }
    }
    
    // 调整颜色亮度
    adjustColor(color, amount) {
        const hex = color.replace('#', '');
        const r = Math.max(0, Math.min(255, parseInt(hex.substr(0, 2), 16) + amount));
        const g = Math.max(0, Math.min(255, parseInt(hex.substr(2, 2), 16) + amount));
        const b = Math.max(0, Math.min(255, parseInt(hex.substr(4, 2), 16) + amount));
        return `rgb(${r},${g},${b})`;
    }
}

// 棋盘管理类
class BoardManager {
    constructor() {
        this.grid = [];
        this.size = 8;
        this.blockSize = GameConfig.BLOCK_SIZE;
        this.gap = GameConfig.BLOCK_GAP;
        this.padding = GameConfig.BOARD_PADDING;
        this.selectedBlock = null;
        this.isAnimating = false;
    }
    
    // 初始化棋盘
    init(size, levelData = null) {
        this.size = size;
        this.grid = [];
        
        // 创建空棋盘
        for (let row = 0; row < size; row++) {
            this.grid[row] = [];
            for (let col = 0; col < size; col++) {
                this.grid[row][col] = null;
            }
        }
        
        // 放置障碍物（如果有）
        if (levelData && levelData.obstacles) {
            this.placeObstacles(levelData.obstacles);
        }
        
        // 填充方块
        this.fillBoard();
        
        // 确保没有初始匹配
        while (this.findMatches().length > 0) {
            this.shuffleBoard();
        }
        
        // 确保有可行移动
        if (!this.hasPossibleMoves()) {
            this.shuffleBoard();
        }
        
        // 更新所有方块位置
        this.updateAllPositions();
    }
    
    // 放置障碍物
    placeObstacles(obstacles) {
        obstacles.forEach(obstacle => {
            obstacle.positions.forEach(([row, col]) => {
                if (row < this.size && col < this.size) {
                    const block = new Block(row, col, this.getRandomBlockType());
                    block.obstacle = obstacle.type;
                    block.obstacleHealth = obstacle.type === ObstacleType.QUANTUM_BARRIER ? 2 : 1;
                    this.grid[row][col] = block;
                }
            });
        });
    }
    
    // 填充棋盘
    fillBoard() {
        const types = Object.values(BlockType);
        
        for (let row = 0; row < this.size; row++) {
            for (let col = 0; col < this.size; col++) {
                if (!this.grid[row][col]) {
                    let type;
                    let attempts = 0;
                    
                    // 避免初始匹配
                    do {
                        type = types[Math.floor(Math.random() * types.length)];
                        attempts++;
                    } while (attempts < 10 && this.wouldMatch(row, col, type));
                    
                    this.grid[row][col] = new Block(row, col, type);
                }
            }
        }
    }
    
    // 检查是否会产生匹配
    wouldMatch(row, col, type) {
        // 检查左侧两个
        if (col >= 2) {
            if (this.grid[row][col-1]?.type === type && 
                this.grid[row][col-2]?.type === type) {
                return true;
            }
        }
        // 检查上方两个
        if (row >= 2) {
            if (this.grid[row-1][col]?.type === type && 
                this.grid[row-2][col]?.type === type) {
                return true;
            }
        }
        return false;
    }
    
    // 获取随机方块类型
    getRandomBlockType() {
        const types = Object.values(BlockType);
        return types[Math.floor(Math.random() * types.length)];
    }
    
    // 更新所有方块位置
    updateAllPositions() {
        for (let row = 0; row < this.size; row++) {
            for (let col = 0; col < this.size; col++) {
                const block = this.grid[row][col];
                if (block) {
                    block.row = row;
                    block.col = col;
                    block.updatePosition(this.blockSize, this.gap, this.padding);
                }
            }
        }
    }
    
    // 交换两个方块
    async swap(pos1, pos2) {
        const block1 = this.grid[pos1.row][pos1.col];
        const block2 = this.grid[pos2.row][pos2.col];
        
        if (!block1 || !block2) return false;
        if (block1.obstacle || block2.obstacle) return false;
        
        // 执行交换
        this.grid[pos1.row][pos1.col] = block2;
        this.grid[pos2.row][pos2.col] = block1;
        
        // 更新位置
        block1.row = pos2.row;
        block1.col = pos2.col;
        block2.row = pos1.row;
        block2.col = pos1.col;
        
        block1.isAnimating = true;
        block2.isAnimating = true;
        
        block1.updatePosition(this.blockSize, this.gap, this.padding);
        block2.updatePosition(this.blockSize, this.gap, this.padding);
        
        // 等待动画完成
        await this.wait(GameConfig.SWAP_DURATION);
        
        return true;
    }
    
    // 撤销交换
    async undoSwap(pos1, pos2) {
        return this.swap(pos2, pos1);
    }
    
    // 查找所有匹配
    findMatches() {
        const matches = [];
        const visited = new Set();
        
        // 横向检查
        for (let row = 0; row < this.size; row++) {
            for (let col = 0; col < this.size - 2; col++) {
                const match = this.checkLineMatch(row, col, 0, 1);
                if (match.length >= 3) {
                    match.forEach(pos => {
                        const key = `${pos.row},${pos.col}`;
                        if (!visited.has(key)) {
                            visited.add(key);
                        }
                    });
                    matches.push({ blocks: match, direction: 'horizontal' });
                }
            }
        }
        
        // 纵向检查
        for (let col = 0; col < this.size; col++) {
            for (let row = 0; row < this.size - 2; row++) {
                const match = this.checkLineMatch(row, col, 1, 0);
                if (match.length >= 3) {
                    match.forEach(pos => {
                        const key = `${pos.row},${pos.col}`;
                        if (!visited.has(key)) {
                            visited.add(key);
                        }
                    });
                    matches.push({ blocks: match, direction: 'vertical' });
                }
            }
        }
        
        return this.consolidateMatches(matches);
    }
    
    // 检查一条线上的匹配
    checkLineMatch(startRow, startCol, dRow, dCol) {
        const block = this.grid[startRow][startCol];
        if (!block || block.obstacle) return [];
        
        const type = block.type;
        const matched = [{ row: startRow, col: startCol }];
        
        let row = startRow + dRow;
        let col = startCol + dCol;
        
        while (row < this.size && col < this.size && row >= 0 && col >= 0) {
            const nextBlock = this.grid[row][col];
            if (nextBlock && nextBlock.type === type && !nextBlock.obstacle) {
                matched.push({ row, col });
                row += dRow;
                col += dCol;
            } else {
                break;
            }
        }
        
        return matched.length >= 3 ? matched : [];
    }
    
    // 合并匹配组
    consolidateMatches(matches) {
        // 合并重叠的匹配（L型、T型）
        const consolidated = [];
        const processed = new Set();
        
        for (const match of matches) {
            const key = match.blocks.map(b => `${b.row},${b.col}`).sort().join('|');
            if (!processed.has(key)) {
                processed.add(key);
                consolidated.push(match);
            }
        }
        
        return consolidated;
    }
    
    // 移除匹配的方块
    async removeMatches(matches) {
        const removedBlocks = [];
        const specialCreations = [];
        // 记录本次已伤害过的障碍格，避免同一障碍被多方向重复扣血
        const damagedObstacles = new Set();
        
        for (const match of matches) {
            const blocks = match.blocks;
            const matchType = this.grid[blocks[0].row][blocks[0].col]?.type;
            
            // 检查是否应该创建特效方块
            if (blocks.length >= 5) {
                // 检查是否为直线5连
                const isLine = this.isLinearMatch(blocks);
                if (isLine) {
                    // 魔力核心
                    const centerIndex = Math.floor(blocks.length / 2);
                    specialCreations.push({
                        pos: blocks[centerIndex],
                        special: SpecialType.MAGIC_CORE,
                        type: matchType
                    });
                } else {
                    // L型或T型 - 爆炸特效
                    specialCreations.push({
                        pos: blocks[0],
                        special: SpecialType.EXPLOSION,
                        type: matchType
                    });
                }
            } else if (blocks.length === 4) {
                // 直线特效
                const special = match.direction === 'horizontal' ? 
                    SpecialType.LINE_H : SpecialType.LINE_V;
                const centerIndex = Math.floor(blocks.length / 2);
                specialCreations.push({
                    pos: blocks[centerIndex],
                    special: special,
                    type: matchType
                });
            }
            
            // 标记要移除的方块
            for (const pos of blocks) {
                const block = this.grid[pos.row][pos.col];
                if (block && !block.isRemoving) {
                    if (block.obstacle) {
                        // 障碍物格本身被特效直接命中（如组合特效）
                        const key = `${pos.row},${pos.col}`;
                        if (!damagedObstacles.has(key)) {
                            damagedObstacles.add(key);
                            block.obstacleHealth--;
                            if (block.obstacleHealth <= 0) {
                                block.obstacle = null;
                            }
                        }
                    } else {
                        block.isRemoving = true;
                        removedBlocks.push({ block, pos });
                        
                        // 消除普通方块时，对四周相邻的障碍物造成伤害
                        const dirs = [[-1, 0], [1, 0], [0, -1], [0, 1]];
                        for (const [dr, dc] of dirs) {
                            const nr = pos.row + dr;
                            const nc = pos.col + dc;
                            const key = `${nr},${nc}`;
                            if (nr >= 0 && nr < this.size &&
                                nc >= 0 && nc < this.size &&
                                !damagedObstacles.has(key)) {
                                const neighbor = this.grid[nr][nc];
                                if (neighbor && neighbor.obstacle) {
                                    damagedObstacles.add(key);
                                    neighbor.obstacleHealth--;
                                    if (neighbor.obstacleHealth <= 0) {
                                        neighbor.obstacle = null;
                                    }
                                }
                            }
                        }
                    }
                }
            }
        }
        
        // 执行移除动画
        if (removedBlocks.length > 0) {
            await this.animateRemoval(removedBlocks);
            
            // 清除方块
            for (const { pos } of removedBlocks) {
                this.grid[pos.row][pos.col] = null;
            }
            
            // 创建特效方块
            for (const { pos, special, type } of specialCreations) {
                if (!this.grid[pos.row][pos.col]) {
                    const specialBlock = new Block(pos.row, pos.col, type);
                    specialBlock.special = special;
                    this.grid[pos.row][pos.col] = specialBlock;
                    specialBlock.updatePosition(this.blockSize, this.gap, this.padding);
                }
            }
        }
        
        return removedBlocks.map(r => r.block);
    }
    
    // 检查是否为线性匹配
    isLinearMatch(blocks) {
        if (blocks.length < 2) return true;
        
        const sameRow = blocks.every(b => b.row === blocks[0].row);
        const sameCol = blocks.every(b => b.col === blocks[0].col);
        
        return sameRow || sameCol;
    }
    
    // 移除动画
    async animateRemoval(removedBlocks) {
        const duration = GameConfig.REMOVE_DURATION;
        const startTime = Date.now();
        
        return new Promise(resolve => {
            const animate = () => {
                const elapsed = Date.now() - startTime;
                const progress = Math.min(elapsed / duration, 1);
                
                for (const { block } of removedBlocks) {
                    block.scale = 1 - progress;
                    block.alpha = 1 - progress;
                    block.rotation = progress * Math.PI * 0.5;
                }
                
                if (progress < 1) {
                    requestAnimationFrame(animate);
                } else {
                    resolve();
                }
            };
            animate();
        });
    }
    
    // 下落填充
    async dropBlocks() {
        let moved = false;
        
        for (let col = 0; col < this.size; col++) {
            // 找出本列所有障碍物行，将列拆分成若干独立段
            const obstacleRows = [];
            for (let row = 0; row < this.size; row++) {
                if (this.grid[row][col] && this.grid[row][col].obstacle) {
                    obstacleRows.push(row);
                }
            }
            
            // 段边界：-1（顶部虚拟边界）+ 障碍行 + size（底部虚拟边界）
            const boundaries = [-1, ...obstacleRows, this.size];
            
            for (let i = 0; i < boundaries.length - 1; i++) {
                const segTop = boundaries[i] + 1;      // 段的第一行（含）
                const segBottom = boundaries[i + 1] - 1; // 段的最后行（含）
                
                if (segTop > segBottom) continue; // 两个障碍物相邻，段为空
                
                // 将段内非空方块向下紧缩
                let emptyRow = segBottom;
                for (let row = segBottom; row >= segTop; row--) {
                    const block = this.grid[row][col];
                    if (block && !block.obstacle) {
                        if (row !== emptyRow) {
                            this.grid[emptyRow][col] = block;
                            this.grid[row][col] = null;
                            block.row = emptyRow;
                            block.col = col;
                            block.isAnimating = true;
                            block.updatePosition(this.blockSize, this.gap, this.padding);
                            moved = true;
                        }
                        emptyRow--;
                    }
                }
                
                // 在段顶部补充新方块，填满剩余空格
                for (let row = emptyRow; row >= segTop; row--) {
                    if (!this.grid[row][col]) {
                        const newBlock = new Block(row, col, this.getRandomBlockType());
                        newBlock.y = this.padding - this.blockSize * (emptyRow - row + 1);
                        newBlock.isAnimating = true;
                        newBlock.updatePosition(this.blockSize, this.gap, this.padding);
                        this.grid[row][col] = newBlock;
                        moved = true;
                    }
                }
            }
        }
        
        if (moved) {
            await this.wait(GameConfig.DROP_DURATION);
        }
        
        return moved;
    }
    
    // 触发特效方块
    async triggerSpecial(row, col) {
        const block = this.grid[row][col];
        if (!block || block.special === SpecialType.NONE) return [];
        
        const affected = [];
        const special = block.special;
        const color = block.getColor();
        
        block.special = SpecialType.NONE; // 防止重复触发
        
        switch (special) {
            case SpecialType.LINE_H:
                // 消除整行
                for (let c = 0; c < this.size; c++) {
                    if (this.grid[row][c] && !this.grid[row][c].obstacle) {
                        affected.push({ row, col: c });
                    }
                }
                // 触发特效
                particleSystem.createLineEffect(
                    this.padding,
                    this.padding + row * (this.blockSize + this.gap) + this.blockSize / 2,
                    this.padding + this.size * (this.blockSize + this.gap),
                    this.padding + row * (this.blockSize + this.gap) + this.blockSize / 2,
                    color
                );
                audioManager.playSpecial(SpecialType.LINE_H);
                break;
                
            case SpecialType.LINE_V:
                // 消除整列
                for (let r = 0; r < this.size; r++) {
                    if (this.grid[r][col] && !this.grid[r][col].obstacle) {
                        affected.push({ row: r, col });
                    }
                }
                // 触发特效
                particleSystem.createLineEffect(
                    this.padding + col * (this.blockSize + this.gap) + this.blockSize / 2,
                    this.padding,
                    this.padding + col * (this.blockSize + this.gap) + this.blockSize / 2,
                    this.padding + this.size * (this.blockSize + this.gap),
                    color
                );
                audioManager.playSpecial(SpecialType.LINE_V);
                break;
                
            case SpecialType.EXPLOSION:
                // 消除3x3范围
                for (let r = row - 1; r <= row + 1; r++) {
                    for (let c = col - 1; c <= col + 1; c++) {
                        if (r >= 0 && r < this.size && c >= 0 && c < this.size) {
                            if (this.grid[r][c] && !this.grid[r][c].obstacle) {
                                affected.push({ row: r, col: c });
                            }
                        }
                    }
                }
                // 触发爆炸特效
                particleSystem.createExplosion(
                    this.padding + col * (this.blockSize + this.gap) + this.blockSize / 2,
                    this.padding + row * (this.blockSize + this.gap) + this.blockSize / 2,
                    color,
                    20
                );
                audioManager.playSpecial(SpecialType.EXPLOSION);
                break;
                
            case SpecialType.MAGIC_CORE:
                // 消除全屏同色方块
                const targetType = block.type;
                for (let r = 0; r < this.size; r++) {
                    for (let c = 0; c < this.size; c++) {
                        if (this.grid[r][c] && this.grid[r][c].type === targetType && !this.grid[r][c].obstacle) {
                            affected.push({ row: r, col: c });
                        }
                    }
                }
                // 全屏闪光特效
                particleSystem.createMagicCoreEffect(
                    this.padding + col * (this.blockSize + this.gap) + this.blockSize / 2,
                    this.padding + row * (this.blockSize + this.gap) + this.blockSize / 2
                );
                audioManager.playSpecial(SpecialType.MAGIC_CORE);
                break;
        }
        
        return affected;
    }
    
    // 组合特效
    async triggerCombinedSpecial(block1, block2) {
        const special1 = block1.special;
        const special2 = block2.special;
        const affected = [];
        
        // 重置特效状态
        block1.special = SpecialType.NONE;
        block2.special = SpecialType.NONE;
        
        // 直线 + 直线 = 十字
        if ((special1 === SpecialType.LINE_H || special1 === SpecialType.LINE_V) &&
            (special2 === SpecialType.LINE_H || special2 === SpecialType.LINE_V)) {
            // 消除整行和整列
            const row = block1.row;
            const col = block1.col;
            
            for (let c = 0; c < this.size; c++) {
                if (this.grid[row][c]) affected.push({ row, col: c });
            }
            for (let r = 0; r < this.size; r++) {
                if (this.grid[r][col] && r !== row) affected.push({ row: r, col });
            }
        }
        // 爆炸 + 爆炸 = 5x5
        else if (special1 === SpecialType.EXPLOSION && special2 === SpecialType.EXPLOSION) {
            const row = block1.row;
            const col = block1.col;
            
            for (let r = row - 2; r <= row + 2; r++) {
                for (let c = col - 2; c <= col + 2; c++) {
                    if (r >= 0 && r < this.size && c >= 0 && c < this.size) {
                        if (this.grid[r][c]) affected.push({ row: r, col: c });
                    }
                }
            }
        }
        // 魔力核心 + 魔力核心 = 全屏清除（含障碍）+ 终极赛博光效
        else if (special1 === SpecialType.MAGIC_CORE && special2 === SpecialType.MAGIC_CORE) {
            for (let r = 0; r < this.size; r++) {
                for (let c = 0; c < this.size; c++) {
                    if (this.grid[r][c]) {
                        affected.push({ row: r, col: c });
                    }
                }
            }
            const cx = this.padding + block1.col * (this.blockSize + this.gap) + this.blockSize / 2;
            const cy = this.padding + block1.row * (this.blockSize + this.gap) + this.blockSize / 2;
            const canvasSize = this.getCanvasSize();
            particleSystem.createUltimateCyberEffect(cx, cy, canvasSize, canvasSize);
            audioManager.playSpecial(SpecialType.MAGIC_CORE);
        }
        // 魔力核心 + 任意特效 = 全屏该颜色转换为特效
        else if (special1 === SpecialType.MAGIC_CORE || special2 === SpecialType.MAGIC_CORE) {
            const otherSpecial = special1 === SpecialType.MAGIC_CORE ? special2 : special1;
            const targetBlock = special1 === SpecialType.MAGIC_CORE ? block2 : block1;
            const targetType = targetBlock.type;
            
            // 全屏同色方块
            for (let r = 0; r < this.size; r++) {
                for (let c = 0; c < this.size; c++) {
                    if (this.grid[r][c] && this.grid[r][c].type === targetType) {
                        affected.push({ row: r, col: c });
                        if (otherSpecial !== SpecialType.MAGIC_CORE) {
                            setTimeout(() => {
                                const b = this.grid[r][c];
                                if (b) {
                                    b.special = otherSpecial;
                                    this.triggerSpecial(r, c);
                                }
                            }, 100 * (r + c));
                        }
                    }
                }
            }
            particleSystem.createMagicCoreEffect(
                this.padding + block1.col * (this.blockSize + this.gap) + this.blockSize / 2,
                this.padding + block1.row * (this.blockSize + this.gap) + this.blockSize / 2
            );
            audioManager.playSpecial(SpecialType.MAGIC_CORE);
        }
        
        return affected;
    }
    
    // 检查是否有可行移动
    hasPossibleMoves() {
        for (let row = 0; row < this.size; row++) {
            for (let col = 0; col < this.size; col++) {
                // 检查右侧交换
                if (col < this.size - 1) {
                    if (this.wouldCreateMatch(row, col, row, col + 1)) {
                        return true;
                    }
                }
                // 检查下方交换
                if (row < this.size - 1) {
                    if (this.wouldCreateMatch(row, col, row + 1, col)) {
                        return true;
                    }
                }
            }
        }
        return false;
    }
    
    // 检查交换后是否会产生匹配
    wouldCreateMatch(r1, c1, r2, c2) {
        const block1 = this.grid[r1][c1];
        const block2 = this.grid[r2][c2];
        
        if (!block1 || !block2 || block1.obstacle || block2.obstacle) return false;
        
        // 临时交换
        this.grid[r1][c1] = block2;
        this.grid[r2][c2] = block1;
        
        // 检查匹配
        const hasMatch = 
            this.checkMatchAt(r1, c1, block2.type) || 
            this.checkMatchAt(r2, c2, block1.type);
        
        // 恢复
        this.grid[r1][c1] = block1;
        this.grid[r2][c2] = block2;
        
        return hasMatch;
    }
    
    // 检查指定位置是否有匹配
    checkMatchAt(row, col, type) {
        // 横向检查
        let count = 1;
        for (let c = col - 1; c >= 0 && this.grid[row][c]?.type === type; c--) count++;
        for (let c = col + 1; c < this.size && this.grid[row][c]?.type === type; c++) count++;
        if (count >= 3) return true;
        
        // 纵向检查
        count = 1;
        for (let r = row - 1; r >= 0 && this.grid[r][col]?.type === type; r--) count++;
        for (let r = row + 1; r < this.size && this.grid[r][col]?.type === type; r++) count++;
        if (count >= 3) return true;
        
        return false;
    }
    
    // 洗牌
    shuffleBoard() {
        const blocks = [];
        
        // 收集非障碍方块
        for (let row = 0; row < this.size; row++) {
            for (let col = 0; col < this.size; col++) {
                const block = this.grid[row][col];
                if (block && !block.obstacle) {
                    blocks.push(block);
                    this.grid[row][col] = null;
                }
            }
        }
        
        // Fisher-Yates 洗牌
        for (let i = blocks.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [blocks[i], blocks[j]] = [blocks[j], blocks[i]];
        }
        
        // 重新放置
        let blockIndex = 0;
        for (let row = 0; row < this.size; row++) {
            for (let col = 0; col < this.size; col++) {
                if (!this.grid[row][col]) {
                    const block = blocks[blockIndex++];
                    if (block) {
                        block.row = row;
                        block.col = col;
                        block.isAnimating = true;
                        this.grid[row][col] = block;
                    }
                }
            }
        }
        
        this.updateAllPositions();
    }
    
    // 获取画布尺寸
    getCanvasSize() {
        return this.size * (this.blockSize + this.gap) + this.padding * 2 - this.gap;
    }
    
    // 像素坐标转棋盘坐标
    pixelToGrid(x, y) {
        const col = Math.floor((x - this.padding) / (this.blockSize + this.gap));
        const row = Math.floor((y - this.padding) / (this.blockSize + this.gap));
        
        if (row >= 0 && row < this.size && col >= 0 && col < this.size) {
            return { row, col };
        }
        return null;
    }
    
    // 检查两个位置是否相邻
    isAdjacent(pos1, pos2) {
        const rowDiff = Math.abs(pos1.row - pos2.row);
        const colDiff = Math.abs(pos1.col - pos2.col);
        return (rowDiff === 1 && colDiff === 0) || (rowDiff === 0 && colDiff === 1);
    }
    
    // 更新所有方块
    update(dt) {
        if (!this.grid || !Array.isArray(this.grid)) return;
        
        for (let row = 0; row < this.size; row++) {
            if (!this.grid[row]) continue;
            for (let col = 0; col < this.size; col++) {
                const block = this.grid[row][col];
                if (block) {
                    block.update(dt);
                }
            }
        }
    }
    
    // 绘制棋盘
    draw(ctx) {
        if (!ctx) {
            console.warn('BoardManager.draw: no context');
            return;
        }
        
        let drawnCount = 0;
        for (let row = 0; row < this.size; row++) {
            for (let col = 0; col < this.size; col++) {
                const block = this.grid[row][col];
                if (block) {
                    block.draw(ctx, this.blockSize);
                    drawnCount++;
                }
            }
        }
        
        if (drawnCount === 0) {
            console.warn('BoardManager.draw: no blocks drawn, grid size:', this.size);
        }
        
        // 绘制选中高亮
        if (this.selectedBlock) {
            const block = this.grid[this.selectedBlock.row][this.selectedBlock.col];
            if (block) {
                ctx.save();
                ctx.strokeStyle = '#ffffff';
                ctx.lineWidth = 3;
                ctx.shadowColor = '#ffffff';
                ctx.shadowBlur = 10;
                ctx.strokeRect(
                    block.x - this.blockSize / 2 - 2,
                    block.y - this.blockSize / 2 - 2,
                    this.blockSize + 4,
                    this.blockSize + 4
                );
                ctx.restore();
            }
        }
    }
    
    // 藤蔓扩散：每回合随机选一个相邻格扩散
    spreadVines() {
        const vinePositions = [];
        for (let row = 0; row < this.size; row++) {
            for (let col = 0; col < this.size; col++) {
                const block = this.grid[row][col];
                if (block && block.obstacle === ObstacleType.VINE) {
                    vinePositions.push({ row, col });
                }
            }
        }
        
        if (vinePositions.length === 0) return false;
        
        const dirs = [[-1, 0], [1, 0], [0, -1], [0, 1]];
        let spread = false;
        
        for (const pos of vinePositions) {
            const shuffled = [...dirs].sort(() => Math.random() - 0.5);
            for (const [dr, dc] of shuffled) {
                const nr = pos.row + dr;
                const nc = pos.col + dc;
                if (nr >= 0 && nr < this.size && nc >= 0 && nc < this.size) {
                    const neighbor = this.grid[nr][nc];
                    if (neighbor && !neighbor.obstacle) {
                        neighbor.obstacle = ObstacleType.VINE;
                        neighbor.obstacleHealth = 1;
                        spread = true;
                        break;
                    }
                }
            }
        }
        
        return spread;
    }
    
    // 等待工具函数
    wait(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }
}

// 创建全局棋盘管理器实例
const boardManager = new BoardManager();
