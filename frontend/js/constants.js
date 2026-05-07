// -*- coding: utf-8 -*-
/**
 * 赛博消消乐 - 常量定义
 */

// 方块类型
const BlockType = {
    ENERGY_CORE: 'energy_core',      // 能量核心 - 霓虹蓝 - 圆形
    QUANTUM_CHIP: 'quantum_chip',    // 量子芯片 - 荧光紫 - 方形
    PULSE_BATTERY: 'pulse_battery',  // 脉冲电池 - 科技红 - 三角形
    SUPER_CRYSTAL: 'super_crystal',  // 超导晶体 - 荧光绿 - 菱形
    HOLO_PROJECTOR: 'holo_projector',// 全息投影 - 橙色 - 五边形
    NEURAL_LINK: 'neural_link'       // 神经接口 - 粉色 - 六边形
};

// 方块颜色映射
const BlockColors = {
    [BlockType.ENERGY_CORE]: '#00f0ff',
    [BlockType.QUANTUM_CHIP]: '#d000ff',
    [BlockType.PULSE_BATTERY]: '#ff0080',
    [BlockType.SUPER_CRYSTAL]: '#00ff88',
    [BlockType.HOLO_PROJECTOR]: '#ff8800',
    [BlockType.NEURAL_LINK]: '#ff66b2'
};

// 特效类型
const SpecialType = {
    NONE: 'none',
    LINE_H: 'line_horizontal',   // 横向直线特效 - 4连
    LINE_V: 'line_vertical',     // 纵向直线特效 - 4连
    EXPLOSION: 'explosion',       // 爆炸特效 - L/T型5连
    MAGIC_CORE: 'magic_core'      // 魔力核心 - 5直线连
};

// 障碍类型
const ObstacleType = {
    ICE: 'ice',                   // 冰块 - 消除一次解除
    QUANTUM_BARRIER: 'quantum_barrier', // 量子屏障 - 消除两次
    VINE: 'vine'                  // 藤蔓 - 每回合扩散
};

// 道具类型
const ItemType = {
    QUANTUM_SHUFFLE: 'quantum_shuffle',  // 量子重排
    SUPER_HAMMER: 'super_hammer',        // 超导锤
    FORCE_SWAP: 'force_swap'             // 强制交换
};

// 道具图标 SVG path
const ItemIcons = {
    [ItemType.QUANTUM_SHUFFLE]: '<path d="M10.59 9.17L5.41 4 4 5.41l5.17 5.17 1.42-1.41zM14.5 4l2.04 2.04L4 18.59 5.41 20 17.96 7.46 20 9.5V4h-5.5zm.33 9.41l-1.41 1.41 3.13 3.13L14.5 20H20v-5.5l-2.04 2.04-3.13-3.13z"/>',
    [ItemType.SUPER_HAMMER]: '<path d="M2 19.63l.99 1.42 4.55-3.17 3.01 1.27.49-2.4-4.93-2.07-4.11 4.95zm18.58-6.91l-1.41-1.41-2.12 2.12-1.42-1.42 2.12-2.12-1.41-1.41-2.12 2.12-5.65-5.65 2.12-2.12-1.41-1.42-2.12 2.12-1.41-1.41 2.12-2.12L6.41 0 0 6.41l1.41 1.41 2.12-2.12 1.41 1.42-2.12 2.12 1.41 1.41 2.12-2.12 5.65 5.65-2.12 2.12 1.41 1.41 2.12-2.12 1.42 1.42-2.12 2.12 1.41 1.41 5.18-5.17z"/>',
    [ItemType.FORCE_SWAP]: '<path d="M6.99 11L3 15l3.99 4v-3H14v-2H6.99v-3zM21 9l-3.99-4v3H10v2h7.01v3L21 9z"/>'
};

// 关卡目标类型
const TargetType = {
    SCORE: 'score',           // 分数目标
    COLLECT: 'collect',       // 收集目标
    OBSTACLE: 'obstacle'      // 障碍清除
};

