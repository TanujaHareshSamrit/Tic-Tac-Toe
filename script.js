 // JS Logic
        const cells = document.querySelectorAll('.cell');
        const statusText = document.getElementById('status');
        const restartBtn = document.getElementById('restartBtn');
        const modal = document.getElementById('modal');
        const modalText = document.getElementById('modalText');
        const modalBtn = document.getElementById('modalBtn');
        const overlay = document.getElementById('overlay');
        const btn2P = document.getElementById('btn2P');
        const btnAI = document.getElementById('btnAI');

        let currentPlayer = "X";
        let gameState = ["", "", "", "", "", "", "", "", ""];
        let gameActive = true;
        let vsComputer = false;
        let isThinking = false; // Prevents clicking during AI turn

        const winningConditions = [
            [0, 1, 2], [3, 4, 5], [6, 7, 8],
            [0, 3, 6], [1, 4, 7], [2, 5, 8],
            [0, 4, 8], [2, 4, 6]
        ];

        function handleCellClick(e) {
            if (!gameActive || isThinking) return;
            
            const clickedCell = e.target;
            const clickedIndex = parseInt(clickedCell.getAttribute('data-index'));

            if (gameState[clickedIndex] !== "") return;

            makeMove(clickedCell, clickedIndex);

            if (gameActive && vsComputer && currentPlayer === "O") {
                isThinking = true;
                statusText.innerText = "Computer is thinking...";
                setTimeout(computerTurn, 600);
            }
        }

        function makeMove(cell, index) {
            gameState[index] = currentPlayer;
            cell.innerText = currentPlayer;
            cell.classList.add(currentPlayer.toLowerCase(), 'taken');
            
            if (checkWinner()) {
                showModal(currentPlayer === "X" ? "Player X Wins!" : (vsComputer ? "Computer Wins!" : "Player O Wins!"));
                gameActive = false;
                return;
            }

            if (!gameState.includes("")) {
                showModal("It's a Draw!");
                gameActive = false;
                return;
            }

            currentPlayer = currentPlayer === "X" ? "O" : "X";
            statusText.innerText = vsComputer && currentPlayer === "O" ? "Computer's Turn" : `Player ${currentPlayer}'s Turn`;
        }

        function computerTurn() {
            if (!gameActive) return;

            // 1. Try to win
            let move = findBestMove("O");
            // 2. Block player X
            if (move === null) move = findBestMove("X");
            // 3. Take center
            if (move === null && gameState[4] === "") move = 4;
            // 4. Random empty cell
            if (move === null) {
                const availableMoves = gameState.map((val, idx) => val === "" ? idx : null).filter(val => val !== null);
                move = availableMoves[Math.floor(Math.random() * availableMoves.length)];
            }

            const cell = document.querySelector(`.cell[data-index="${move}"]`);
            isThinking = false;
            makeMove(cell, move);
        }

        // Helper to find a move that completes a line
        function findBestMove(player) {
            for (let condition of winningConditions) {
                const [a, b, c] = condition;
                const vals = [gameState[a], gameState[b], gameState[c]];
                const playerCount = vals.filter(v => v === player).length;
                const emptyCount = vals.filter(v => v === "").length;

                if (playerCount === 2 && emptyCount === 1) {
                    if (gameState[a] === "") return a;
                    if (gameState[b] === "") return b;
                    if (gameState[c] === "") return c;
                }
            }
            return null;
        }

        function checkWinner() {
            return winningConditions.some(condition => {
                const [a, b, c] = condition;
                return gameState[a] && gameState[a] === gameState[b] && gameState[a] === gameState[c];
            });
        }

        function showModal(message) {
            modalText.innerText = message;
            modal.classList.add('active');
            overlay.classList.add('active');
        }

        function restartGame() {
            currentPlayer = "X";
            gameState = ["", "", "", "", "", "", "", "", ""];
            gameActive = true;
            isThinking = false;
            statusText.innerText = "Player X's Turn";
            modal.classList.remove('active');
            overlay.classList.remove('active');
            cells.forEach(cell => {
                cell.innerText = "";
                cell.classList.remove('x', 'o', 'taken');
            });
        }

        // Mode Switching
        btn2P.addEventListener('click', () => {
            vsComputer = false;
            btn2P.classList.add('active');
            btnAI.classList.remove('active');
            restartGame();
        });

        btnAI.addEventListener('click', () => {
            vsComputer = true;
            btnAI.classList.add('active');
            btn2P.classList.remove('active');
            restartGame();
        });

        cells.forEach(cell => cell.addEventListener('click', handleCellClick));
        restartBtn.addEventListener('click', restartGame);
        modalBtn.addEventListener('click', restartGame);