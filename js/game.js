import { io } from "https://cdn.socket.io/4.8.4/socket.io.esm.min.js";


const board = document.getElementById('board')
const startButton = document.getElementById('start_game')
const playerUI = document.getElementById('player')
const winUI = document.getElementById('win')
  
const socket = io("https://tic-tac-toe-express-production.up.railway.app");

socket.on('connect', () => {
    chatBox.innerHTML += `<p>New user connected</p> \n`
})


function drawBoard(boardState) {
    const cells = Array.from(board.children);

    cells.forEach((cell, index) => {
        cell.textContent = boardState[index] ?? "";
    });
}

function drawPlayer(player){
    playerUI.innerText = `${player.name} - Placed Pieces: ${player.moves}`
}

function drawUI(arg){
    drawBoard(arg.board)
    drawPlayer(arg.player)
    if (arg.isRunning === false){
        winUI.innerText = `${arg.player.name} wins the round!`
    }
}

socket.on('start_game', (arg) => drawUI(arg))

socket.on('add', (arg) => drawUI(arg))

socket.on('remove', (arg) => drawUI(arg))

function startGame(){
    socket.emit('start_game')
}

function movePiece(pos, el){
    console.log("element", el.innerText)
    if (!el.innerText){
        socket.emit('add', pos)
    }
    else socket.emit('remove',pos)
}

startButton.addEventListener('click', startGame)

Array.from(board.children).forEach((el) => 
    {
        el.addEventListener('click', () => {
            const position = Number(el.dataset.pos) -1
            movePiece(position, el)})

    }
)