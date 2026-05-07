// -*- coding: utf-8 -*-
/**
 * 赛博消消乐 - 粒子系统
 * 用于背景效果和消除特效
 */

class Particle {
    constructor(x, y, options = {}) {
        this.x = x;
        this.y = y;
        this.vx = options.vx || (Math.random() - 0.5) * 4;
        this.vy = options.vy || (Math.random() - 0.5) * 4;
        this.size = options.size || Math.random() * 3 + 1;
        this.color = options.color || '#00f0ff';
        this.alpha = options.alpha || 1;
        this.decay = options.decay || 0.02;
        this.gravity = options.gravity || 0;
        this.life = 1;
    }
    
    update() {
        this.x += this.vx;
        this.y += this.vy;
        this.vy += this.gravity;
        this.life -= this.decay;
        this.alpha = this.life;
        return this.life > 0;
    }
    
    draw(ctx) {
        ctx.save();
        ctx.globalAlpha = this.alpha;
        ctx.fillStyle = this.color;
        ctx.shadowColor = this.color;
        ctx.shadowBlur = 10;
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
    }
}

class BackgroundParticle {
    constructor(canvas) {
        this.canvas = canvas;
        this.x = Math.random() * canvas.width;
        this.y = Math.random() * canvas.height;
        this.size = Math.random() * 2 + 0.5;
        this.speedX = (Math.random() - 0.5) * 0.5;
        this.speedY = Math.random() * 0.5 + 0.2;
        this.color = this.getRandomColor();
        this.alpha = Math.random() * 0.5 + 0.1;
        this.pulse = Math.random() * Math.PI * 2;
    }
    
    getRandomColor() {
        const colors = ['#00f0ff', '#d000ff', '#ff0080', '#00ff88'];
        return colors[Math.floor(Math.random() * colors.length)];
    }
    
    update() {
        this.x += this.speedX;
        this.y += this.speedY;
        this.pulse += 0.02;
        
        // 循环
        if (this.y > this.canvas.height) {
            this.y = 0;
            this.x = Math.random() * this.canvas.width;
        }
        if (this.x < 0) this.x = this.canvas.width;
        if (this.x > this.canvas.width) this.x = 0;
    }
    
    draw(ctx) {
        const pulseAlpha = this.alpha + Math.sin(this.pulse) * 0.2;
        ctx.save();
        ctx.globalAlpha = Math.max(0, pulseAlpha);
        ctx.fillStyle = this.color;
        ctx.shadowColor = this.color;
        ctx.shadowBlur = 5;
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
    }
}

class ParticleSystem {
    constructor() {
        this.canvas = null;
        this.ctx = null;
        this.particles = [];
        this.backgroundParticles = [];
        this.gameParticles = [];
        this.gameOverlay = null;
        this.gameOverlayCtx = null;
        this.animationId = null;
        this.isRunning = false;
    }
    
    init(canvas) {
        this.canvas = canvas;
        this.ctx = canvas.getContext('2d');
        this.resize();
        
        // 创建背景粒子
        this.createBackgroundParticles(50);
        
        // 开始动画
        this.start();
        
        // 监听窗口大小变化
        window.addEventListener('resize', () => this.resize());
    }
    
    // 设置游戏内特效画布（消除特效显示在方块位置）
    setGameOverlay(canvas) {
        this.gameOverlay = canvas;
        this.gameOverlayCtx = canvas ? canvas.getContext('2d') : null;
    }
    
    // 在游戏画布坐标下创建消除特效（直接使用方块坐标，无需转换）
    createGameExplosion(x, y, color, count = 15) {
        for (let i = 0; i < count; i++) {
            const angle = (Math.PI * 2 / count) * i;
            const speed = Math.random() * 5 + 3;
            this.gameParticles.push(new Particle(x, y, {
                vx: Math.cos(angle) * speed,
                vy: Math.sin(angle) * speed,
                color: color,
                size: Math.random() * 4 + 2,
                decay: 0.03,
                gravity: 0.1
            }));
        }
    }
    
    createGameComboEffect(x, y, combo) {
        const colors = ['#00f0ff', '#d000ff', '#ff0080', '#00ff88', '#ff8800'];
        const color = colors[Math.min(combo - 1, colors.length - 1)];
        for (let i = 0; i < combo * 5; i++) {
            const angle = Math.random() * Math.PI * 2;
            const speed = Math.random() * 4 + 2;
            this.gameParticles.push(new Particle(x, y, {
                vx: Math.cos(angle) * speed,
                vy: Math.sin(angle) * speed - 2,
                color: color,
                size: Math.random() * 4 + 2,
                decay: 0.025,
                gravity: 0.05
            }));
        }
    }
    
