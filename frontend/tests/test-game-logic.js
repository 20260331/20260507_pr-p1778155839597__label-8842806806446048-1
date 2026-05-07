// -*- coding: utf-8 -*-
/**
 * 赛博消消乐 - 游戏核心逻辑单元测试
 */

// 模拟浏览器环境中缺失的对象
if (typeof window === 'undefined') {
    global.localStorage = {
        data: {},
        getItem(key) { return this.data[key] || null; },
        setItem(key, value) { this.data[key] = value; },
        removeItem(key) { delete this.data[key]; },
        clear() { this.data = {}; }
    };
}

// 加载依赖（Node.js 环境）
let TestRunner, assert, constants, eventBus, GameEvents;

if (typeof require !== 'undefined') {
    ({ TestRunner, assert } = require('./test-runner.js'));
    constants = require('../js/constants.js');
    ({ eventBus, GameEvents } = require('../js/event-bus.js'));
    
    // 导入常量到全局
    Object.assign(global, constants);
}

const runner = new TestRunner();

// ==================== 常量测试 ====================
runner.describe('常量定义测试', () => {
    runner.it('应正确定义6种基础方块类型', () => {
        assert.equal(Object.keys(BlockType).length, 6);
        assert.ok(BlockType.ENERGY_CORE);
        assert.ok(BlockType.QUANTUM_CHIP);
        assert.ok(BlockType.PULSE_BATTERY);
        assert.ok(BlockType.SUPER_CRYSTAL);
        assert.ok(BlockType.HOLO_PROJECTOR);
        assert.ok(BlockType.NEURAL_LINK);
    });
    
    runner.it('应正确定义方块颜色映射', () => {
        assert.equal(BlockColors[BlockType.ENERGY_CORE], '#00f0ff');
        assert.equal(BlockColors[BlockType.QUANTUM_CHIP], '#d000ff');
        assert.equal(BlockColors[BlockType.PULSE_BATTERY], '#ff0080');
    });
    
    runner.it('应正确定义4种特效类型', () => {
        assert.ok(SpecialType.NONE);
        assert.ok(SpecialType.LINE_H);
        assert.ok(SpecialType.LINE_V);
        assert.ok(SpecialType.EXPLOSION);
        assert.ok(SpecialType.MAGIC_CORE);
    });
    
    runner.it('应正确定义3种障碍类型', () => {
        assert.ok(ObstacleType.ICE);
        assert.ok(ObstacleType.QUANTUM_BARRIER);
        assert.ok(ObstacleType.VINE);
    });
    
    runner.it('应正确定义3种道具类型', () => {
        assert.ok(ItemType.QUANTUM_SHUFFLE);
        assert.ok(ItemType.SUPER_HAMMER);
        assert.ok(ItemType.FORCE_SWAP);
    });
    
    runner.it('应正确定义6种游戏状态', () => {
        assert.equal(Object.keys(GameStatus).length, 6);
        assert.ok(GameStatus.IDLE);
        assert.ok(GameStatus.PLAYING);
        assert.ok(GameStatus.PAUSED);
        assert.ok(GameStatus.ANIMATING);
        assert.ok(GameStatus.GAME_OVER);
        assert.ok(GameStatus.LEVEL_COMPLETE);
    });
    
    runner.it('应正确定义游戏配置', () => {
        assert.equal(GameConfig.BOARD_SIZE.MOBILE, 6);
        assert.equal(GameConfig.BOARD_SIZE.TABLET, 7);
        assert.equal(GameConfig.BOARD_SIZE.DESKTOP, 8);
        assert.greaterThan(GameConfig.BLOCK_SIZE, 0);
        assert.greaterThan(GameConfig.SCORE_PER_BLOCK, 0);
    });
    
    runner.it('应正确定义皮肤类型', () => {
        assert.ok(SkinType.DEFAULT);
        assert.ok(SkinType.NEON_GRADIENT);
        assert.ok(SkinType.HOLOGRAM);
        assert.ok(SkinType.MATRIX);
        assert.ok(SkinType.PLASMA);
        assert.ok(SkinType.QUANTUM);
    });
    
    runner.it('应正确定义皮肤配置', () => {
        assert.ok(SkinConfig[SkinType.DEFAULT]);
        assert.equal(SkinConfig[SkinType.DEFAULT].unlockLevel, 0);
        assert.equal(SkinConfig[SkinType.NEON_GRADIENT].unlockLevel, 1);
        assert.equal(SkinConfig[SkinType.NEON_GRADIENT].unlockStars, 3);
    });
    
    runner.it('应正确定义奖励配置', () => {
        assert.ok(RewardConfig.DAILY_LOGIN);
        assert.ok(RewardConfig.DAILY_LOGIN.DAY_1);
        assert.ok(RewardConfig.DAILY_LOGIN.DAY_7);
        assert.ok(RewardConfig.EXCHANGE_PRICES);
        assert.greaterThan(RewardConfig.EXCHANGE_PRICES[ItemType.QUANTUM_SHUFFLE], 0);
    });
});

