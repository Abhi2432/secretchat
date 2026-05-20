const socket = io();

let currentRoom = "";

const homePage =
document.getElementById("homePage");

const roomPage =
document.getElementById("roomPage");

const chatPage =
document.getElementById("chatPage");

const chatInputBox =
document.getElementById("chatInputBox");

const messages =
document.getElementById("messages");

function createRoom(){

const code =
Math.floor(1000 + Math.random() * 9000);

currentRoom = code.toString();

document.getElementById("roomCode")
.innerText = currentRoom;

socket.emit("join-room", currentRoom);

homePage.classList.add("hidden");

roomPage.classList.remove("hidden");

}

function startChat(){

roomPage.classList.add("hidden");

chatPage.classList.remove("hidden");

chatInputBox.classList.remove("hidden");

addSystemMessage(
"Room Created • Waiting for Partner"
);

}

function openJoinModal(){

document.getElementById("joinModal")
.classList.remove("hidden");

}

function closeJoinModal(){

document.getElementById("joinModal")
.classList.add("hidden");

}

function joinRoomConfirm(){

const code =
document.getElementById("joinRoomInput").value;

if(code.trim()==="") return;

currentRoom = code;

socket.emit("join-room", currentRoom);

closeJoinModal();

homePage.classList.add("hidden");

chatPage.classList.remove("hidden");

chatInputBox.classList.remove("hidden");

addSystemMessage(
"Connected to Room : " + currentRoom
);

}

function copyRoomCode(){

navigator.clipboard.writeText(currentRoom);

alert("Room Code Copied");

}

function leaveChat(){

messages.innerHTML = "";

chatPage.classList.add("hidden");

roomPage.classList.add("hidden");

homePage.classList.remove("hidden");

currentRoom = "";

}

function closeChat(){

location.reload();

}

function openContacts(){

alert("Contacts Feature Coming Soon");

}

function sendMessage(){

const input =
document.getElementById("messageInput");

const msg = input.value.trim();

if(msg==="") return;

addMessage(msg,"you");

socket.emit("send-message",{
room:currentRoom,
message:msg
});

input.value="";

}

socket.on("receive-message",(data)=>{

if(data.type==="system"){

addSystemMessage(data.text);

}else{

addMessage(data.text,"partner");

}

});

function addMessage(text,type){

const div =
document.createElement("div");

div.classList.add("message");

div.classList.add(type);

div.innerText = text;

messages.appendChild(div);

scrollBottom();

}

function addSystemMessage(text){

const div =
document.createElement("div");

div.classList.add("message");

div.classList.add("system");

div.innerText = text;

messages.appendChild(div);

scrollBottom();

}

function scrollBottom(){

messages.scrollTop =
messages.scrollHeight;

}

document
.getElementById("messageInput")
.addEventListener("keydown",(e)=>{

if(e.key==="Enter"){

sendMessage();

}

});

document
.getElementById("messageInput")
.addEventListener("input",()=>{

socket.emit("typing");

});

socket.on("typing",()=>{

document.getElementById(
"typingIndicator"
).innerText = "Typing...";

clearTimeout(window.typingTimeout);

window.typingTimeout =
setTimeout(()=>{

document.getElementById(
"typingIndicator"
).innerText = "";

},1000);

});