// 游戏状态
const GameStatus = {
    IDLE: 'idle',
    PLAYING: 'playing',
    PAUSED: 'paused',
    ANIMATING: 'animating',
    GAME_OVER: 'game_over',
    LEVEL_COMPLETE: 'level_complete'
};

// 游戏模式
const GameMode = {
    /** 普通关卡模式（限步数） */
    CLASSIC: 'classic',
    /** 限时挑战模式（60 秒倒计时） */
    TIMED_CHALLENGE: 'timed_challenge'
};

// 限时挑战配置
const TimedChallengeConfig = {
    /** 倒计时总时长（秒） */
    DURATION: 60,
    /** 棋盘大小 */
    GRID_SIZE: 8,
    /** 排名榜最大记录条数 */
    MAX_RANKING_RECORDS: 10,
    /** 警告阈值（剩余秒数 ≤ 此值时触发警告） */
    WARNING_THRESHOLD: 10
};

// 游戏配置
const GameConfig = {
    // 棋盘大小配置
    BOARD_SIZE: {
        MOBILE: 6,
        TABLET: 7,
        DESKTOP: 8
    },
    
    // 方块大小
    BLOCK_SIZE: 60,
    BLOCK_GAP: 4,
    BOARD_PADDING: 16,
    
    // 动画时长 (ms)
    SWAP_DURATION: 200,
    DROP_DURATION: 150,
    REMOVE_DURATION: 300,
    
    // 分数配置
    SCORE_PER_BLOCK: 10,
    COMBO_MULTIPLIER: 1.5,
    
    // 星级评价阈值 (剩余步数百分比)
    STAR_THRESHOLDS: {
        THREE_STAR: 0.3,  // 剩余步数 > 30%
        TWO_STAR: 0.15,   // 剩余步数 > 15%
        ONE_STAR: 0       // 完成即可
    },
    
    // 步数转化特效触发阈值
    BONUS_MOVES_THRESHOLD: 5
};

// 音效配置
const SoundEffects = {
    BGM: 'bgm',
    SWAP: 'swap',
    MATCH: 'match',
    COMBO: 'combo',
    SPECIAL: 'special',
    ITEM_USE: 'item_use',
    LEVEL_WIN: 'level_win',
    LEVEL_FAIL: 'level_fail',
    BUTTON_CLICK: 'button_click'
};

// 皮肤类型
const SkinType = {
    DEFAULT: 'default',           // 默认皮肤
    NEON_GRADIENT: 'neon_gradient', // 霓虹渐变
    HOLOGRAM: 'hologram',         // 全息投影
    MATRIX: 'matrix',             // 矩阵数码
    PLASMA: 'plasma',             // 等离子
    QUANTUM: 'quantum'            // 量子纠缠
};

