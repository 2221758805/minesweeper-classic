/**
 * Minesweeper Game Application
 * Main application logic for rendering and user interaction
 */

class MinesweeperApp {
  constructor() {
    this.game = null;
    this.gameBoard = document.getElementById('gameBoard');
    this.mineCounter = document.getElementById('mineCounter');
    this.timer = document.getElementById('timer');
    this.gameStatus = document.getElementById('gameStatus');
    this.difficultySelect = document.getElementById('difficulty');
    this.newGameBtn = document.getElementById('newGameBtn');
    this.customSettings = document.getElementById('customSettings');
    this.customRows = document.getElementById('customRows');
    this.customCols = document.getElementById('customCols');
    this.customMines = document.getElementById('customMines');

    this.timerInterval = null;

    this.initEventListeners();
    this.startNewGame();
  }

  initEventListeners() {
    // Difficulty change
    this.difficultySelect.addEventListener('change', (e) => {
      if (e.target.value === 'custom') {
        this.customSettings.style.display = 'flex';
      } else {
        this.customSettings.style.display = 'none';
      }
      this.startNewGame();
    });

    // Custom settings change
    this.customRows.addEventListener('change', () => this.validateCustomSettings());
    this.customCols.addEventListener('change', () => this.validateCustomSettings());
    this.customMines.addEventListener('change', () => this.validateCustomSettings());

    // New game button
    this.newGameBtn.addEventListener('click', () => this.startNewGame());

    // Right-click context menu prevention
    document.addEventListener('contextmenu', (e) => {
      if (e.target.classList.contains('cell')) {
        e.preventDefault();
      }
    });
  }

  validateCustomSettings() {
    const rows = parseInt(this.customRows.value);
    const cols = parseInt(this.customCols.value);
    const mines = parseInt(this.customMines.value);
    const maxMines = rows * cols - 10; // Leave at least 10 safe cells

    if (mines > maxMines) {
      this.customMines.value = maxMines;
    }

    if (mines < 1) {
      this.customMines.value = 1;
    }
  }

  startNewGame() {
    // Clear existing timer
    if (this.timerInterval) {
      clearInterval(this.timerInterval);
      this.timerInterval = null;
    }

    // Get game settings
    const settings = this.getGameSettings();

    // Create new game
    this.game = new Minesweeper(settings.rows, settings.cols, settings.mines);
    this.game.initializeBoard();

    // Update UI
    this.updateMineCounter();
    this.updateTimer(0);
    this.updateGameStatus('ready');
    this.renderBoard();
  }

  getGameSettings() {
    const difficulty = this.difficultySelect.value;

    switch (difficulty) {
      case 'beginner':
        return { rows: 9, cols: 9, mines: 10 };
      case 'intermediate':
        return { rows: 16, cols: 16, mines: 40 };
      case 'expert':
        return { rows: 16, cols: 30, mines: 99 };
      case 'custom':
        return {
          rows: parseInt(this.customRows.value),
          cols: parseInt(this.customCols.value),
          mines: parseInt(this.customMines.value)
        };
      default:
        return { rows: 16, cols: 16, mines: 40 };
    }
  }

  renderBoard() {
    const settings = this.getGameSettings();
    this.gameBoard.style.gridTemplateRows = `repeat(${settings.rows}, 30px)`;
    this.gameBoard.style.gridTemplateColumns = `repeat(${settings.cols}, 30px)`;

    this.gameBoard.innerHTML = '';

    for (let r = 0; r < settings.rows; r++) {
      for (let c = 0; c < settings.cols; c++) {
        const cell = document.createElement('div');
        cell.className = 'cell';
        cell.dataset.row = r;
        cell.dataset.col = c;

        // Add event listeners
        cell.addEventListener('click', (e) => this.handleCellClick(r, c, e));
        cell.addEventListener('contextmenu', (e) => {
          e.preventDefault();
          this.handleRightClick(r, c);
        });

        this.gameBoard.appendChild(cell);
      }
    }
  }

  handleCellClick(row, col, event) {
    // Don't handle clicks if game is over
    if (this.game.gameState === 'won' || this.game.gameState === 'lost') {
      return;
    }

    // Left click
    if (event.button === 0) {
      this.game.revealCell(row, col);

      // Start timer on first click
      if (this.game.gameState === 'playing' && !this.timerInterval) {
        this.startTimer();
      }

      this.renderCell(row, col);
      this.updateMineCounter();
      this.updateGameStatus(this.game.gameState);
    }
  }

  handleRightClick(row, col) {
    // Don't handle right clicks if game is over or not started
    if (this.game.gameState === 'won' || this.game.gameState === 'lost' || this.game.gameState === 'ready') {
      return;
    }

    this.game.toggleFlag(row, col);
    this.renderCell(row, col);
    this.updateMineCounter();
  }

  renderCell(row, col) {
    const cell = this.getCellElement(row, col);
    const gameCell = this.game.board[row][col];

    if (gameCell.isRevealed) {
      cell.classList.add('revealed');

      if (gameCell.isMine) {
        cell.classList.add('mine');
      } else if (gameCell.neighborMines > 0) {
        cell.textContent = gameCell.neighborMines;
        cell.dataset.number = gameCell.neighborMines;
      } else {
        cell.classList.add('empty');
      }
    } else {
      cell.classList.remove('revealed');
      cell.classList.remove('mine');
      cell.classList.remove('empty');
      cell.textContent = '';
      cell.removeAttribute('data-number');
    }

    if (gameCell.isFlagged) {
      cell.classList.add('flagged');
    } else {
      cell.classList.remove('flagged');
    }
  }

  getCellElement(row, col) {
    return this.gameBoard.querySelector(`.cell[data-row="${row}"][data-col="${col}"]`);
  }

  updateMineCounter() {
    const remaining = this.game.mines - this.game.flagCount;
    this.mineCounter.textContent = remaining;

    if (remaining < 0) {
      this.mineCounter.style.color = '#ff5252';
    } else {
      this.mineCounter.style.color = '#667eea';
    }
  }

  startTimer() {
    this.timerInterval = setInterval(() => {
      this.updateTimer(this.game.getElapsedTime());
    }, 1000);
  }

  updateTimer(seconds) {
    this.timer.textContent = seconds;
  }

  updateGameStatus(state) {
    switch (state) {
      case 'ready':
        this.gameStatus.textContent = '准备就绪';
        this.gameStatus.style.color = '#555';
        break;
      case 'playing':
        this.gameStatus.textContent = '游戏中...';
        this.gameStatus.style.color = '#2196F3';
        break;
      case 'won':
        this.gameStatus.textContent = '🎉 恭喜获胜!';
        this.gameStatus.style.color = '#4CAF50';
        this.stopTimer();
        break;
      case 'lost':
        this.gameStatus.textContent = '💣 游戏失败!';
        this.gameStatus.style.color = '#FF5722';
        this.stopTimer();
        break;
    }
  }

  stopTimer() {
    if (this.timerInterval) {
      clearInterval(this.timerInterval);
      this.timerInterval = null;
    }
  }
}

// Initialize the game when page loads
document.addEventListener('DOMContentLoaded', () => {
  new MinesweeperApp();
});
