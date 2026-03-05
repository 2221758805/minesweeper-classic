# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## 项目概述

这是一个经典的扫雷游戏（Minesweeper）网页应用，采用纯 JavaScript 实现，具有完整的游戏逻辑、多种难度级别和自定义设置功能。

## 项目结构

```
project/
├── index.html          # 主页面，包含游戏界面和设置选项
├── styles.css          # 渐变主题样式，响应式设计
├── minesweeper.js      # 游戏核心逻辑（Minesweeper 类）
├── app.js              # 应用层逻辑（MinesweeperApp 类）
└── CLAUDE.md           # 本文件
```

## 架构设计

项目采用**双类分离架构**：

### 1. `Minesweeper` 类 (`minesweeper.js:6`)
- **职责**：游戏规则和状态管理
- **核心特性**：
  - `firstClick` 保护机制：首次点击区域及周边不会生成雷
  - 洪水填充算法：自动展开相邻空格
  - 游戏状态：`ready` → `playing` → `won`/`lost`
  - 时间统计和胜负判定
- **关键方法**：
  - `placeMines(excludeRow, excludeCol)` - 排除首次点击区域布雷
  - `revealEmptyNeighbors(row, col)` - 递归展开空格
  - `checkWinCondition()` - 检查是否获胜

### 2. `MinesweeperApp` 类 (`app.js:6`)
- **职责**：UI 渲染和用户交互
- **核心特性**：
  - 难度选择（初级/中级/高级/自定义）
  - 计时器和雷数计数器
  - 左键揭开格子，右键插旗
  - 响应式网格布局

## 开发说明

### 运行项目
直接在浏览器中打开 `index.html` 即可。

### 预设难度配置
- **初级**：9×9 网格，10 个雷
- **中级**：16×16 网格，40 个雷
- **高级**：16×30 网格，99 个雷

### 自定义模式限制
- 行数：5-30
- 列数：5-40
- 雷数：1-200，且不超过 `行数 × 列数 - 10`

## 核心算法

### 洪水填充（Flood Fill）
使用迭代栈实现，避免递归深度限制：
```javascript
revealEmptyNeighbors(row, col) {
  const stack = [{ row, col }];
  const visited = new Set();
  // ...
}
```

### 邻居格子获取
8 方向遍历：
```javascript
directions = [
  [-1, -1], [-1, 0], [-1, 1],
  [0, -1],           [0, 1],
  [1, -1],  [1, 0],  [1, 1]
];
```