// 皮肤配置（包含解锁条件和颜色方案）
const SkinConfig = {
    [SkinType.DEFAULT]: {
        name: '默认',
        unlockLevel: 0,
        unlockStars: 0,
        colors: BlockColors,
        glowIntensity: 1.0,
        particleStyle: 'normal'
    },
    [SkinType.NEON_GRADIENT]: {
        name: '霓虹渐变',
        unlockLevel: 1,
        unlockStars: 3,
        colors: {
            [BlockType.ENERGY_CORE]: '#00ffff',
            [BlockType.QUANTUM_CHIP]: '#ff00ff',
            [BlockType.PULSE_BATTERY]: '#ff0066',
            [BlockType.SUPER_CRYSTAL]: '#00ff66',
            [BlockType.HOLO_PROJECTOR]: '#ffaa00',
            [BlockType.NEURAL_LINK]: '#ff88cc'
        },
        glowIntensity: 1.5,
        particleStyle: 'gradient'
    },
    [SkinType.HOLOGRAM]: {
        name: '全息投影',
        unlockLevel: 3,
        unlockStars: 3,
        colors: {
            [BlockType.ENERGY_CORE]: '#88ffff',
            [BlockType.QUANTUM_CHIP]: '#ff88ff',
            [BlockType.PULSE_BATTERY]: '#ff8888',
            [BlockType.SUPER_CRYSTAL]: '#88ff88',
            [BlockType.HOLO_PROJECTOR]: '#ffcc88',
            [BlockType.NEURAL_LINK]: '#ffaadd'
        },
        glowIntensity: 1.3,
        particleStyle: 'hologram'
    },
    [SkinType.MATRIX]: {
        name: '矩阵数码',
        unlockLevel: 5,
        unlockStars: 3,
        colors: {
            [BlockType.ENERGY_CORE]: '#00ff00',
            [BlockType.QUANTUM_CHIP]: '#00dd00',
            [BlockType.PULSE_BATTERY]: '#00bb00',
            [BlockType.SUPER_CRYSTAL]: '#00ff44',
            [BlockType.HOLO_PROJECTOR]: '#44ff00',
            [BlockType.NEURAL_LINK]: '#00ff88'
        },
        glowIntensity: 1.2,
        particleStyle: 'digital'
    },
    [SkinType.PLASMA]: {
        name: '等离子',
        unlockLevel: 7,
        unlockStars: 3,
        colors: {
            [BlockType.ENERGY_CORE]: '#ff00ff',
            [BlockType.QUANTUM_CHIP]: '#8800ff',
            [BlockType.PULSE_BATTERY]: '#ff0088',
            [BlockType.SUPER_CRYSTAL]: '#00ffaa',
            [BlockType.HOLO_PROJECTOR]: '#ff8800',
            [BlockType.NEURAL_LINK]: '#ff44aa'
        },
        glowIntensity: 1.8,
        particleStyle: 'plasma'
    },
    [SkinType.QUANTUM]: {
        name: '量子纠缠',
        unlockLevel: 10,
        unlockStars: 3,
        colors: {
            [BlockType.ENERGY_CORE]: '#00ffcc',
            [BlockType.QUANTUM_CHIP]: '#cc00ff',
            [BlockType.PULSE_BATTERY]: '#ff00cc',
            [BlockType.SUPER_CRYSTAL]: '#ccff00',
            [BlockType.HOLO_PROJECTOR]: '#ff6600',
            [BlockType.NEURAL_LINK]: '#ff00aa'
        },
        glowIntensity: 2.0,
        particleStyle: 'quantum'
    }
};

// 奖励配置
const RewardConfig = {
    // 每日登录奖励
    DAILY_LOGIN: {
        DAY_1: { [ItemType.QUANTUM_SHUFFLE]: 1 },
        DAY_2: { [ItemType.SUPER_HAMMER]: 1 },
        DAY_3: { [ItemType.FORCE_SWAP]: 1 },
        DAY_4: { [ItemType.QUANTUM_SHUFFLE]: 2, points: 50 },
        DAY_5: { [ItemType.SUPER_HAMMER]: 2, points: 50 },
        DAY_6: { [ItemType.FORCE_SWAP]: 2, points: 100 },
        DAY_7: { [ItemType.QUANTUM_SHUFFLE]: 3, [ItemType.SUPER_HAMMER]: 3, [ItemType.FORCE_SWAP]: 3, points: 200 }
    },
    
    // 积分兑换价格
    EXCHANGE_PRICES: {
        [ItemType.QUANTUM_SHUFFLE]: 100,
        [ItemType.SUPER_HAMMER]: 150,
        [ItemType.FORCE_SWAP]: 200
    },
    
    // 关卡通关积分奖励
    LEVEL_POINTS: {
        ONE_STAR: 10,
        TWO_STAR: 25,
        THREE_STAR: 50
    }
};

// 导出所有常量
if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
        BlockType,
        BlockColors,
        SpecialType,
        ObstacleType,
        ItemType,
        TargetType,
        GameStatus,
        GameMode,
        TimedChallengeConfig,
        GameConfig,
        SoundEffects,
        SkinType,
        SkinConfig,
        RewardConfig
    };
}
