# Chess Game

A complete chess game implementation using HTML, CSS, and JavaScript with object-oriented programming principles.

## Features

### Core Gameplay
- **Complete Chess Rules**: All standard chess rules are implemented including:
  - Piece movement patterns (King, Queen, Rook, Bishop, Knight, Pawn)
  - Castling (both kingside and queenside)
  - En passant capture
  - Pawn promotion
  - Check and checkmate detection
  - Stalemate detection

### User Interface
- **Interactive Chessboard**: 8x8 grid with alternating light and dark squares
- **Piece Selection**: Click to select pieces and view valid moves
- **Move Highlighting**: Valid moves are highlighted in green, attack moves in red
- **Drag & Drop**: Pieces can be moved by dragging and dropping
- **Turn Indicator**: Shows whose turn it is to move
- **Game Status**: Displays current game state (check, checkmate, stalemate)

### Game Management
- **Move History**: Complete record of all moves in standard chess notation
- **Captured Pieces**: Visual display of captured pieces for both sides
- **Reset Function**: Button to restart the game at any time
- **Legal Move Validation**: Prevents illegal moves and ensures kings cannot move into check

### Technical Features
- **Object-Oriented Design**: Each piece type is implemented as a class with inheritance
- **Move Validation**: Comprehensive checking for legal moves
- **Game State Management**: Proper handling of turn switching and game end conditions
- **Responsive Design**: Works on different screen sizes

## How to Play

1. **Starting the Game**: Open `index.html` in your web browser
2. **Making Moves**: 
   - Click on a piece to select it (valid moves will be highlighted)
   - Click on a highlighted square to move the piece
   - Alternatively, drag and drop pieces to move them
3. **Special Moves**:
   - **Castling**: Move the king two squares toward a rook to castle
   - **En Passant**: Available when an opponent's pawn moves two squares past your pawn
   - **Pawn Promotion**: Choose a piece when your pawn reaches the opposite end

## File Structure

```
chess-game/
├── index.html          # Main HTML file
├── styles.css          # CSS styling
├── pieces.js           # Chess piece classes
├── board.js            # Chess board logic
├── game.js             # Main game controller
├── main.js             # Application initialization
└── README.md           # This file
```

## Technical Implementation

### Object-Oriented Architecture
- **Base Piece Class**: Common functionality for all pieces
- **Inherited Classes**: King, Queen, Rook, Bishop, Knight, Pawn with specific movement rules
- **ChessBoard Class**: Manages board state and move validation
- **ChessGame Class**: Controls game flow and user interactions

### Key Components
- **Move Generation**: Each piece calculates its possible moves
- **Legal Move Filtering**: Prevents moves that would put the king in check
- **Check Detection**: Identifies when kings are under attack
- **Game State Evaluation**: Detects checkmate and stalemate conditions

## Browser Compatibility

This game works in all modern web browsers that support:
- ES6 Classes
- CSS Grid
- HTML5 Drag and Drop API

## Future Enhancements

Potential additions could include:
- AI opponent
- Online multiplayer
- Time controls
- Move analysis
- Game saving/loading
- Different board themes
- Sound effects

## Getting Started

Simply download all files to a folder and open `index.html` in your web browser. No server or additional dependencies required!