// ==================== 事件总线测试 ====================
runner.describe('事件总线测试', () => {
    runner.it('应能订阅和发布事件', () => {
        let received = false;
        let receivedData = null;
        
        eventBus.on('test:event', (data) => {
            received = true;
            receivedData = data;
        });
        
        eventBus.emit('test:event', { message: 'hello' });
        
        assert.ok(received);
        assert.equal(receivedData.message, 'hello');
        
        eventBus.clear();
    });
    
    runner.it('应能取消订阅', () => {
        let count = 0;
        const handler = () => { count++; };
        
        eventBus.on('test:unsubscribe', handler);
        eventBus.emit('test:unsubscribe');
        assert.equal(count, 1);
        
        eventBus.off('test:unsubscribe', handler);
        eventBus.emit('test:unsubscribe');
        assert.equal(count, 1); // 不应该再增加
        
        eventBus.clear();
    });
    
    runner.it('应支持一次性订阅', () => {
        let count = 0;
        
        eventBus.once('test:once', () => { count++; });
        eventBus.emit('test:once');
        eventBus.emit('test:once');
        
        assert.equal(count, 1);
        
        eventBus.clear();
    });
    
    runner.it('应能获取监听器数量', () => {
        eventBus.on('test:count', () => {});
        eventBus.on('test:count', () => {});
        
        assert.equal(eventBus.listenerCount('test:count'), 2);
        assert.equal(eventBus.listenerCount('test:nonexistent'), 0);
        
        eventBus.clear();
    });
    
    runner.it('应定义所有游戏事件常量', () => {
        assert.ok(GameEvents.GAME_START);
        assert.ok(GameEvents.LEVEL_COMPLETE);
        assert.ok(GameEvents.ITEM_USE);
        assert.ok(GameEvents.SKIN_CHANGE);
        assert.ok(GameEvents.DAILY_REWARD_CLAIM);
    });
});

