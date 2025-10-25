import React, { useState, useEffect, useCallback } from 'react';
import CandyTile from './CandyTile';
import './CandyBoard.css';

const BOARD_SIZE = 8;
const CANDY_TYPES = ['🍬', '🍭', '🍓', '🍇', '🍉', '🍊', '🍒', '🍑'];

const CandyBoard = ({ onScoreUpdate, onMoveUsed }) => {
  const [board, setBoard] = useState([]);
  const [selected, setSelected] = useState(null);
  const [animating, setAnimating] = useState(false);

  // Initialize board with random candies, no initial matches
  const initializeBoard = useCallback(() => {
    let newBoard;
    do {
      newBoard = Array(BOARD_SIZE).fill().map(() =>
        Array(BOARD_SIZE).fill().map(() => CANDY_TYPES[Math.floor(Math.random() * CANDY_TYPES.length)])
      );
    } while (hasMatches(newBoard));
    setBoard(newBoard);
  }, []);

  useEffect(() => {
    initializeBoard();
  }, [initializeBoard]);

  // Check for matches (horizontal and vertical)
  const hasMatches = (brd) => {
    for (let row = 0; row < BOARD_SIZE; row++) {
      for (let col = 0; col < BOARD_SIZE - 2; col++) {
        if (brd[row][col] && brd[row][col] === brd[row][col + 1] && brd[row][col] === brd[row][col + 2]) {
          return true;
        }
      }
    }
    for (let col = 0; col < BOARD_SIZE; col++) {
      for (let row = 0; row < BOARD_SIZE - 2; row++) {
        if (brd[row][col] && brd[row][col] === brd[row + 1][col] && brd[row][col] === brd[row + 2][col]) {
          return true;
        }
      }
    }
    return false;
  };

  // Find all matches
  const findMatches = (brd) => {
    const matches = new Set();
    // Horizontal
    for (let row = 0; row < BOARD_SIZE; row++) {
      for (let col = 0; col < BOARD_SIZE - 2; col++) {
        if (brd[row][col] && brd[row][col] === brd[row][col + 1] && brd[row][col] === brd[row][col + 2]) {
          matches.add(`${row}-${col}`);
          matches.add(`${row}-${col + 1}`);
          matches.add(`${row}-${col + 2}`);
        }
      }
    }
    // Vertical
    for (let col = 0; col < BOARD_SIZE; col++) {
      for (let row = 0; row < BOARD_SIZE - 2; row++) {
        if (brd[row][col] && brd[row][col] === brd[row + 1][col] && brd[row][col] === brd[row + 2][col]) {
          matches.add(`${row}-${col}`);
          matches.add(`${row + 1}-${col}`);
          matches.add(`${row + 2}-${col}`);
        }
      }
    }
    return matches;
  };

  // Remove matches and shift down
  const removeMatches = (brd, matches) => {
    const newBoard = brd.map(row => [...row]);
    matches.forEach(match => {
      const [row, col] = match.split('-').map(Number);
      newBoard[row][col] = null;
    });
    // Shift down
    for (let col = 0; col < BOARD_SIZE; col++) {
      const column = [];
      for (let row = BOARD_SIZE - 1; row >= 0; row--) {
        if (newBoard[row][col] !== null) {
          column.push(newBoard[row][col]);
        }
      }
      while (column.length < BOARD_SIZE) {
        column.push(CANDY_TYPES[Math.floor(Math.random() * CANDY_TYPES.length)]);
      }
      for (let row = 0; row < BOARD_SIZE; row++) {
        newBoard[row][col] = column[BOARD_SIZE - 1 - row];
      }
    }
    return newBoard;
  };

  // Process matches recursively
  const processMatches = useCallback(async (brd) => {
    setAnimating(true);
    let currentBoard = [...brd.map(row => [...row])];
    let totalRemoved = 0;
    while (true) {
      const matches = findMatches(currentBoard);
      if (matches.size === 0) break;
      totalRemoved += matches.size;
      currentBoard = removeMatches(currentBoard, matches);
      setBoard([...currentBoard]);
      await new Promise(resolve => setTimeout(resolve, 500)); // Animation delay
    }
    if (totalRemoved > 0) {
      onScoreUpdate(totalRemoved * 10);
    }
    setAnimating(false);
  }, [onScoreUpdate]);

  // Handle tile click
  const handleTileClick = (row, col) => {
    if (animating) return;
    if (selected === null) {
      setSelected({ row, col });
    } else {
      const { row: sRow, col: sCol } = selected;
      if ((Math.abs(sRow - row) === 1 && sCol === col) || (Math.abs(sCol - col) === 1 && sRow === row)) {
        // Swap
        const newBoard = board.map(r => [...r]);
        [newBoard[sRow][sCol], newBoard[row][col]] = [newBoard[row][col], newBoard[sRow][sCol]];
        setBoard(newBoard);
        setSelected(null);
        onMoveUsed(); // Decrement moves
        // Check for matches after swap
        setTimeout(() => {
          if (hasMatches(newBoard)) {
            processMatches(newBoard);
          } else {
            // Swap back
            const revertBoard = board.map(r => [...r]);
            setBoard(revertBoard);
          }
        }, 100);
      } else {
        setSelected({ row, col });
      }
    }
  };

  return (
    <div className="candy-board">
      {board.map((row, rowIndex) =>
        row.map((candy, colIndex) => (
          <CandyTile
            key={`${rowIndex}-${colIndex}`}
            candy={candy}
            row={rowIndex}
            col={colIndex}
            selected={selected && selected.row === rowIndex && selected.col === colIndex}
            onClick={() => handleTileClick(rowIndex, colIndex)}
          />
        ))
      )}
    </div>
  );
};

export default CandyBoard;
