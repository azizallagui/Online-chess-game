// Base class for all chess pieces
class Piece {
    constructor(color, type, position) {
        this.color = color; // 'white' or 'black'
        this.type = type;   // 'king', 'queen', 'rook', etc.
        this.position = position; // {x: 0-7, y: 0-7}
        this.hasMoved = false;
        this.symbol = this.getSymbol();
    }

    getSymbol() {
        const symbols = {
            white: {
                king: '♔', queen: '♕', rook: '♖', 
                bishop: '♗', knight: '♘', pawn: '♙'
            },
            black: {
                king: '♚', queen: '♛', rook: '♜', 
                bishop: '♝', knight: '♞', pawn: '♟'
            }
        };
        return symbols[this.color][this.type];
    }

    // Base method for getting possible moves - to be overridden
    getPossibleMoves(board) {
        return [];
    }

    // Check if a move is within board bounds
    isValidPosition(x, y) {
        return x >= 0 && x < 8 && y >= 0 && y < 8;
    }

    // Check if a square is empty
    isSquareEmpty(board, x, y) {
        return !board.getPieceAt(x, y);
    }

    // Check if a square contains an enemy piece
    isEnemyPiece(board, x, y) {
        const piece = board.getPieceAt(x, y);
        return piece && piece.color !== this.color;
    }

    // Check if a square contains a friendly piece
    isFriendlyPiece(board, x, y) {
        const piece = board.getPieceAt(x, y);
        return piece && piece.color === this.color;
    }

    // Move the piece to a new position
    moveTo(newPosition) {
        this.position = newPosition;
        this.hasMoved = true;
    }

    // Clone the piece for simulation purposes
    clone() {
        const cloned = new this.constructor(this.color, this.position);
        cloned.hasMoved = this.hasMoved;
        return cloned;
    }
}

class King extends Piece {
    constructor(color, position) {
        super(color, 'king', position);
    }

    getPossibleMoves(board) {
        const moves = [];
        const directions = [
            [-1, -1], [-1, 0], [-1, 1],
            [0, -1],           [0, 1],
            [1, -1],  [1, 0],  [1, 1]
        ];

        directions.forEach(([dx, dy]) => {
            const newX = this.position.x + dx;
            const newY = this.position.y + dy;

            if (this.isValidPosition(newX, newY)) {
                if (this.isSquareEmpty(board, newX, newY) || this.isEnemyPiece(board, newX, newY)) {
                    moves.push({x: newX, y: newY});
                }
            }
        });

        // Add castling moves
        moves.push(...this.getCastlingMoves(board));

        return moves;
    }

    getCastlingMoves(board) {
        const moves = [];
        
        if (this.hasMoved) return moves;

        const y = this.position.y;
        
        // Kingside castling
        const kingsideRook = board.getPieceAt(7, y);
        if (kingsideRook && kingsideRook.type === 'rook' && !kingsideRook.hasMoved) {
            if (this.isSquareEmpty(board, 5, y) && this.isSquareEmpty(board, 6, y)) {
                // Check if king would pass through or end in check
                if (!board.isSquareUnderAttack(4, y, this.color) &&
                    !board.isSquareUnderAttack(5, y, this.color) &&
                    !board.isSquareUnderAttack(6, y, this.color)) {
                    moves.push({x: 6, y: y, isCastling: true, rookFrom: {x: 7, y: y}, rookTo: {x: 5, y: y}});
                }
            }
        }

        // Queenside castling
        const queensideRook = board.getPieceAt(0, y);
        if (queensideRook && queensideRook.type === 'rook' && !queensideRook.hasMoved) {
            if (this.isSquareEmpty(board, 1, y) && this.isSquareEmpty(board, 2, y) && this.isSquareEmpty(board, 3, y)) {
                if (!board.isSquareUnderAttack(4, y, this.color) &&
                    !board.isSquareUnderAttack(3, y, this.color) &&
                    !board.isSquareUnderAttack(2, y, this.color)) {
                    moves.push({x: 2, y: y, isCastling: true, rookFrom: {x: 0, y: y}, rookTo: {x: 3, y: y}});
                }
            }
        }

        return moves;
    }
}

class Queen extends Piece {
    constructor(color, position) {
        super(color, 'queen', position);
    }

