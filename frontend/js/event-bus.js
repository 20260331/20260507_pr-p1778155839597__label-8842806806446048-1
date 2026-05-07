// -*- coding: utf-8 -*-
/**
 * 赛博消消乐 - 事件总线
 * 用于模块间解耦通信
 */

class EventBus {
    constructor() {
        this.events = new Map();
    }
    
    /**
     * 订阅事件
     * @param {string} event - 事件名称
     * @param {Function} callback - 回调函数
     * @returns {Function} - 取消订阅的函数
     */
    on(event, callback) {
        if (!this.events.has(event)) {
            this.events.set(event, new Set());
        }
        this.events.get(event).add(callback);
        
        // 返回取消订阅函数
        return () => this.off(event, callback);
    }
    
    /**
     * 订阅一次性事件
     * @param {string} event - 事件名称
     * @param {Function} callback - 回调函数
     */
    once(event, callback) {
        const wrapper = (...args) => {
            callback(...args);
            this.off(event, wrapper);
        };
        this.on(event, wrapper);
    }
    
    /**
     * 取消订阅
     * @param {string} event - 事件名称
     * @param {Function} callback - 回调函数
     */
    off(event, callback) {
        if (this.events.has(event)) {
            this.events.get(event).delete(callback);
        }
    }
    
    /**
     * 发布事件
     * @param {string} event - 事件名称
     * @param {*} data - 事件数据
     */
    emit(event, data) {
        if (this.events.has(event)) {
            this.events.get(event).forEach(callback => {
                try {
                    callback(data);
                } catch (error) {
                    console.error(`EventBus: Error in callback for event "${event}":`, error);
                }
            });
        }
    }
    
    /**
     * 清除所有事件
     */
    clear() {
        this.events.clear();
    }
    
    /**
     * 获取事件监听器数量
     * @param {string} event - 事件名称
     * @returns {number}
     */
    listenerCount(event) {
        return this.events.has(event) ? this.events.get(event).size : 0;
    }
}

// 预定义事件名称常量
const GameEvents = {
    // 游戏状态事件
    GAME_START: 'game:start',
    GAME_PAUSE: 'game:pause',
    GAME_RESUME: 'game:resume',
    GAME_OVER: 'game:over',
    LEVEL_COMPLETE: 'level:complete',
    LEVEL_FAILED: 'level:failed',
    
    // 分数和进度事件
    SCORE_UPDATE: 'score:update',
    COMBO_UPDATE: 'combo:update',
    MOVES_UPDATE: 'moves:update',
    TARGET_UPDATE: 'target:update',
    PROGRESS_SAVE: 'progress:save',
    
    // 道具事件
    ITEM_USE: 'item:use',
    ITEM_UPDATE: 'item:update',
    ITEM_ACQUIRE: 'item:acquire',
    
    // 方块事件
    BLOCK_SELECT: 'block:select',
    BLOCK_SWAP: 'block:swap',
    BLOCK_MATCH: 'block:match',
    BLOCK_REMOVE: 'block:remove',
    BLOCK_DROP: 'block:drop',
    
    // 特效事件
    SPECIAL_TRIGGER: 'special:trigger',
    PARTICLE_CREATE: 'particle:create',
    
    // 音频事件
    AUDIO_PLAY: 'audio:play',
    BGM_TOGGLE: 'bgm:toggle',
    SFX_TOGGLE: 'sfx:toggle',
    
    // UI事件
    UI_SHOW_TOAST: 'ui:toast',
    UI_SHOW_MODAL: 'ui:modal',
    UI_UPDATE: 'ui:update',
    
    // 皮肤事件
    SKIN_UNLOCK: 'skin:unlock',
    SKIN_CHANGE: 'skin:change',
    
    // 奖励事件
    DAILY_REWARD_CLAIM: 'reward:daily',
    POINTS_EXCHANGE: 'reward:exchange',

    // 计时器事件
    TIMER_START: 'timer:start',
    TIMER_TICK: 'timer:tick',
    TIMER_PAUSE: 'timer:pause',
    TIMER_RESUME: 'timer:resume',
    TIMER_STOP: 'timer:stop',
    TIMER_END: 'timer:end',

    // 限时挑战模式事件
    CHALLENGE_START: 'challenge:start',
    CHALLENGE_PAUSE: 'challenge:pause',
    CHALLENGE_RESUME: 'challenge:resume',
    CHALLENGE_END: 'challenge:end',
    CHALLENGE_SCORE_SAVE: 'challenge:score:save'
};

// 创建全局事件总线实例
const eventBus = new EventBus();

// 导出
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { EventBus, GameEvents, eventBus };
}