// ==================== 奖励系统测试 ====================
runner.describe('奖励系统配置测试', () => {
    runner.it('应有7天的每日登录奖励', () => {
        for (let i = 1; i <= 7; i++) {
            assert.ok(RewardConfig.DAILY_LOGIN[`DAY_${i}`], `缺少第${i}天的奖励配置`);
        }
    });
    
    runner.it('每日奖励应包含有效的道具类型', () => {
        for (let i = 1; i <= 7; i++) {
            const reward = RewardConfig.DAILY_LOGIN[`DAY_${i}`];
            for (const key of Object.keys(reward)) {
                if (key !== 'points') {
                    assert.ok(
                        Object.values(ItemType).includes(key),
                        `第${i}天奖励包含无效道具类型: ${key}`
                    );
                }
            }
        }
    });
    
    runner.it('第7天奖励应最丰厚', () => {
        const day7 = RewardConfig.DAILY_LOGIN.DAY_7;
        assert.ok(day7[ItemType.QUANTUM_SHUFFLE] >= 3);
        assert.ok(day7[ItemType.SUPER_HAMMER] >= 3);
        assert.ok(day7[ItemType.FORCE_SWAP] >= 3);
        assert.ok(day7.points >= 100);
    });
    
    runner.it('道具兑换价格应合理', () => {
        const prices = RewardConfig.EXCHANGE_PRICES;
        assert.greaterThan(prices[ItemType.QUANTUM_SHUFFLE], 0);
        assert.greaterThan(prices[ItemType.SUPER_HAMMER], 0);
        assert.greaterThan(prices[ItemType.FORCE_SWAP], 0);
        
        // 强制交换应该最贵
        assert.greaterThan(
            prices[ItemType.FORCE_SWAP],
            prices[ItemType.QUANTUM_SHUFFLE]
        );
    });
    
    runner.it('关卡积分奖励应递增', () => {
        const points = RewardConfig.LEVEL_POINTS;
        assert.lessThan(points.ONE_STAR, points.TWO_STAR);
        assert.lessThan(points.TWO_STAR, points.THREE_STAR);
    });
});

// ==================== 皮肤系统测试 ====================
runner.describe('皮肤系统配置测试', () => {
    runner.it('所有皮肤类型应有对应配置', () => {
        for (const type of Object.values(SkinType)) {
            assert.ok(SkinConfig[type], `缺少皮肤配置: ${type}`);
        }
    });
    
    runner.it('每个皮肤应有完整的颜色配置', () => {
        for (const [type, config] of Object.entries(SkinConfig)) {
            assert.ok(config.colors, `皮肤 ${type} 缺少颜色配置`);
            
            for (const blockType of Object.values(BlockType)) {
                assert.ok(
                    config.colors[blockType],
                    `皮肤 ${type} 缺少方块 ${blockType} 的颜色`
                );
            }
        }
    });
    
    runner.it('默认皮肤应无解锁条件', () => {
        const defaultSkin = SkinConfig[SkinType.DEFAULT];
        assert.equal(defaultSkin.unlockLevel, 0);
        assert.equal(defaultSkin.unlockStars, 0);
    });
    
    runner.it('皮肤解锁关卡应递增', () => {
        const levels = Object.values(SkinConfig)
            .map(c => c.unlockLevel)
            .filter(l => l > 0)
            .sort((a, b) => a - b);
        
        // 应该有多个不同解锁关卡
        assert.greaterThan(levels.length, 1);
    });
    
    runner.it('皮肤应有名称属性', () => {
        for (const [type, config] of Object.entries(SkinConfig)) {
            assert.ok(config.name, `皮肤 ${type} 缺少名称`);
            assert.ok(typeof config.name === 'string');
        }
    });
});

// ==================== 游戏配置测试 ====================
runner.describe('游戏配置测试', () => {
    runner.it('棋盘大小配置应合理', () => {
        assert.lessThan(GameConfig.BOARD_SIZE.MOBILE, GameConfig.BOARD_SIZE.TABLET);
        assert.lessThan(GameConfig.BOARD_SIZE.TABLET, GameConfig.BOARD_SIZE.DESKTOP);
    });
    
    runner.it('星级阈值应合理', () => {
        const thresholds = GameConfig.STAR_THRESHOLDS;
        assert.greaterThan(thresholds.THREE_STAR, thresholds.TWO_STAR);
        assert.greaterThan(thresholds.TWO_STAR, thresholds.ONE_STAR);
        assert.equal(thresholds.ONE_STAR, 0);
    });
    
    runner.it('连击乘数应大于1', () => {
        assert.greaterThan(GameConfig.COMBO_MULTIPLIER, 1);
    });
});

// 运行测试
runner.run().then(result => {
    if (typeof process !== 'undefined') {
        process.exit(result.failed > 0 ? 1 : 0);
    }
});
