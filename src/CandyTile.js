import React from 'react';
import './CandyTile.css';

const CandyTile = ({ candy, row, col, selected, onClick }) => {
  return (
    <div
      className={`candy-tile ${selected ? 'selected' : ''}`}
      onClick={onClick}
      style={{
        gridRow: row + 1,
        gridColumn: col + 1,
      }}
    >
      {candy}
    </div>
  );
};

export default CandyTile;
