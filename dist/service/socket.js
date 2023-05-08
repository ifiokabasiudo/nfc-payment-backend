"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const socket_io_1 = require("socket.io");
const application_1 = require("../constant/application");
const port = application_1.constants.PORT || 4000;
const io = new socket_io_1.Server(port);
io.on("connection", (socket) => {
    console.log('connected');
    // send a message to the client
    socket.emit("hello from server", 1, "2", { 3: Buffer.from([4]) });
    // receive a message from the client
    socket.on("hello from client", (...args) => {
        console.log(args);
    });
});
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoic29ja2V0LmpzIiwic291cmNlUm9vdCI6Ii4vc3JjLyIsInNvdXJjZXMiOlsic2VydmljZS9zb2NrZXQudHMiXSwibmFtZXMiOltdLCJtYXBwaW5ncyI6Ijs7QUFFQSx5Q0FBbUM7QUFDbkMseURBQWlFO0FBQ2pFLE1BQU0sSUFBSSxHQUFPLHVCQUFTLENBQUMsSUFBSSxJQUFJLElBQUksQ0FBQztBQUN4QyxNQUFNLEVBQUUsR0FBRyxJQUFJLGtCQUFNLENBQUMsSUFBSSxDQUFDLENBQUM7QUFFNUIsRUFBRSxDQUFDLEVBQUUsQ0FBQyxZQUFZLEVBQUUsQ0FBQyxNQUFNLEVBQUUsRUFBRTtJQUMzQixPQUFPLENBQUMsR0FBRyxDQUFDLFdBQVcsQ0FBQyxDQUFBO0lBRTFCLCtCQUErQjtJQUMvQixNQUFNLENBQUMsSUFBSSxDQUFDLG1CQUFtQixFQUFFLENBQUMsRUFBRSxHQUFHLEVBQUUsRUFBRSxDQUFDLEVBQUUsTUFBTSxDQUFDLElBQUksQ0FBQyxDQUFDLENBQUMsQ0FBQyxDQUFDLEVBQUUsQ0FBQyxDQUFDO0lBRWxFLG9DQUFvQztJQUNwQyxNQUFNLENBQUMsRUFBRSxDQUFDLG1CQUFtQixFQUFFLENBQUMsR0FBRyxJQUFJLEVBQUUsRUFBRTtRQUN6QyxPQUFPLENBQUMsR0FBRyxDQUFDLElBQUksQ0FBQyxDQUFBO0lBQ25CLENBQUMsQ0FBQyxDQUFDO0FBQ0wsQ0FBQyxDQUFDLENBQUMifQ==