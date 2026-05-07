// -*- coding: utf-8 -*-
/**
 * 赛博消消乐 - 轻量级测试框架
 * 无需外部依赖，可在浏览器或 Node.js 环境运行
 */

class TestRunner {
    constructor() {
        this.tests = [];
        this.passed = 0;
        this.failed = 0;
        this.results = [];
    }
    
    // 注册测试
    describe(suiteName, fn) {
        this.currentSuite = suiteName;
        fn();
        this.currentSuite = null;
    }
    
    // 添加测试用例
    it(testName, fn) {
        this.tests.push({
            suite: this.currentSuite,
            name: testName,
            fn
        });
    }
    
    // 运行所有测试
    async run() {
        console.log('\n🧪 开始运行测试...\n');
        console.log('='.repeat(60));
        
        for (const test of this.tests) {
            const fullName = test.suite ? `${test.suite} > ${test.name}` : test.name;
            
            try {
                await test.fn();
                this.passed++;
                this.results.push({ name: fullName, passed: true });
                console.log(`✅ ${fullName}`);
            } catch (error) {
                this.failed++;
                this.results.push({ name: fullName, passed: false, error: error.message });
                console.log(`❌ ${fullName}`);
                console.log(`   错误: ${error.message}`);
            }
        }
        
        console.log('='.repeat(60));
        console.log(`\n📊 测试结果: ${this.passed} 通过, ${this.failed} 失败, 共 ${this.tests.length} 个测试\n`);
        
        return {
            total: this.tests.length,
            passed: this.passed,
            failed: this.failed,
            results: this.results
        };
    }
}

// 断言工具
const assert = {
    equal(actual, expected, message = '') {
        if (actual !== expected) {
            throw new Error(message || `期望 ${expected}，实际得到 ${actual}`);
        }
    },
    
    deepEqual(actual, expected, message = '') {
        const actualStr = JSON.stringify(actual);
        const expectedStr = JSON.stringify(expected);
        if (actualStr !== expectedStr) {
            throw new Error(message || `深度比较失败\n期望: ${expectedStr}\n实际: ${actualStr}`);
        }
    },
    
    ok(value, message = '') {
        if (!value) {
            throw new Error(message || `期望真值，得到 ${value}`);
        }
    },
    
    notOk(value, message = '') {
        if (value) {
            throw new Error(message || `期望假值，得到 ${value}`);
        }
    },
    
    throws(fn, message = '') {
        let threw = false;
        try {
            fn();
        } catch (e) {
            threw = true;
        }
        if (!threw) {
            throw new Error(message || '期望抛出异常，但没有抛出');
        }
    },
    
    arrayContains(array, item, message = '') {
        if (!array.includes(item)) {
            throw new Error(message || `数组不包含 ${item}`);
        }
    },
    
    greaterThan(actual, expected, message = '') {
        if (!(actual > expected)) {
            throw new Error(message || `期望 ${actual} > ${expected}`);
        }
    },
    
    lessThan(actual, expected, message = '') {
        if (!(actual < expected)) {
            throw new Error(message || `期望 ${actual} < ${expected}`);
        }
    }
};

// 导出
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { TestRunner, assert };
}