    resize() {
        if (!this.canvas) return;
        this.canvas.width = window.innerWidth;
        this.canvas.height = window.innerHeight;
    }
    
    createBackgroundParticles(count) {
        this.backgroundParticles = [];
        for (let i = 0; i < count; i++) {
            this.backgroundParticles.push(new BackgroundParticle(this.canvas));
        }
    }
    
    // 创建消除爆炸效果（游戏内用 createGameExplosion）
    createExplosion(x, y, color, count = 15) {
        if (this.gameOverlay) {
            this.createGameExplosion(x, y, color, count);
            return;
        }
        for (let i = 0; i < count; i++) {
            const angle = (Math.PI * 2 / count) * i;
            const speed = Math.random() * 5 + 3;
            this.particles.push(new Particle(x, y, {
                vx: Math.cos(angle) * speed,
                vy: Math.sin(angle) * speed,
                color: color,
                size: Math.random() * 4 + 2,
                decay: 0.03,
                gravity: 0.1
            }));
        }
    }
    
    // 创建直线特效粒子（游戏内时加到 gameParticles）
    createLineEffect(startX, startY, endX, endY, color) {
        const target = this.gameOverlay ? this.gameParticles : this.particles;
        const distance = Math.sqrt((endX - startX) ** 2 + (endY - startY) ** 2);
        const steps = Math.floor(distance / 10);
        const dx = (endX - startX) / steps;
        const dy = (endY - startY) / steps;
        
        for (let i = 0; i < steps; i++) {
            setTimeout(() => {
                const x = startX + dx * i;
                const y = startY + dy * i;
                for (let j = 0; j < 3; j++) {
                    target.push(new Particle(x, y, {
                        vx: (Math.random() - 0.5) * 2,
                        vy: (Math.random() - 0.5) * 2,
                        color: color,
                        size: Math.random() * 3 + 1,
                        decay: 0.05
                    }));
                }
            }, i * 20);
        }
    }
    
    // 创建魔力核心效果
    createMagicCoreEffect(x, y) {
        const target = this.gameOverlay ? this.gameParticles : this.particles;
        // 中心爆发
        for (let i = 0; i < 30; i++) {
            const angle = Math.random() * Math.PI * 2;
            const speed = Math.random() * 8 + 4;
            const color = ['#00f0ff', '#d000ff', '#ff0080'][Math.floor(Math.random() * 3)];
            target.push(new Particle(x, y, {
                vx: Math.cos(angle) * speed,
                vy: Math.sin(angle) * speed,
                color: color,
                size: Math.random() * 5 + 3,
                decay: 0.02,
                gravity: 0
            }));
        }
        
        // 光环扩散
        const ringTarget = this.gameOverlay ? this.gameParticles : this.particles;
        const ringParticles = 24;
        for (let i = 0; i < ringParticles; i++) {
            const angle = (Math.PI * 2 / ringParticles) * i;
            const speed = 6;
            ringTarget.push(new Particle(x, y, {
                vx: Math.cos(angle) * speed,
                vy: Math.sin(angle) * speed,
                color: '#d000ff',
                size: 4,
                decay: 0.015
            }));
        }
    }
    
