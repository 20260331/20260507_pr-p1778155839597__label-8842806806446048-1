// -*- coding: utf-8 -*-
/**
 * 赛博消消乐 - 关卡数据
 */

const LevelsData = [
    // 关卡 1 - 分数目标 (入门)
    {
        id: 1,
        name: '初始化',
        gridSize: 6,
        targetType: TargetType.SCORE,
        targetValue: { score: 1000 },
        maxMoves: 20,
        obstacles: [],
        unlockStar: 0,
        description: '消除方块，获得1000分'
    },
    
    // 关卡 2 - 分数目标
    {
        id: 2,
        name: '热身',
        gridSize: 6,
        targetType: TargetType.SCORE,
        targetValue: { score: 2000 },
        maxMoves: 25,
        obstacles: [],
        unlockStar: 0,
        description: '消除方块，获得2000分'
    },
    
    // 关卡 3 - 分数目标
    {
        id: 3,
        name: '进阶',
        gridSize: 7,
        targetType: TargetType.SCORE,
        targetValue: { score: 3000 },
        maxMoves: 25,
        obstacles: [],
        unlockStar: 0,
        description: '消除方块，获得3000分'
    },
    
    // 关卡 4 - 收集目标 (解锁障碍：冰块)
    {
        id: 4,
        name: '收集者',
        gridSize: 7,
        targetType: TargetType.COLLECT,
        targetValue: {
            [BlockType.SUPER_CRYSTAL]: 15,
            [BlockType.NEURAL_LINK]: 15
        },
        maxMoves: 30,
        obstacles: [],
        unlockStar: 0,
        description: '收集15个超导晶体和15个神经接口'
    },
    
    // 关卡 5 - 障碍清除 (冰块)
    {
        id: 5,
        name: '破冰',
        gridSize: 7,
        targetType: TargetType.OBSTACLE,
        targetValue: { [ObstacleType.ICE]: 10 },
        maxMoves: 25,
        obstacles: [
            { type: ObstacleType.ICE, positions: [[1,1], [1,5], [2,3], [3,2], [3,4], [4,1], [4,5], [5,2], [5,4], [3,3]] }
        ],
        unlockStar: 0,
        description: '清除所有冰块'
    },
    
    // 关卡 6 - 收集目标
    {
        id: 6,
        name: '猎人',
        gridSize: 7,
        targetType: TargetType.COLLECT,
        targetValue: {
            [BlockType.ENERGY_CORE]: 20,
            [BlockType.QUANTUM_CHIP]: 20
        },
        maxMoves: 30,
        obstacles: [
            { type: ObstacleType.ICE, positions: [[0,3], [3,0], [3,6], [6,3]] }
        ],
        unlockStar: 3,
        description: '收集20个能量核心和20个量子芯片'
    },
    
    // 关卡 7 - 障碍清除 (解锁：量子屏障)
    {
        id: 7,
        name: '量子突破',
        gridSize: 8,
        targetType: TargetType.OBSTACLE,
        targetValue: {
            [ObstacleType.ICE]: 8,
            [ObstacleType.QUANTUM_BARRIER]: 4
        },
        maxMoves: 30,
        obstacles: [
            { type: ObstacleType.ICE, positions: [[1,1], [1,6], [6,1], [6,6], [2,3], [2,4], [5,3], [5,4]] },
            { type: ObstacleType.QUANTUM_BARRIER, positions: [[3,3], [3,4], [4,3], [4,4]] }
        ],
        unlockStar: 5,
        description: '清除所有障碍物'
    },
    
    // 关卡 8 - 收集目标
    {
        id: 8,
        name: '全能收集',
        gridSize: 8,
        targetType: TargetType.COLLECT,
        targetValue: {
            [BlockType.PULSE_BATTERY]: 15,
            [BlockType.HOLO_PROJECTOR]: 15,
            [BlockType.SUPER_CRYSTAL]: 15
        },
        maxMoves: 35,
        obstacles: [
            { type: ObstacleType.ICE, positions: [[0,0], [0,7], [7,0], [7,7]] },
            { type: ObstacleType.QUANTUM_BARRIER, positions: [[3,3], [4,4]] }
        ],
        unlockStar: 8,
        description: '收集三种指定方块各15个'
    },
    
    // 关卡 9 - 障碍清除 (解锁：藤蔓)
    {
        id: 9,
        name: '藤蔓危机',
        gridSize: 8,
        targetType: TargetType.OBSTACLE,
        targetValue: {
            [ObstacleType.VINE]: 6,
            [ObstacleType.QUANTUM_BARRIER]: 4
        },
        maxMoves: 28,
        obstacles: [
            { type: ObstacleType.VINE, positions: [[0,3], [0,4], [7,3], [7,4], [3,0], [4,0]] },
            { type: ObstacleType.QUANTUM_BARRIER, positions: [[2,2], [2,5], [5,2], [5,5]] }
        ],
        unlockStar: 10,
        description: '在藤蔓扩散前清除所有障碍'
    },
    
    // 关卡 10 - 最终挑战
    {
        id: 10,
        name: '终极挑战',
        gridSize: 8,
        targetType: TargetType.OBSTACLE,
        targetValue: {
            [ObstacleType.ICE]: 8,
            [ObstacleType.QUANTUM_BARRIER]: 6,
            [ObstacleType.VINE]: 4
        },
        maxMoves: 35,
        obstacles: [
            { type: ObstacleType.ICE, positions: [[0,1], [0,6], [1,0], [1,7], [6,0], [6,7], [7,1], [7,6]] },
            { type: ObstacleType.QUANTUM_BARRIER, positions: [[2,2], [2,5], [5,2], [5,5], [3,3], [4,4]] },
            { type: ObstacleType.VINE, positions: [[0,3], [0,4], [7,3], [7,4]] }
        ],
        unlockStar: 15,
        description: '清除所有障碍物，完成终极挑战！'
    }
];

// 获取关卡数据
function getLevelData(levelId) {
    return LevelsData.find(level => level.id === levelId);
}

// 获取所有关卡
function getAllLevels() {
    return LevelsData;
}

// 检查关卡是否解锁
function isLevelUnlocked(levelId, totalStars) {
    const level = getLevelData(levelId);
    if (!level) return false;
    return totalStars >= level.unlockStar;
}

// 导出
if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
        LevelsData,
        getLevelData,
        getAllLevels,
        isLevelUnlocked
    };
}
