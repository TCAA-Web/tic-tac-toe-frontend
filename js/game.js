import { io } from "https://cdn.socket.io/4.8.4/socket.io.esm.min.js";

const socket = io("http://127.0.0.1:4000");

const board = document.getElementById("board");
const startButton = document.getElementById("start_game");
const joinForm = document.getElementById("joinForm");
const chatForm = document.getElementById("chatForm");
const roomCodeInput = document.getElementById("roomCode");
const displayNameInput = document.getElementById("displayName");
const roomError = document.getElementById("roomError");
const joinPanel = document.getElementById("joinPanel");
const roomPanel = document.getElementById("roomPanel");
const activeRoomCode = document.getElementById("activeRoomCode");
const playerList = document.getElementById("playerList");
const chatBox = document.getElementById("chatBox");
const chatCount = document.getElementById("chatCount");
const connectionStatus = document.getElementById("connectionStatus");
const gameTitle = document.getElementById("gameTitle");
const turnText = document.getElementById("turnText");
const turnIndicator = document.getElementById("turnIndicator");
const winUI = document.getElementById("win");

let activeRoom = null;
let messageCount = 0;

socket.on("connect", () => {
  connectionStatus.className = "connection-status connected";
  connectionStatus.innerHTML = "<span></span> Connected";
});

socket.on("disconnect", () => {
  connectionStatus.className = "connection-status";
  connectionStatus.innerHTML = "<span></span> Disconnected";
});

joinForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const displayName = displayNameInput.value.trim();
  const roomName = roomCodeInput.value.trim().toUpperCase();
  roomCodeInput.value = roomName;
  roomError.textContent = "";
  if (!roomName) {
    roomError.textContent = "Enter a room code to join.";
    return;
  }
  socket.emit("join_room", { roomName, displayName });
});

document.getElementById("createRoom").addEventListener("click", () => {
  const displayName = displayNameInput.value.trim();
  roomError.textContent = "";
  socket.emit("create_room", { displayName });
});

socket.on("room_joined", ({ code }) => {
  activeRoom = code;
  joinPanel.classList.add("hidden");
  roomPanel.classList.remove("hidden");
  roomCodeInput.value = code;
  activeRoomCode.textContent = code;
  gameTitle.textContent = `Room ${code}`;
});

socket.on("lobby_state", ({ code, players, ready }) => {
  activeRoom = code;
  playerList.innerHTML = "";
  players.forEach((player, index) => {
    const item = document.createElement("div");
    item.className = "player";
    item.innerHTML = `
      <span class="player-symbol ${player.side === "X" ? "x" : "o"}">${player.side}</span>
      <div><strong>${escapeHtml(player.displayName || player.name)}</strong><small>Player ${index + 1}</small></div>
    `;
    playerList.appendChild(item);
  });

  if (players.length < 2) {
    const waiting = document.createElement("div");
    waiting.className = "waiting-player";
    waiting.textContent = "Waiting for opponent...";
    playerList.appendChild(waiting);
  }

  startButton.disabled = !ready;
  turnText.textContent = ready ? "Ready to play" : "Waiting for 2 players";
});

socket.on("room_error", ({ message }) => {
  roomError.textContent = message;
});

document.getElementById("leaveRoom").addEventListener("click", () => socket.emit("leave_room"));

socket.on("room_left", () => {
  activeRoom = null;
  joinPanel.classList.remove("hidden");
  roomPanel.classList.add("hidden");
  playerList.innerHTML = "";
  startButton.disabled = true;
  gameTitle.textContent = "Waiting for a room";
  turnText.textContent = "Join a room to begin";
  drawBoard(["", "", "", "", "", "", "", "", ""]);
  winUI.textContent = "";
});

document.getElementById("copyRoom").addEventListener("click", async (event) => {
  if (!activeRoom) return;
  await navigator.clipboard.writeText(activeRoom);
  event.currentTarget.textContent = "Copied";
  setTimeout(() => { event.currentTarget.textContent = "Copy"; }, 1200);
});

startButton.addEventListener("click", () => socket.emit("start_game"));

function drawBoard(boardState) {
  Array.from(board.children).forEach((cell, index) => {
    cell.textContent = boardState[index] ?? "";
    cell.className = boardState[index] ? `filled ${boardState[index].toLowerCase()}` : "";
  });
}

function drawGame(arg) {
  drawBoard(arg.board);
  winUI.textContent = arg.isRunning ? "" : `${arg.player.displayName || arg.player.name} wins the round!`;
  turnIndicator.textContent = arg.player.side || "";
  turnIndicator.className = arg.player.side === "X" ? "x-turn" : "o-turn";
  turnText.textContent = arg.isRunning
    ? `${arg.player.displayName || arg.player.name}'s turn`
    : "Round complete";
  startButton.textContent = arg.isRunning ? "Game in progress" : "Play again";
  startButton.disabled = arg.isRunning;
}

socket.on("start_game", drawGame);
socket.on("add", drawGame);
socket.on("remove", drawGame);

Array.from(board.children).forEach((cell) => {
  cell.addEventListener("click", () => {
    const position = Number(cell.dataset.pos) - 1;
    socket.emit(cell.textContent ? "remove" : "add", position);
  });
});

chatForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const input = chatForm.elements.message;
  const message = input.value.trim();
  if (!message) return;
  socket.emit("chat", { message });
  input.value = "";
});

socket.on("chat", ({ sender, message }) => {
  const empty = chatBox.querySelector(".chat-empty");
  if (empty) empty.remove();
  const item = document.createElement("div");
  item.className = "chat-message";
  item.innerHTML = `<strong>${escapeHtml(sender)}</strong><p>${escapeHtml(message)}</p>`;
  chatBox.appendChild(item);
  chatBox.scrollTop = chatBox.scrollHeight;
  messageCount += 1;
  chatCount.textContent = String(messageCount);
});

function escapeHtml(value) {
  const element = document.createElement("div");
  element.textContent = value;
  return element.innerHTML;
}