    // 终极赛博光效（魔力核心+魔力核心：多波次全屏粒子爆发 + 多色光环扩散）
    createUltimateCyberEffect(centerX, centerY, canvasW, canvasH) {
        const target = this.gameOverlay ? this.gameParticles : this.particles;
        const colors = ['#00f0ff', '#d000ff', '#ff0080', '#00ff88', '#ff8800', '#ffffff'];
        
        // 全屏随机粒子爆发
        for (let i = 0; i < 80; i++) {
            const x = Math.random() * canvasW;
            const y = Math.random() * canvasH;
            const color = colors[Math.floor(Math.random() * colors.length)];
            target.push(new Particle(x, y, {
                vx: (Math.random() - 0.5) * 6,
                vy: (Math.random() - 0.5) * 6,
                color: color,
                size: Math.random() * 6 + 3,
                decay: 0.012,
                gravity: 0
            }));
        }
        
        // 中心多波光环扩散
        for (let wave = 0; wave < 3; wave++) {
            setTimeout(() => {
                const ringCount = 36;
                const speed = 6 + wave * 3;
                const waveColor = colors[wave % colors.length];
                for (let i = 0; i < ringCount; i++) {
                    const angle = (Math.PI * 2 / ringCount) * i;
                    target.push(new Particle(centerX, centerY, {
                        vx: Math.cos(angle) * speed,
                        vy: Math.sin(angle) * speed,
                        color: waveColor,
                        size: 5 - wave,
                        decay: 0.01
                    }));
                }
            }, wave * 150);
        }
        
        // 角落向中心汇聚
        const corners = [[0, 0], [canvasW, 0], [0, canvasH], [canvasW, canvasH]];
        for (const [cx, cy] of corners) {
            const dx = centerX - cx;
            const dy = centerY - cy;
            const dist = Math.sqrt(dx * dx + dy * dy);
            const steps = 8;
            for (let i = 0; i < steps; i++) {
                const color = colors[Math.floor(Math.random() * colors.length)];
                const t = i / steps;
                target.push(new Particle(cx + dx * t * 0.3, cy + dy * t * 0.3, {
                    vx: (dx / dist) * (4 + i),
                    vy: (dy / dist) * (4 + i),
                    color: color,
                    size: Math.random() * 4 + 2,
                    decay: 0.015,
                    gravity: 0
                }));
            }
        }
    }
    
    // 创建光环效果
    createRingEffect(x, y, color) {
        const target = this.gameOverlay ? this.gameParticles : this.particles;
        const ringParticles = 24;
        for (let i = 0; i < ringParticles; i++) {
            const angle = (Math.PI * 2 / ringParticles) * i;
            const speed = 6;
            target.push(new Particle(x, y, {
                vx: Math.cos(angle) * speed,
                vy: Math.sin(angle) * speed,
                color: color,
                size: 4,
                decay: 0.015
            }));
        }
    }
    
    // 创建闪光效果
    createSparkle(x, y, color) {
        for (let i = 0; i < 5; i++) {
            this.particles.push(new Particle(x + (Math.random() - 0.5) * 20, y + (Math.random() - 0.5) * 20, {
                vx: (Math.random() - 0.5) * 1,
                vy: -Math.random() * 2 - 1,
                color: color,
                size: Math.random() * 2 + 1,
                decay: 0.04
            }));
        }
    }
    
    // 创建连击效果
    createComboEffect(x, y, combo) {
        const colors = ['#00f0ff', '#d000ff', '#ff0080', '#00ff88', '#ff8800'];
        const color = colors[Math.min(combo - 1, colors.length - 1)];
        
        for (let i = 0; i < combo * 5; i++) {
            const angle = Math.random() * Math.PI * 2;
            const speed = Math.random() * 4 + 2;
            this.particles.push(new Particle(x, y, {
                vx: Math.cos(angle) * speed,
                vy: Math.sin(angle) * speed - 2,
                color: color,
                size: Math.random() * 4 + 2,
                decay: 0.025,
                gravity: 0.05
            }));
        }
    }
    
    start() {
        if (this.isRunning) return;
        this.isRunning = true;
        this.animate();
    }
    
    stop() {
        this.isRunning = false;
        if (this.animationId) {
            cancelAnimationFrame(this.animationId);
            this.animationId = null;
        }
    }
    
    animate() {
        if (!this.isRunning) return;
        
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        
        // 更新和绘制背景粒子
        this.backgroundParticles.forEach(p => {
            p.update();
            p.draw(this.ctx);
        });
        
        // 更新和绘制特效粒子
        this.particles = this.particles.filter(p => {
            if (p.update()) {
                p.draw(this.ctx);
                return true;
            }
            return false;
        });
        
        // 游戏内特效（在 overlay 上绘制，位于方块位置）
        if (this.gameOverlayCtx && this.gameOverlay) {
            this.gameOverlayCtx.clearRect(0, 0, this.gameOverlay.width, this.gameOverlay.height);
            this.gameParticles = this.gameParticles.filter(p => {
                if (p.update()) {
                    p.draw(this.gameOverlayCtx);
                    return true;
                }
                return false;
            });
        }
        
        this.animationId = requestAnimationFrame(() => this.animate());
    }
    
    clear() {
        this.particles = [];
        this.gameParticles = [];
    }
}

// 创建全局粒子系统实例
const particleSystem = new ParticleSystem();
