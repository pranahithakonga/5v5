const express = require("express");
const app = express();
const http = require("http").createServer(app);
const io = require("socket.io")(http);

// Serve static files from 'public'
app.use(express.static("public"));

io.on("connection", (socket) => {
  console.log("A user connected:", socket.id);

  // Set username when client joins
  socket.on("join", (username) => {
    socket.username = username || "Anonymous";
    socket.broadcast.emit("message", {
      user: "System",
      text: `${socket.username} joined the chat`,
      time: new Date().toLocaleTimeString()
    });
  });

  // Handle chat messages
  socket.on("chatMessage", (text) => {
    const payload = {
      user: socket.username || "Anonymous",
      text: text,
      time: new Date().toLocaleTimeString()
    };
    io.emit("message", payload); // broadcast to everyone
  });

  // Disconnect
  socket.on("disconnect", () => {
    if (socket.username) {
      io.emit("message", {
        user: "System",
        text: `${socket.username} left the chat`,
        time: new Date().toLocaleTimeString()
      });
    }
  });
});

const PORT = process.env.PORT || 3000;
http.listen(PORT, () => console.log(`Server running at http://localhost:${PORT}`));
