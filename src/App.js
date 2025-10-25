import React, { useState, useEffect } from 'react';
import CandyBoard from './CandyBoard';
import './App.css';

function App() {
  const [score, setScore] = useState(0);
  const [moves, setMoves] = useState(15);
  const [highScore, setHighScore] = useState(() => parseInt(localStorage.getItem('highScore')) || 0);
  const [gameOver, setGameOver] = useState(false);

  useEffect(() => {
    if (score > highScore) {
      setHighScore(score);
      localStorage.setItem('highScore', score.toString());
    }
  }, [score, highScore]);

  const handleScoreUpdate = (points) => {
    setScore(prevScore => prevScore + points);
  };

  const handleMoveUsed = () => {
    setMoves(prevMoves => {
      const newMoves = prevMoves - 1;
      if (newMoves <= 0) {
        setGameOver(true);
      }
      return newMoves;
    });
  };

  const handleNextMatch = () => {
    setScore(0);
    setMoves(15);
    setGameOver(false);
  };

  return (
    <div className="App">
      <header className="App-header">
        <h1>Candy Crush Game</h1>
        <div className="score">Score: {score}</div>
        <div className="moves">Moves: {moves}</div>
        <div className="high-score">High Score: {highScore}</div>
        {gameOver ? (
          <div className="game-over">
            <h2>Game Over!</h2>
            <p>Final Score: {score}</p>
            <button className="next-match-btn" onClick={handleNextMatch}>Next Match</button>
          </div>
        ) : (
          <CandyBoard onScoreUpdate={handleScoreUpdate} onMoveUsed={handleMoveUsed} />
        )}
      </header>
    </div>
  );
}

export default App;
