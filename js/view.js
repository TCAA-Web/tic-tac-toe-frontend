export class GameView {
  constructor() {
    this.elements = {
      board: document.getElementById("board"),
      startButton: document.getElementById("start_game"),
      joinForm: document.getElementById("joinForm"),
      createRoom: document.getElementById("createRoom"),
      chatForm: document.getElementById("chatForm"),
      roomCodeInput: document.getElementById("roomCode"),
      displayNameInput: document.getElementById("displayName"),
      roomError: document.getElementById("roomError"),
      joinPanel: document.getElementById("joinPanel"),
      roomPanel: document.getElementById("roomPanel"),
      activeRoomCode: document.getElementById("activeRoomCode"),
      playerList: document.getElementById("playerList"),
      leaveRoom: document.getElementById("leaveRoom"),
      copyRoom: document.getElementById("copyRoom"),
      chatBox: document.getElementById("chatBox"),
      chatCount: document.getElementById("chatCount"),
      connectionStatus: document.getElementById("connectionStatus"),
      gameTitle: document.getElementById("gameTitle"),
      turnText: document.getElementById("turnText"),
      turnIndicator: document.getElementById("turnIndicator"),
      win: document.getElementById("win"),
    };
  }

  bindLobby(join, create) {
    this.elements.joinForm.addEventListener("submit", (event) => {
      event.preventDefault();
      join(this.elements.displayNameInput.value, this.elements.roomCodeInput.value);
    });
    this.elements.createRoom.addEventListener("click", () => {
      create(this.elements.displayNameInput.value);
    });
  }

  bindRoom(actions) {
    this.elements.leaveRoom.addEventListener("click", actions.leave);
    this.elements.copyRoom.addEventListener("click", actions.copy);
    this.elements.startButton.addEventListener("click", actions.start);
  }

  bindBoard(move) {
    Array.from(this.elements.board.children).forEach((cell) => {
      cell.addEventListener("click", () => {
        move(Number(cell.dataset.pos) - 1, Boolean(cell.textContent));
      });
    });
  }

  bindChat(send) {
    this.elements.chatForm.addEventListener("submit", (event) => {
      event.preventDefault();
      const input = this.elements.chatForm.elements.message;
      const message = input.value.trim();
      if (!message) return;
      send(message);
      input.value = "";
    });
  }

  setConnectionStatus(connected) {
    this.elements.connectionStatus.className = "connection-status" + (connected ? " connected" : "");
    this.elements.connectionStatus.replaceChildren();
    const indicator = document.createElement("span");
    this.elements.connectionStatus.append(indicator, document.createTextNode(connected ? " Connected" : " Disconnected"));
  }

  setRoomError(message) {
    this.elements.roomError.textContent = message;
  }

  showRoom(code) {
    this.elements.joinPanel.classList.add("hidden");
    this.elements.roomPanel.classList.remove("hidden");
    this.elements.roomCodeInput.value = code;
    this.elements.activeRoomCode.textContent = code;
    this.elements.gameTitle.textContent = `Room ${code}`;
  }

  showLobby() {
    this.elements.joinPanel.classList.remove("hidden");
    this.elements.roomPanel.classList.add("hidden");
  }

  renderLobby({ players, ready }) {
    this.elements.playerList.replaceChildren();
    players.forEach((player, index) => {
      const item = document.createElement("div");
      item.className = "player";

      const symbol = document.createElement("span");
      symbol.className = `player-symbol ${player.side === "X" ? "x" : "o"}`;
      symbol.textContent = player.side;

      const details = document.createElement("div");
      const name = document.createElement("strong");
      name.textContent = player.displayName || player.name;
      const label = document.createElement("small");
      label.textContent = `Player ${index + 1}`;
      details.append(name, label);
      item.append(symbol, details);
      this.elements.playerList.appendChild(item);
    });

    if (players.length < 2) {
      const waiting = document.createElement("div");
      waiting.className = "waiting-player";
      waiting.textContent = "Waiting for opponent...";
      this.elements.playerList.appendChild(waiting);
    }

    this.elements.startButton.disabled = !ready;
    this.elements.startButton.textContent = "Start game";
    this.elements.turnText.textContent = ready ? "Ready to play" : "Waiting for 2 players";
  }

  renderLeft() {
    this.showLobby();
    this.elements.playerList.replaceChildren();
    this.elements.startButton.disabled = true;
    this.elements.gameTitle.textContent = "Waiting for a room";
    this.elements.turnText.textContent = "Join a room to begin";
    this.elements.win.textContent = "";
    this.elements.startButton.textContent = "Start game";
    this.elements.chatCount.textContent = "0";
    const emptyMessage = document.createElement("p");
    emptyMessage.className = "chat-empty";
    emptyMessage.textContent = "Messages from this room will appear here.";
    this.elements.chatBox.replaceChildren(emptyMessage);
    this.drawBoard(["", "", "", "", "", "", "", "", ""]);
  }

  drawBoard(boardState) {
    Array.from(this.elements.board.children).forEach((cell, index) => {
      cell.textContent = boardState[index] ?? "";
      cell.className = boardState[index] ? `filled ${boardState[index].toLowerCase()}` : "";
    });
  }

  renderGame(game) {
    this.drawBoard(game.board);
    const playerName = game.player.displayName || game.player.name;
    this.elements.win.textContent = game.isRunning ? "" : `${playerName} wins the round!`;
    this.elements.turnIndicator.textContent = game.player.side || "";
    this.elements.turnIndicator.className = game.player.side === "X" ? "x-turn" : "o-turn";
    this.elements.turnText.textContent = game.isRunning ? `${playerName}'s turn` : "Round complete";
    this.elements.startButton.textContent = game.isRunning ? "Game in progress" : "Play again";
    this.elements.startButton.disabled = game.isRunning;
  }

  addChat({ sender, message }) {
    this.elements.chatBox.querySelector(".chat-empty")?.remove();
    const item = document.createElement("div");
    item.className = "chat-message";
    const name = document.createElement("strong");
    name.textContent = sender;
    const text = document.createElement("p");
    text.textContent = message;
    item.append(name, text);
    this.elements.chatBox.appendChild(item);
    this.elements.chatBox.scrollTop = this.elements.chatBox.scrollHeight;
  }

  renderChatCount(count) {
    this.elements.chatCount.textContent = String(count);
  }

  setCopyText(text) {
    this.elements.copyRoom.textContent = text;
  }

  clearRoomError() {
    this.elements.roomError.textContent = "";
  }

  normalizeRoomCode(code) {
    const normalized = code.trim().toUpperCase();
    this.elements.roomCodeInput.value = normalized;
    return normalized;
  }
}
