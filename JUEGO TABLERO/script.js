let boardData = [];
let userColor = '';
let cpuColor = '';
let size = 10;
let gameActive = true;

const boardElement = document.getElementById('board');
const setupElement = document.getElementById('setup');
const gameArea = document.getElementById('game-area');
const statusText = document.getElementById('status');

// 1. Cargar partida desde LocalStorage al iniciar
window.onload = () => {
    const saved = localStorage.getItem('gameState');
    if (saved) {
        const data = JSON.parse(saved);
        restoreGame(data);
    }
};

function startGame(chosenColor) {
    size = parseInt(document.getElementById('gridSize').value);
    userColor = chosenColor;
    cpuColor = (userColor === 'white') ? 'black' : 'white';
    
    // Color aleatorio inicial (HSL para asegurar colores vivos, no B/N)
    const randomHue = Math.floor(Math.random() * 360);
    const initialColor = `hsl(${randomHue}, 70%, 50%)`;
    
    boardData = Array(size * size).fill(initialColor);
    gameActive = true;
    
    renderBoard();
    setupElement.classList.add('hidden');
    gameArea.classList.remove('hidden');
    saveGame();
}

function renderBoard() {
    boardElement.style.gridTemplateColumns = `repeat(${size}, 1fr)`;
    boardElement.innerHTML = '';
    
    boardData.forEach((color, index) => {
        const cell = document.createElement('div');
        cell.className = 'cell';
        cell.style.backgroundColor = color;
        cell.onclick = () => handleCellClick(index);
        boardElement.appendChild(cell);
    });
}

function handleCellClick(index) {
    // CORRECCIÓN: Ahora puedes hacer clic siempre que el juego esté activo
    if (!gameActive) return;

    paintArea(index, userColor);
    
    if (checkWin()) return;

    statusText.innerText = "Turno de la máquina...";
    // Desactivamos clics momentáneamente para el turno de la IA
    document.body.style.pointerEvents = "none"; 
    
    setTimeout(() => {
        cpuTurn();
        document.body.style.pointerEvents = "auto";
    }, 400);
}

function cpuTurn() {
    if (!gameActive) return;

    // La IA elige una casilla al azar (puede ser una ya pintada)
    const randomIndex = Math.floor(Math.random() * boardData.length);
    paintArea(randomIndex, cpuColor);
    
    if (!checkWin()) {
        statusText.innerText = "Tu turno";
    }
}

function paintArea(index, color) {
    const row = Math.floor(index / size);
    const col = index % size;

    // Pintar la casilla y sus 8 vecinos
    for (let dr = -1; dr <= 1; dr++) {
        for (let dc = -1; dc <= 1; dc++) {
            const newRow = row + dr;
            const newCol = col + dc;
            
            if (newRow >= 0 && newRow < size && newCol >= 0 && newCol < size) {
                boardData[newRow * size + newCol] = color;
            }
        }
    }
    renderBoard();
    saveGame();
}

function checkWin() {
    // CORRECCIÓN: El juego termina solo si TODO el tablero es de un mismo color
    const firstColor = boardData[0];
    const isFinished = boardData.every(c => c === firstColor);

    if (isFinished && (firstColor === 'white' || firstColor === 'black')) {
        gameActive = false;
        const winner = (firstColor === userColor) ? "¡GANASTE!" : "LA IA GANÓ";
        statusText.innerText = winner;
        statusText.style.fontSize = "2.5rem";
        localStorage.removeItem('gameState');
        return true;
    }
    return false;
}

function saveGame() {
    const state = { boardData, userColor, cpuColor, size, gameActive };
    localStorage.setItem('gameState', JSON.stringify(state));
}

function restoreGame(data) {
    boardData = data.boardData;
    userColor = data.userColor;
    cpuColor = data.cpuColor;
    size = data.size;
    gameActive = data.gameActive;
    
    setupElement.classList.add('hidden');
    gameArea.classList.remove('hidden');
    renderBoard();
    if (!gameActive) checkWin();
}

document.getElementById('reset-btn').onclick = () => {
    localStorage.removeItem('gameState');
    location.reload();
};