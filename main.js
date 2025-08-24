// Main application entry point
document.addEventListener('DOMContentLoaded', function() {
    // Initialize the chess game
    const game = new ChessGame();
    
    // Make the game accessible globally for debugging
    window.chessGame = game;
    
    console.log('Chess game initialized successfully!');
    console.log('Click on a piece to select it, then click on a valid square to move.');
    console.log('You can also drag and drop pieces to move them.');
});
