const socket = io();

const createBtn = document.getElementById("createBtn");
const joinBtn = document.getElementById("joinBtn");

const homeScreen = document.getElementById("homeScreen");
const chatScreen = document.getElementById("chatScreen");

const roomCodeText = document.getElementById("roomCode");
const messages = document.getElementById("messages");

const messageInput = document.getElementById("messageInput");
const sendBtn = document.getElementById("sendBtn");

const typingText = document.getElementById("typingText");
const onlineUsers = document.getElementById("onlineUsers");

const leaveBtn = document.getElementById("leaveBtn");

let room = "";
let username = "";

function generateRoomCode() {
    return Math.floor(1000 + Math.random() * 9000).toString();
}

createBtn.onclick = () => {

    username = prompt("Enter Your Name");

    if (!username) return;

    room = generateRoomCode();

    alert("Your Room Code: " + room);

    socket.emit("joinRoom", {
        room,
        username
    });

    homeScreen.style.display = "none";
    chatScreen.style.display = "flex";

    roomCodeText.innerText = room;
};

joinBtn.onclick = () => {

    username = prompt("Enter Your Name");

    if (!username) return;

    const enteredRoom = prompt("Enter Room Code");

    if (!enteredRoom) return;

    room = enteredRoom;

    socket.emit("joinRoom", {
        room,
        username
    });

    homeScreen.style.display = "none";
    chatScreen.style.display = "flex";

    roomCodeText.innerText = room;
};

sendBtn.onclick = sendMessage;

messageInput.addEventListener("keypress", (e) => {

    socket.emit("typing");

    if (e.key === "Enter") {
        sendMessage();
    }
});

function sendMessage() {

    const message = messageInput.value.trim();

    if (message === "") return;

    socket.emit("sendMessage", {
        room,
        message
    });

    messageInput.value = "";
}

socket.on("receiveMessage", (data) => {

    const div = document.createElement("div");

    div.classList.add("message");

    if (data.username === username) {
        div.classList.add("myMessage");
    } else {
        div.classList.add("otherMessage");
    }

    div.innerHTML = `
        <small>${data.username}</small>
        <p>${data.message}</p>
        <span>${data.time}</span>
    `;

    messages.appendChild(div);

    messages.scrollTop = messages.scrollHeight;
});

socket.on("typing", (data) => {

    typingText.innerText = `${data.username} is typing...`;

    setTimeout(() => {
        typingText.innerText = "";
    }, 2000);
});

socket.on("onlineUsers", (users) => {

    onlineUsers.innerText = "Online: " + users.join(", ");
});

socket.on("userJoined", (data) => {

    const div = document.createElement("div");

    div.classList.add("systemMessage");

    div.innerText = `${data.username} joined the chat`;

    messages.appendChild(div);
});

socket.on("userLeft", (data) => {

    const div = document.createElement("div");

    div.classList.add("systemMessage");

    div.innerText =
        `${data.username} left chat • Last seen ${data.lastSeen}`;

    messages.appendChild(div);
});

socket.on("oldMessages", (oldMsgs) => {

    messages.innerHTML = "";

    oldMsgs.forEach((data) => {

        const div = document.createElement("div");

        div.classList.add("message");

        if (data.username === username) {
            div.classList.add("myMessage");
        } else {
            div.classList.add("otherMessage");
        }

        div.innerHTML = `
            <small>${data.username}</small>
            <p>${data.message}</p>
            <span>${data.time}</span>
        `;

        messages.appendChild(div);
    });

    messages.scrollTop = messages.scrollHeight;
});

leaveBtn.onclick = () => {

    location.reload();
};
