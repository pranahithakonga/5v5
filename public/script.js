const socket = io();

// Ask for username
let username = "";
while (!username) {
  username = prompt("Enter your name:", "User");
  if (username === null) { username = "Anonymous"; break; }
  username = username.trim();
  if (!username) username = null;
}

// Generate a light/pastel color
function getLightColor() {
  const r = Math.floor(Math.random() * 100 + 155); // 155–255
  const g = Math.floor(Math.random() * 100 + 155);
  const b = Math.floor(Math.random() * 100 + 155);
  return `rgb(${r}, ${g}, ${b})`;
}

// Assign a color to this user
const userColor = getLightColor();

document.getElementById("me").textContent = `You: ${username}`;

// Notify server about joining
socket.emit("join", username);

const form = document.getElementById("chat-form");
const input = document.getElementById("msg");
const messages = document.getElementById("messages");

// Escape HTML to prevent injection
function escapeHtml(unsafe) {
  return unsafe
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

// Keep track of colors per username
const userColors = {};
userColors[username] = userColor;

// Add message to chat
function addMessage(payload) {
  const div = document.createElement("div");

  if (payload.user === "System") {
    div.className = "message system";
    div.innerHTML = `<div class="meta">[${payload.time}] ${payload.user}</div>
                     <div class="text">${escapeHtml(payload.text)}</div>`;
  } else {
    // Assign a light color if user doesn't have one yet
    if (!userColors[payload.user]) {
      userColors[payload.user] = getLightColor();
    }

    const isMe = payload.user === username;
    div.className = "message user";
    div.style.backgroundColor = userColors[payload.user];
    div.style.alignSelf = isMe ? "flex-end" : "flex-start";
    div.innerHTML = `<div class="meta">[${payload.time}] ${escapeHtml(payload.user)}</div>
                     <div class="text">${escapeHtml(payload.text)}</div>`;
  }

  messages.appendChild(div);
  messages.scrollTop = messages.scrollHeight;
}

// Receive message from server
socket.on("message", (payload) => addMessage(payload));

// Send message
form.addEventListener("submit", (e) => {
  e.preventDefault();
  const text = input.value.trim();
  if (!text) return;
  socket.emit("chatMessage", text);
  input.value = "";
  input.focus();
});
