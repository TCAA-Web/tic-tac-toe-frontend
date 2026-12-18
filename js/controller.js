import { GameModel } from "./model.js";
import { GameView } from "./view.js";

export class GameController {
  constructor() {
    this.model = new GameModel();
    this.view = new GameView();
    this.bindModel();
    this.bindView();
  }

  bindModel() {
    this.model.on("connection", (connected) => this.view.setConnectionStatus(connected));
    this.model.on("room_joined", (code) => this.view.showRoom(code));
    this.model.on("lobby_state", (lobby) => this.view.renderLobby(lobby));
    this.model.on("room_error", (message) => this.view.setRoomError(message));
    this.model.on("room_left", () => this.view.renderLeft());
    this.model.on("game", (game) => this.view.renderGame(game));
    this.model.on("chat", (message) => {
      this.view.addChat(message);
      this.view.renderChatCount(this.model.messages.length);
    });
  }

  bindView() {
    this.view.bindLobby(
      (displayName, roomCode) => {
        const code = this.view.normalizeRoomCode(roomCode);
        this.view.clearRoomError();
        if (!code) {
          this.view.setRoomError("Enter a room code to join.");
          return;
        }
        this.model.joinRoom(code, displayName.trim());
      },
      (displayName) => {
        this.view.clearRoomError();
        this.model.createRoom(displayName.trim());
      }
    );
    this.view.bindRoom({
      leave: () => this.model.leaveRoom(),
      start: () => this.model.startGame(),
      copy: async () => {
        if (!this.model.activeRoom) return;
        await navigator.clipboard.writeText(this.model.activeRoom);
        this.view.setCopyText("Copied");
        setTimeout(() => this.view.setCopyText("Copy"), 1200);
      },
    });
    this.view.bindBoard((position, occupied) => this.model.setMove(position, occupied));
    this.view.bindChat((message) => this.model.sendChat(message));
  }
}
