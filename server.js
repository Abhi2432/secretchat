const express = require("express");
const http = require("http");
const { Server } = require("socket.io");

const app = express();

const server = http.createServer(app);

const io = new Server(server);

app.use(express.static("public"));

io.on("connection", (socket) => {

    console.log("User Connected");

    socket.on("join-room", (room) => {

        socket.join(room);

        socket.room = room;

        socket.to(room).emit("receive-message", {
            type: "system",
            text: "Partner Joined Chat"
        });

    });

    socket.on("send-message", (data) => {

        socket.to(data.room).emit("receive-message", {
            type: "partner",
            text: data.message
        });

    });

    socket.on("typing", () => {

        socket.to(socket.room).emit("typing");

    });

});

server.listen(3000, () => {

    console.log("Server running on port 3000");

});
