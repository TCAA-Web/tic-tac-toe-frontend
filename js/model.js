import { io } from "https://cdn.socket.io/4.8.4/socket.io.esm.min.js";

export class GameModel {
  constructor(serverUrl = "https://tic-tac-toe-express-production.up.railway.app") {
    this.socket = io(serverUrl);
    this.listeners = new Map();
    this.activeRoom = null;
    this.lobby = null;
    this.messages = [];

    this.socket.on("connect", () => this.emit("connection", true));
    this.socket.on("disconnect", () => this.emit("connection", false));
    this.socket.on("room_joined", ({ code }) => {
      this.activeRoom = code;
      this.emit("room_joined", code);
    });
    this.socket.on("lobby_state", (lobby) => {
      this.activeRoom = lobby.code;
      this.lobby = lobby;
      this.emit("lobby_state", lobby);
    });
    this.socket.on("room_error", ({ message }) => this.emit("room_error", message));
    this.socket.on("room_left", () => {
      this.activeRoom = null;
      this.lobby = null;
      this.messages = [];
      this.emit("room_left");
    });
    this.socket.on("start_game", (game) => this.emit("game", game));
    this.socket.on("add", (game) => this.emit("game", game));
    this.socket.on("remove", (game) => this.emit("game", game));
    this.socket.on("chat", (message) => {
      this.messages.push(message);
      this.emit("chat", message);
    });
  }

  on(event, listener) {
    const listeners = this.listeners.get(event) || [];
    listeners.push(listener);
    this.listeners.set(event, listeners);
  }

  emit(event, payload) {
    (this.listeners.get(event) || []).forEach((listener) => listener(payload));
  }

  joinRoom(roomName, displayName) {
    this.socket.emit("join_room", { roomName, displayName });
  }

  createRoom(displayName) {
    this.socket.emit("create_room", { displayName });
  }

  leaveRoom() {
    this.socket.emit("leave_room");
  }

  startGame() {
    this.socket.emit("start_game");
  }

  setMove(position, occupied) {
    this.socket.emit(occupied ? "remove" : "add", position);
  }

  sendChat(message) {
    this.socket.emit("chat", { message });
  }
}
