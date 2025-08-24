class ChessBoard {
    constructor() {
        this.board = this.createEmptyBoard();
        this.enPassantTarget = null;
        this.halfMoveClock = 0;
        this.fullMoveNumber = 1;
        this.setupInitialPosition();
    }

    createEmptyBoard() {
        return Array(8).fill(null).map(() => Array(8).fill(null));
    }

    setupInitialPosition() {
        // Clear board
        this.board = this.createEmptyBoard();

        // Place pawns
        for (let y = 0; y < 8; y++) {
            this.board[1][y] = new Pawn('black', {x: 1, y: y});
            this.board[6][y] = new Pawn('white', {x: 6, y: y});
        }

        // Place other pieces
        const pieceOrder = [Rook, Knight, Bishop, Queen, King, Bishop, Knight, Rook];
        
        for (let y = 0; y < 8; y++) {
            this.board[0][y] = new pieceOrder[y]('black', {x: 0, y: y});
            this.board[7][y] = new pieceOrder[y]('white', {x: 7, y: y});
        }
    }

    getPieceAt(x, y) {
        if (x < 0 || x >= 8 || y < 0 || y >= 8) return null;
        return this.board[x][y];
    }

    setPieceAt(x, y, piece) {
        if (x < 0 || x >= 8 || y < 0 || y >= 8) return;
        this.board[x][y] = piece;
        if (piece) {
            piece.position = {x, y};
        }
    }

    removePieceAt(x, y) {
        if (x < 0 || x >= 8 || y < 0 || y >= 8) return null;
        const piece = this.board[x][y];
        this.board[x][y] = null;
        return piece;
    }

    movePiece(fromX, fromY, toX, toY) {
        const piece = this.getPieceAt(fromX, fromY);
        if (!piece) return null;

        const capturedPiece = this.getPieceAt(toX, toY);
        
        this.removePieceAt(fromX, fromY);
        this.setPieceAt(toX, toY, piece);
        piece.moveTo({x: toX, y: toY});

        return capturedPiece;
    }

    // Get all pieces of a specific color
    getPiecesOfColor(color) {
        const pieces = [];
        for (let x = 0; x < 8; x++) {
            for (let y = 0; y < 8; y++) {
                const piece = this.board[x][y];
                if (piece && piece.color === color) {
                    pieces.push(piece);
                }
            }
        }
        return pieces;
    }

    // Find the king of a specific color
    findKing(color) {
        for (let x = 0; x < 8; x++) {
            for (let y = 0; y < 8; y++) {
                const piece = this.board[x][y];
                if (piece && piece.type === 'king' && piece.color === color) {
                    return piece;
                }
            }
        }
        return null;
    }

    // Check if a square is under attack by the opposing color
    isSquareUnderAttack(x, y, defendingColor) {
        const attackingColor = defendingColor === 'white' ? 'black' : 'white';
        const attackingPieces = this.getPiecesOfColor(attackingColor);

        for (const piece of attackingPieces) {
            const possibleMoves = piece.getPossibleMoves(this);
            for (const move of possibleMoves) {
                if (move.x === x && move.y === y) {
                    return true;
                }
            }
        }
        return false;
    }

    // Check if the king of a specific color is in check
    isKingInCheck(color) {
        const king = this.findKing(color);
        if (!king) return false;
        
        return this.isSquareUnderAttack(king.position.x, king.position.y, color);
    }

    // Get all legal moves for a piece (excluding moves that would put own king in check)
    getLegalMoves(piece) {
        if (!piece) return [];
        
        const possibleMoves = piece.getPossibleMoves(this);
        const legalMoves = [];

        for (const move of possibleMoves) {
            if (this.isMoveLegal(piece, move)) {
                legalMoves.push(move);
            }
        }

        return legalMoves;
    }

    // Check if a move is legal (doesn't put own king in check)
    isMoveLegal(piece, move) {
        // Create a copy of the board to test the move
        const boardCopy = this.clone();
        const pieceCopy = boardCopy.getPieceAt(piece.position.x, piece.position.y);
        
        // Execute the move on the copy
        if (move.isCastling) {
            // Handle castling
            boardCopy.movePiece(pieceCopy.position.x, pieceCopy.position.y, move.x, move.y);
            boardCopy.movePiece(move.rookFrom.x, move.rookFrom.y, move.rookTo.x, move.rookTo.y);
        } else if (move.isEnPassant) {
            // Handle en passant
            boardCopy.movePiece(pieceCopy.position.x, pieceCopy.position.y, move.x, move.y);
            boardCopy.removePieceAt(move.capturedPawnPos.x, move.capturedPawnPos.y);
        } else {
            // Regular move
            boardCopy.movePiece(pieceCopy.position.x, pieceCopy.position.y, move.x, move.y);
        }

        // Check if own king is in check after the move
        return !boardCopy.isKingInCheck(piece.color);
    }

    // Check if a color has any legal moves (for checkmate/stalemate detection)
    hasLegalMoves(color) {
        const pieces = this.getPiecesOfColor(color);
        for (const piece of pieces) {
            const legalMoves = this.getLegalMoves(piece);
            if (legalMoves.length > 0) {
                return true;
            }
        }
        return false;
    }

    // Check for checkmate
    isCheckmate(color) {
        return this.isKingInCheck(color) && !this.hasLegalMoves(color);
    }

    // Check for stalemate
    isStalemate(color) {
        return !this.isKingInCheck(color) && !this.hasLegalMoves(color);
    }

    // Clone the board for move simulation
    clone() {
        const newBoard = new ChessBoard();
        newBoard.board = this.createEmptyBoard();
        newBoard.enPassantTarget = this.enPassantTarget ? {...this.enPassantTarget} : null;
        newBoard.halfMoveClock = this.halfMoveClock;
        newBoard.fullMoveNumber = this.fullMoveNumber;

        // Clone all pieces
        for (let x = 0; x < 8; x++) {
            for (let y = 0; y < 8; y++) {
                const piece = this.board[x][y];
                if (piece) {
                    const newPiece = piece.clone();
                    newBoard.board[x][y] = newPiece;
                }
            }
        }

        return newBoard;
    }

    // Execute a move and update game state
    executeMove(fromPos, toPos, promotionPiece = null) {
        const piece = this.getPieceAt(fromPos.x, fromPos.y);
        if (!piece) return false;

        const legalMoves = this.getLegalMoves(piece);
        const move = legalMoves.find(m => m.x === toPos.x && m.y === toPos.y);
        
        if (!move) return false;

        let capturedPiece = null;

        // Handle special moves
        if (move.isCastling) {
            // Castle the king and rook
            this.movePiece(fromPos.x, fromPos.y, toPos.x, toPos.y);
            this.movePiece(move.rookFrom.x, move.rookFrom.y, move.rookTo.x, move.rookTo.y);
        } else if (move.isEnPassant) {
            // En passant capture
            this.movePiece(fromPos.x, fromPos.y, toPos.x, toPos.y);
            capturedPiece = this.removePieceAt(move.capturedPawnPos.x, move.capturedPawnPos.y);
        } else {
            // Regular move
            capturedPiece = this.movePiece(fromPos.x, fromPos.y, toPos.x, toPos.y);
            
            // Handle pawn promotion
            if (move.isPromotion) {
                const promotedPiece = promotionPiece || 'queen'; // Default to queen
                const newPiece = this.createPromotedPiece(promotedPiece, piece.color, toPos);
                this.setPieceAt(toPos.x, toPos.y, newPiece);
            }
        }

        // Update en passant target
        this.updateEnPassantTarget(piece, fromPos, toPos);

        // Update move counters
        if (piece.type === 'pawn' || capturedPiece) {
            this.halfMoveClock = 0;
        } else {
            this.halfMoveClock++;
        }

        if (piece.color === 'black') {
            this.fullMoveNumber++;
        }

        return {
            success: true,
            capturedPiece: capturedPiece,
            move: move
        };
    }

    updateEnPassantTarget(piece, fromPos, toPos) {
        this.enPassantTarget = null;
        
        // Set en passant target if pawn moved two squares
        if (piece.type === 'pawn' && Math.abs(toPos.x - fromPos.x) === 2) {
            this.enPassantTarget = {
                x: (fromPos.x + toPos.x) / 2,
                y: toPos.y
            };
        }
    }

    createPromotedPiece(pieceType, color, position) {
        switch (pieceType) {
            case 'queen': return new Queen(color, position);
            case 'rook': return new Rook(color, position);
            case 'bishop': return new Bishop(color, position);
            case 'knight': return new Knight(color, position);
            default: return new Queen(color, position);
        }
    }

    // Convert position notation (e.g., "e4") to coordinates
    static notationToCoords(notation) {
        const file = notation.charCodeAt(0) - 'a'.charCodeAt(0);
        const rank = 8 - parseInt(notation[1]);
        return {x: rank, y: file};
    }

    // Convert coordinates to position notation
    static coordsToNotation(x, y) {
        const file = String.fromCharCode('a'.charCodeAt(0) + y);
        const rank = 8 - x;
        return file + rank;
    }
}