    getPossibleMoves(board) {
        const moves = [];
        const directions = [
            [-1, -1], [-1, 0], [-1, 1],
            [0, -1],           [0, 1],
            [1, -1],  [1, 0],  [1, 1]
        ];

        directions.forEach(([dx, dy]) => {
            let newX = this.position.x + dx;
            let newY = this.position.y + dy;

            while (this.isValidPosition(newX, newY)) {
                if (this.isSquareEmpty(board, newX, newY)) {
                    moves.push({x: newX, y: newY});
                } else if (this.isEnemyPiece(board, newX, newY)) {
                    moves.push({x: newX, y: newY});
                    break;
                } else {
                    break; // Friendly piece blocks further movement
                }
                newX += dx;
                newY += dy;
            }
        });

        return moves;
    }
}

class Rook extends Piece {
    constructor(color, position) {
        super(color, 'rook', position);
    }

    getPossibleMoves(board) {
        const moves = [];
        const directions = [
            [-1, 0], [1, 0], [0, -1], [0, 1]
        ];

        directions.forEach(([dx, dy]) => {
            let newX = this.position.x + dx;
            let newY = this.position.y + dy;

            while (this.isValidPosition(newX, newY)) {
                if (this.isSquareEmpty(board, newX, newY)) {
                    moves.push({x: newX, y: newY});
                } else if (this.isEnemyPiece(board, newX, newY)) {
                    moves.push({x: newX, y: newY});
                    break;
                } else {
                    break;
                }
                newX += dx;
                newY += dy;
            }
        });

        return moves;
    }
}

class Bishop extends Piece {
    constructor(color, position) {
        super(color, 'bishop', position);
    }

    getPossibleMoves(board) {
        const moves = [];
        const directions = [
            [-1, -1], [-1, 1], [1, -1], [1, 1]
        ];

        directions.forEach(([dx, dy]) => {
            let newX = this.position.x + dx;
            let newY = this.position.y + dy;

            while (this.isValidPosition(newX, newY)) {
                if (this.isSquareEmpty(board, newX, newY)) {
                    moves.push({x: newX, y: newY});
                } else if (this.isEnemyPiece(board, newX, newY)) {
                    moves.push({x: newX, y: newY});
                    break;
                } else {
                    break;
                }
                newX += dx;
                newY += dy;
            }
        });

        return moves;
    }
}

class Knight extends Piece {
    constructor(color, position) {
        super(color, 'knight', position);
    }

    getPossibleMoves(board) {
        const moves = [];
        const knightMoves = [
            [-2, -1], [-2, 1], [-1, -2], [-1, 2],
            [1, -2], [1, 2], [2, -1], [2, 1]
        ];

        knightMoves.forEach(([dx, dy]) => {
            const newX = this.position.x + dx;
            const newY = this.position.y + dy;

            if (this.isValidPosition(newX, newY)) {
                if (this.isSquareEmpty(board, newX, newY) || this.isEnemyPiece(board, newX, newY)) {
                    moves.push({x: newX, y: newY});
                }
            }
        });

        return moves;
    }
}

class Pawn extends Piece {
    constructor(color, position) {
        super(color, 'pawn', position);
    }

    getPossibleMoves(board) {
        const moves = [];
        const direction = this.color === 'white' ? -1 : 1;
        const startRow = this.color === 'white' ? 6 : 1;
        const promotionRow = this.color === 'white' ? 0 : 7;

        // Forward move
        const oneForward = this.position.x + direction;
        if (this.isValidPosition(oneForward, this.position.y) && 
            this.isSquareEmpty(board, oneForward, this.position.y)) {
            
            const move = {x: oneForward, y: this.position.y};
            if (oneForward === promotionRow) {
                move.isPromotion = true;
            }
            moves.push(move);

            // Two squares forward from starting position
            if (this.position.x === startRow) {
                const twoForward = this.position.x + (2 * direction);
                if (this.isValidPosition(twoForward, this.position.y) && 
                    this.isSquareEmpty(board, twoForward, this.position.y)) {
                    moves.push({x: twoForward, y: this.position.y});
                }
            }
        }

        // Diagonal captures
        [-1, 1].forEach(dy => {
            const attackX = this.position.x + direction;
            const attackY = this.position.y + dy;

            if (this.isValidPosition(attackX, attackY)) {
                if (this.isEnemyPiece(board, attackX, attackY)) {
                    const move = {x: attackX, y: attackY};
                    if (attackX === promotionRow) {
                        move.isPromotion = true;
                    }
                    moves.push(move);
                }
                
                // En passant capture
                const enPassantTarget = board.enPassantTarget;
                if (enPassantTarget && attackX === enPassantTarget.x && attackY === enPassantTarget.y) {
                    moves.push({
                        x: attackX, 
                        y: attackY, 
                        isEnPassant: true,
                        capturedPawnPos: {x: this.position.x, y: attackY}
                    });
                }
            }
        });

        return moves;
    }
}
