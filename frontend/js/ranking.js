// -*- coding: utf-8 -*-
/**
 * 赛博消消乐 - 排名系统
 * 用于限时挑战模式的分数存储和排名显示
 */

const RANKING_STORAGE_KEY = 'cyberMatch3ChallengeRanking';
const MAX_RANKING_COUNT = 10;

class RankingManager {
    constructor() {
        this.records = this.loadRecords();
    }

    /**
     * 从 localStorage 加载排名记录
     * @returns {Array} 排名记录数组
     */
    loadRecords() {
        try {
            const saved = localStorage.getItem(RANKING_STORAGE_KEY);
            if (saved) {
                const records = JSON.parse(saved);
                return Array.isArray(records) ? records : [];
            }
        } catch (e) {
            console.warn('Failed to load ranking records:', e);
        }
        return [];
    }

    /**
     * 保存排名记录到 localStorage
     */
    saveRecords() {
        try {
            localStorage.setItem(RANKING_STORAGE_KEY, JSON.stringify(this.records));
        } catch (e) {
            console.warn('Failed to save ranking records:', e);
        }
    }

    /**
     * 添加新的分数记录
     * @param {number} score - 分数
     * @param {number} duration - 游戏时长（秒）
     * @returns {Object} 包含排名信息的对象
     */
    addRecord(score, duration = 0) {
        const record = {
            id: Date.now(),
            score: score,
            duration: duration,
            date: new Date().toISOString()
        };

        this.records.push(record);
        this.records.sort((a, b) => b.score - a.score);
        this.records = this.records.slice(0, MAX_RANKING_COUNT);

        this.saveRecords();

        const rank = this.getRank(score);

        eventBus.emit(GameEvents.CHALLENGE_SCORE_SAVE, {
            score: score,
            rank: rank,
            isNewRecord: rank === 1,
            totalRecords: this.records.length
        });

        return {
            record: record,
            rank: rank,
            isNewRecord: rank === 1
        };
    }

    /**
     * 获取指定分数在排行榜中的排名
     * @param {number} score - 分数
     * @returns {number} 排名（从1开始）
     */
    getRank(score) {
        const index = this.records.findIndex(r => r.score === score);
        return index >= 0 ? index + 1 : this.records.length + 1;
    }

    /**
     * 获取所有排名记录
     * @returns {Array} 排名记录数组
     */
    getAllRecords() {
        return [...this.records];
    }

    /**
     * 获取前 N 条记录
     * @param {number} count - 记录数量
     * @returns {Array} 排名记录数组
     */
    getTopRecords(count = MAX_RANKING_COUNT) {
        return this.records.slice(0, count);
    }

    /**
     * 获取最高分
     * @returns {number} 最高分
     */
    getHighScore() {
        return this.records.length > 0 ? this.records[0].score : 0;
    }

    /**
     * 检查分数是否可以进入排行榜
     * @param {number} score - 分数
     * @returns {boolean} 是否可以进入排行榜
     */
    canEnterRanking(score) {
        if (this.records.length < MAX_RANKING_COUNT) {
            return true;
        }
        return score > this.records[this.records.length - 1].score;
    }

    /**
     * 清除所有排名记录
     */
    clearAllRecords() {
        this.records = [];
        this.saveRecords();
    }

    /**
     * 格式化日期显示
     * @param {string} isoDate - ISO 日期字符串
     * @returns {string} 格式化后的日期字符串
     */
    static formatDate(isoDate) {
        const date = new Date(isoDate);
        return date.toLocaleDateString('zh-CN', {
            month: '2-digit',
            day: '2-digit',
            hour: '2-digit',
            minute: '2-digit'
        });
    }

    /**
     * 格式化数字显示
     * @param {number} num - 数字
     * @returns {string} 格式化后的字符串
     */
    static formatNumber(num) {
        return num.toLocaleString();
    }

    /**
     * 获取排名对应的奖牌图标
     * @param {number} rank - 排名
     * @returns {string} 奖牌图标
     */
    static getRankMedal(rank) {
        const medals = {
            1: '🥇',
            2: '🥈',
            3: '🥉'
        };
        return medals[rank] || `#${rank}`;
    }
}

const rankingManager = new RankingManager();

if (typeof module !== 'undefined' && module.exports) {
    module.exports = { RankingManager, rankingManager };
}
