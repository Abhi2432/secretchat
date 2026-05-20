const express = require("express");
const http = require("http");
const { Server } = require("socket.io");

const app = express();

app.use(express.static("public"));

const server = http.createServer(app);

const io = new Server(server);

const rooms = {};
const users = {};

io.on("connection", (socket) => {

    console.log("User Connected");

    socket.on("joinRoom", ({ room, username }) => {

        socket.join(room);

        socket.room = room;
        socket.username = username;

        if (!rooms[room]) {
            rooms[room] = [];
        }

        users[socket.id] = {
            username,
            room
        };

        socket.emit("oldMessages", rooms[room]);

        socket.to(room).emit("userJoined", {
            username
        });

        io.to(room).emit("onlineUsers", Object.values(users)
            .filter(user => user.room === room)
            .map(user => user.username)
        );

    });

    socket.on("sendMessage", (data) => {

        const msgData = {
            username: socket.username,
            message: data.message,
            time: new Date().toLocaleTimeString()
        };

        rooms[socket.room].push(msgData);

        io.to(socket.room).emit("receiveMessage", msgData);

    });

    socket.on("typing", () => {

        socket.to(socket.room).emit("typing", {
            username: socket.username
        });

    });

    socket.on("disconnect", () => {

        if (socket.room) {

            socket.to(socket.room).emit("userLeft", {
                username: socket.username,
                lastSeen: new Date().toLocaleTimeString()
            });

            delete users[socket.id];

            io.to(socket.room).emit("onlineUsers", Object.values(users)
                .filter(user => user.room === socket.room)
                .map(user => user.username)
            );
        }

        console.log("User Disconnected");

    });

});

server.listen(3000, () => {
    console.log("Server running on port 3000");
});
