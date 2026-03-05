/**
 * Minesweeper Game Core Logic
 * Handles board generation, game state, and game rules
 */

class Minesweeper {
  constructor(rows, cols, mines) {
    this.rows = rows;
    this.cols = cols;
    this.mines = mines;
    this.board = [];
    this.gameState = 'ready'; // ready, playing, won, lost
    this.revealedCount = 0;
    this.flagCount = 0;
    this.firstClick = true;
    this.startTime = null;
    this.endTime = null;
  }

  // Initialize the game board
  initializeBoard() {
    this.board = [];
    for (let r = 0; r < this.rows; r++) {
      this.board[r] = [];
      for (let c = 0; c < this.cols; c++) {
        this.board[r][c] = {
          row: r,
          col: c,
          isMine: false,
          isRevealed: false,
          isFlagged: false,
          neighborMines: 0
        };
      }
    }
  }

  // Place mines on the board (avoiding first click position)
  placeMines(excludeRow, excludeCol) {
    let minesPlaced = 0;
    const excludeCells = this.getAdjacentCells(excludeRow, excludeCol);
    excludeCells.push({ row: excludeRow, col: excludeCol });

    while (minesPlaced < this.mines) {
      const r = Math.floor(Math.random() * this.rows);
      const c = Math.floor(Math.random() * this.cols);

      // Skip if already a mine or in exclusion zone
      if (this.board[r][c].isMine) continue;

      let inExcludeZone = false;
      for (const cell of excludeCells) {
        if (cell.row === r && cell.col === c) {
          inExcludeZone = true;
          break;
        }
      }
      if (inExcludeZone) continue;

      this.board[r][c].isMine = true;
      minesPlaced++;
    }

    // Calculate neighbor mine counts
    this.calculateNeighborMines();
  }

  // Calculate the number of mines adjacent to each cell
  calculateNeighborMines() {
    for (let r = 0; r < this.rows; r++) {
      for (let c = 0; c < this.cols; c++) {
        if (this.board[r][c].isMine) continue;

        const neighbors = this.getAdjacentCells(r, c);
        let count = 0;
        for (const cell of neighbors) {
          if (this.board[cell.row][cell.col].isMine) {
            count++;
          }
        }
        this.board[r][c].neighborMines = count;
      }
    }
  }

  // Get all adjacent cells (8 directions)
  getAdjacentCells(row, col) {
    const neighbors = [];
    const directions = [
      [-1, -1], [-1, 0], [-1, 1],
      [0, -1],           [0, 1],
      [1, -1],  [1, 0],  [1, 1]
    ];

    for (const [dr, dc] of directions) {
      const newRow = row + dr;
      const newCol = col + dc;

      if (newRow >= 0 && newRow < this.rows && newCol >= 0 && newCol < this.cols) {
        neighbors.push({ row: newRow, col: newCol });
      }
    }

    return neighbors;
  }

  // Reveal a cell
  revealCell(row, col) {
    // Game state checks
    if (this.gameState === 'won' || this.gameState === 'lost') return;
    if (this.board[row][col].isRevealed || this.board[row][col].isFlagged) return;

    // First click initialization
    if (this.firstClick) {
      this.firstClick = false;
      this.initializeBoard();
      this.placeMines(row, col);
      this.startTime = Date.now();
      this.gameState = 'playing';
    }

    // Check if hit a mine
    if (this.board[row][col].isMine) {
      this.board[row][col].isRevealed = true;
      this.revealAllMines();
      this.gameState = 'lost';
      this.endTime = Date.now();
      return;
    }

    // Reveal the cell
    this.board[row][col].isRevealed = true;
    this.revealedCount++;

    // Auto-reveal empty cells and their neighbors
    if (this.board[row][col].neighborMines === 0) {
      this.revealEmptyNeighbors(row, col);
    }

    // Check win condition
    this.checkWinCondition();
  }

  // Reveal all connected empty cells (flood fill algorithm)
  revealEmptyNeighbors(row, col) {
    const stack = [{ row, col }];
    const visited = new Set();

    while (stack.length > 0) {
      const cell = stack.pop();
      const key = `${cell.row},${cell.col}`;

      if (visited.has(key)) continue;
      visited.add(key);

      const neighbors = this.getAdjacentCells(cell.row, cell.col);
      for (const neighbor of neighbors) {
        const nKey = `${neighbor.row},${neighbor.col}`;
        if (visited.has(nKey)) continue;

        const nCell = this.board[neighbor.row][neighbor.col];
        if (nCell.isRevealed || nCell.isFlagged || nCell.isMine) continue;

        nCell.isRevealed = true;
        this.revealedCount++;

        if (nCell.neighborMines === 0) {
          stack.push(neighbor);
        }
      }
    }
  }

  // Toggle flag on a cell
  toggleFlag(row, col) {
    if (this.gameState !== 'playing' && this.gameState !== 'ready') return;
    if (this.board[row][col].isRevealed) return;

    const cell = this.board[row][col];

    if (cell.isFlagged) {
      cell.isFlagged = false;
      this.flagCount--;
    } else {
      // Don't allow flagging if we've reached the mine limit
      if (this.flagCount >= this.mines) return;
      cell.isFlagged = true;
      this.flagCount++;
    }
  }

  // Reveal all mines when game is lost
  revealAllMines() {
    for (let r = 0; r < this.rows; r++) {
      for (let c = 0; c < this.cols; c++) {
        if (this.board[r][c].isMine) {
          this.board[r][c].isRevealed = true;
        }
      }
    }
  }

  // Check if player has won
  checkWinCondition() {
    const totalCells = this.rows * this.cols;
    const safeCells = totalCells - this.mines;

    if (this.revealedCount === safeCells) {
      this.gameState = 'won';
      this.endTime = Date.now();

      // Flag all remaining mines
      for (let r = 0; r < this.rows; r++) {
        for (let c = 0; c < this.cols; c++) {
          if (this.board[r][c].isMine && !this.board[r][c].isFlagged) {
            this.board[r][c].isFlagged = true;
            this.flagCount++;
          }
        }
      }
    }
  }

  // Get elapsed time in seconds
  getElapsedTime() {
    if (!this.startTime) return 0;
    const endTime = this.endTime || Date.now();
    return Math.floor((endTime - this.startTime) / 1000);
  }

  // Reset the game
  reset() {
    this.initializeBoard();
    this.gameState = 'ready';
    this.revealedCount = 0;
    this.flagCount = 0;
    this.firstClick = true;
    this.startTime = null;
    this.endTime = null;
  }
}
