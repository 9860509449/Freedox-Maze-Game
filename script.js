
const originalMaze = [
    ['S','.','#','.','.','.'],
    ['#','.','#','.','#','.'],
    ['.','.','.','.','#','.'],
    ['.','#','#','.','.','.'],
    ['.','.','.','#','.','#'],
    ['#','.','.','.','.','E']
];

let maze = originalMaze.map(row => [...row]);

let visited = [];
let solution = [];
let stack = [];
let moves = 0;
let backtracks = 0;
let running = false;

const directions = [
    [1, 0],
    [0, 1],
    [-1, 0],
    [0, -1]
];

function initialize() {
    visited = Array.from(
        {length: 6}, () => Array(6).fill(false)
    );
    solution = [];
    stack = [];
    moves = 0;
    backtracks = 0;
}

function drawMaze(current = null) {
    const board = document.getElementById("maze");
    board.innerHTML = "";

    for (let r = 0; r < 6; r++) {
        for (let c = 0; c < 6; c++) {
            const cell = document.createElement("div");
            cell.className = "cell";

            if (maze[r][c] === '#') {
                cell.classList.add("wall");
            }
            else if (current && current.r === r && current.c === c) {
                cell.classList.add("current");
                cell.textContent = "🕷️";
            }
            else if (maze[r][c] === 'S') {
                cell.textContent = "🕷️";
            }
            else if (maze[r][c] === 'E') {
                cell.textContent = "🏁";
            }
            else if (solution.some(p => p.r === r && p.c === c)) {
                cell.classList.add("path");
                cell.textContent = "⭐";
            }
            else if (visited[r][c]) {
                cell.classList.add("visited");
                cell.textContent = "·";
            }

            board.appendChild(cell);
        }
    }
}

function showStack() {
    document.getElementById("stack").textContent =
        stack.length
        ? stack.map(p => `(${p.r},${p.c})`).join(" → ")
        : "Empty";
}

function updateStats() {
    document.getElementById("moves").textContent = moves;
    document.getElementById("backtracks").textContent = backtracks;
}

function sleep(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
}

async function startGame() {
    if (running) return;

    running = true;
    document.getElementById("startBtn").disabled = true;
    document.getElementById("resetBtn").disabled = true;

    initialize();

    stack.push({r: 0, c: 0});
    visited[0][0] = true;
    moves = 1;

    document.getElementById("status").textContent =
        "DFS searching for the exit...";

    while (stack.length > 0) {
        let current = stack[stack.length - 1];

        drawMaze(current);
        showStack();
        updateStats();

        if (maze[current.r][current.c] === 'E') {
            solution = [...stack];

            drawMaze();
            showStack();

            document.getElementById("status").textContent =
                "🎉 Spider is free! Exit found!";

            finishGame();
            return;
        }

        let found = false;

        for (let [dr, dc] of directions) {
            let nr = current.r + dr;
            let nc = current.c + dc;

            if (
                nr >= 0 && nr < 6 &&
                nc >= 0 && nc < 6 &&
                maze[nr][nc] !== '#' &&
                !visited[nr][nc]
            ) {
                stack.push({r: nr, c: nc});
                visited[nr][nc] = true;
                moves++;
                found = true;
                break;
            }
        }

        if (!found) {
            stack.pop();
            backtracks++;
        }

        await sleep(450);
    }

    document.getElementById("status").textContent =
        "No path found!";
    finishGame();
}

function finishGame() {
    running = false;
    document.getElementById("startBtn").disabled = false;
    document.getElementById("resetBtn").disabled = false;
}

function resetGame() {
    if (running) return;

    initialize();
    maze = originalMaze.map(row => [...row]);

    document.getElementById("status").textContent =
        "Spider is trapped! Find the exit.";

    showStack();
    updateStats();
    drawMaze();
}

initialize();
drawMaze();
showStack();
