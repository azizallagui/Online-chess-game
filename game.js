class ChessGame {
    constructor() {
        this.board = new ChessBoard();
        this.currentPlayer = 'white';
        this.selectedSquare = null;
        this.selectedPiece = null;
        this.gameState = 'playing'; // 'playing', 'check', 'checkmate', 'stalemate'
        this.moveHistory = [];
        this.capturedPieces = {
            white: [],
            black: []
        };
        this.validMoves = [];
        
        this.initializeEventListeners();
        this.renderBoard();
        this.updateGameStatus();
    }

    initializeEventListeners() {
        // Reset button
        document.getElementById('resetBtn').addEventListener('click', () => {
            this.resetGame();
        });

        // Add drag and drop support
        this.setupDragAndDrop();
    }

    setupDragAndDrop() {
        let draggedPiece = null;
        let draggedFrom = null;

        document.addEventListener('dragstart', (e) => {
            if (e.target.classList.contains('piece')) {
                const square = e.target.parentElement;
                const [x, y] = this.getSquareCoordinates(square);
                const piece = this.board.getPieceAt(x, y);
                
                if (piece && piece.color === this.currentPlayer) {
                    draggedPiece = piece;
                    draggedFrom = {x, y};
                    e.target.classList.add('dragging');
                    
                    // Show valid moves
                    this.selectSquare(square);
                } else {
                    e.preventDefault();
                }
            }
        });

        document.addEventListener('dragend', (e) => {
            if (e.target.classList.contains('piece')) {
                e.target.classList.remove('dragging');
                draggedPiece = null;
                draggedFrom = null;
            }
        });

        document.addEventListener('dragover', (e) => {
            e.preventDefault();
        });

        document.addEventListener('drop', (e) => {
            e.preventDefault();
            
            if (draggedPiece && draggedFrom) {
                const square = e.target.closest('.square');
                if (square) {
                    const [x, y] = this.getSquareCoordinates(square);
                    this.makeMove(draggedFrom, {x, y});
                }
            }
        });
    }

    renderBoard() {
        const boardElement = document.getElementById('chessBoard');
        boardElement.innerHTML = '';

        for (let x = 0; x < 8; x++) {
            for (let y = 0; y < 8; y++) {
                const square = document.createElement('div');
                square.className = `square ${(x + y) % 2 === 0 ? 'light' : 'dark'}`;
                square.dataset.x = x;
                square.dataset.y = y;

                const piece = this.board.getPieceAt(x, y);
                if (piece) {
                    const pieceElement = document.createElement('div');
                    pieceElement.className = 'piece';
                    pieceElement.textContent = piece.symbol;
                    pieceElement.draggable = true;
                    square.appendChild(pieceElement);
                }

                square.addEventListener('click', () => this.handleSquareClick(square));
                boardElement.appendChild(square);
            }
        }

        this.updateVisualEffects();
    }

    handleSquareClick(square) {
        const [x, y] = this.getSquareCoordinates(square);
        
        if (this.selectedSquare) {
            const [fromX, fromY] = this.getSquareCoordinates(this.selectedSquare);
            
            if (fromX === x && fromY === y) {
                // Deselect the same square
                this.clearSelection();
            } else {
                // Try to make a move
                this.makeMove({x: fromX, y: fromY}, {x, y});
            }
        } else {
            // Select a square
            this.selectSquare(square);
        }
    }

    selectSquare(square) {
        this.clearSelection();
        
        const [x, y] = this.getSquareCoordinates(square);
        const piece = this.board.getPieceAt(x, y);
        
        if (piece && piece.color === this.currentPlayer && this.gameState === 'playing') {
            this.selectedSquare = square;
            this.selectedPiece = piece;
            this.validMoves = this.board.getLegalMoves(piece);
            
            square.classList.add('selected');
            this.highlightValidMoves();
        }
    }

    clearSelection() {
        if (this.selectedSquare) {
            this.selectedSquare.classList.remove('selected');
        }
        
        this.selectedSquare = null;
        this.selectedPiece = null;
        this.validMoves = [];
        this.clearHighlights();
    }

    highlightValidMoves() {
        this.validMoves.forEach(move => {
            const square = this.getSquareElement(move.x, move.y);
            const targetPiece = this.board.getPieceAt(move.x, move.y);
            
            if (targetPiece) {
                square.classList.add('attack-move');
            } else {
                square.classList.add('valid-move');
            }
        });
    }

    clearHighlights() {
        document.querySelectorAll('.square').forEach(square => {
            square.classList.remove('valid-move', 'attack-move', 'in-check');
        });
    }

    makeMove(fromPos, toPos) {
        if (this.gameState !== 'playing') return false;

        const piece = this.board.getPieceAt(fromPos.x, fromPos.y);
        if (!piece || piece.color !== this.currentPlayer) return false;

        // Check if this is a valid move
        const isValidMove = this.validMoves.some(move => 
            move.x === toPos.x && move.y === toPos.y
        );

        if (!isValidMove) {
            this.clearSelection();
            return false;
        }

        // Handle pawn promotion
        let promotionPiece = null;
        const move = this.validMoves.find(m => m.x === toPos.x && m.y === toPos.y);
        if (move && move.isPromotion) {
            promotionPiece = this.getPromotionChoice();
        }

        // Execute the move
        const result = this.board.executeMove(fromPos, toPos, promotionPiece);
        
        if (result.success) {
            // Add captured piece to the captured list
            if (result.capturedPiece) {
                const oppositeColor = this.currentPlayer === 'white' ? 'black' : 'white';
                this.capturedPieces[oppositeColor].push(result.capturedPiece);
            }

            // Record the move
            this.recordMove(piece, fromPos, toPos, result);

            // Switch players
            this.currentPlayer = this.currentPlayer === 'white' ? 'black' : 'white';

            // Update the board display
            this.renderBoard();
            this.updateGameStatus();
            this.updateCapturedPieces();
            this.updateMoveHistory();

            this.clearSelection();
            return true;
        }

        return false;
    }

    getPromotionChoice() {
        // Simple promotion dialog - in a real game, you'd want a better UI
        const choice = prompt("Choose promotion piece: queen, rook, bishop, or knight", "queen");
        const validChoices = ['queen', 'rook', 'bishop', 'knight'];
        return validChoices.includes(choice) ? choice : 'queen';
    }

    recordMove(piece, fromPos, toPos, result) {
        const moveNotation = this.generateMoveNotation(piece, fromPos, toPos, result);
        this.moveHistory.push({
            piece: piece.type,
            from: ChessBoard.coordsToNotation(fromPos.x, fromPos.y),
            to: ChessBoard.coordsToNotation(toPos.x, toPos.y),
            notation: moveNotation,
            captured: result.capturedPiece ? result.capturedPiece.type : null,
            moveNumber: Math.ceil(this.moveHistory.length / 2) + 1
        });
    }

    generateMoveNotation(piece, fromPos, toPos, result) {
        let notation = '';
        
        if (result.move.isCastling) {
            notation = toPos.y > fromPos.y ? 'O-O' : 'O-O-O';
        } else {
            if (piece.type !== 'pawn') {
                notation += piece.type.charAt(0).toUpperCase();
            }
            
            if (result.capturedPiece) {
                if (piece.type === 'pawn') {
                    notation += ChessBoard.coordsToNotation(fromPos.x, fromPos.y).charAt(0);
                }
                notation += 'x';
            }
            
            notation += ChessBoard.coordsToNotation(toPos.x, toPos.y);
            
            if (result.move.isPromotion) {
                notation += '=Q'; // Assume queen promotion for notation
            }
        }

        // Add check/checkmate indicators
        const oppositeColor = this.currentPlayer === 'white' ? 'black' : 'white';
        if (this.board.isCheckmate(oppositeColor)) {
            notation += '#';
        } else if (this.board.isKingInCheck(oppositeColor)) {
            notation += '+';
        }

        return notation;
    }

    updateGameStatus() {
        const oppositeColor = this.currentPlayer === 'white' ? 'black' : 'white';
        const statusElement = document.getElementById('gameStatus');
        const turnElement = document.getElementById('currentTurn');

        // Clear previous status classes
        statusElement.className = 'status-message';

        if (this.board.isCheckmate(this.currentPlayer)) {
            this.gameState = 'checkmate';
            statusElement.textContent = `Checkmate! ${oppositeColor.charAt(0).toUpperCase() + oppositeColor.slice(1)} wins!`;
            statusElement.classList.add('checkmate');
            turnElement.textContent = 'Game Over';
        } else if (this.board.isStalemate(this.currentPlayer)) {
            this.gameState = 'stalemate';
            statusElement.textContent = 'Stalemate! The game is a draw.';
            turnElement.textContent = 'Game Over';
        } else if (this.board.isKingInCheck(this.currentPlayer)) {
            this.gameState = 'check';
            statusElement.textContent = `${this.currentPlayer.charAt(0).toUpperCase() + this.currentPlayer.slice(1)} is in check!`;
            statusElement.classList.add('check');
            turnElement.textContent = `${this.currentPlayer.charAt(0).toUpperCase() + this.currentPlayer.slice(1)}'s Turn`;
            
            // Highlight the king in check
            const king = this.board.findKing(this.currentPlayer);
            if (king) {
                const kingSquare = this.getSquareElement(king.position.x, king.position.y);
                kingSquare.classList.add('in-check');
            }
        } else {
            this.gameState = 'playing';
            statusElement.textContent = 'Game in progress';
            turnElement.textContent = `${this.currentPlayer.charAt(0).toUpperCase() + this.currentPlayer.slice(1)}'s Turn`;
        }
    }

    updateCapturedPieces() {
        const capturedByWhiteElement = document.getElementById('capturedByWhite');
        const capturedByBlackElement = document.getElementById('capturedByBlack');

        capturedByWhiteElement.innerHTML = '';
        capturedByBlackElement.innerHTML = '';

        this.capturedPieces.white.forEach(piece => {
            const pieceElement = document.createElement('div');
            pieceElement.className = 'captured-piece';
            pieceElement.textContent = piece.symbol;
            capturedByWhiteElement.appendChild(pieceElement);
        });

        this.capturedPieces.black.forEach(piece => {
            const pieceElement = document.createElement('div');
            pieceElement.className = 'captured-piece';
            pieceElement.textContent = piece.symbol;
            capturedByBlackElement.appendChild(pieceElement);
        });
    }

    updateMoveHistory() {
        const historyElement = document.getElementById('historyList');
        historyElement.innerHTML = '';

        for (let i = 0; i < this.moveHistory.length; i += 2) {
            const moveNumber = Math.floor(i / 2) + 1;
            const whiteMove = this.moveHistory[i];
            const blackMove = this.moveHistory[i + 1];

            const historyItem = document.createElement('div');
            historyItem.className = 'history-item';
            
            let moveText = `${moveNumber}. ${whiteMove.notation}`;
            if (blackMove) {
                moveText += ` ${blackMove.notation}`;
            }
            
            historyItem.textContent = moveText;
            historyElement.appendChild(historyItem);
        }

        // Scroll to bottom
        historyElement.scrollTop = historyElement.scrollHeight;
    }

    updateVisualEffects() {
        // This method can be called to update any visual effects after rendering
        this.clearHighlights();
        if (this.selectedSquare) {
            this.selectedSquare.classList.add('selected');
            this.highlightValidMoves();
        }
    }

    resetGame() {
        this.board = new ChessBoard();
        this.currentPlayer = 'white';
        this.selectedSquare = null;
        this.selectedPiece = null;
        this.gameState = 'playing';
        this.moveHistory = [];
        this.capturedPieces = {
            white: [],
            black: []
        };
        this.validMoves = [];

        this.renderBoard();
        this.updateGameStatus();
        this.updateCapturedPieces();
        this.updateMoveHistory();
    }

    // Helper methods
    getSquareCoordinates(square) {
        return [parseInt(square.dataset.x), parseInt(square.dataset.y)];
    }

    getSquareElement(x, y) {
        return document.querySelector(`[data-x="${x}"][data-y="${y}"]`);
    }
}
