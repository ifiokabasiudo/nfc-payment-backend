

import { Server } from "socket.io";
import { constants as APP_CONST } from "../constant/application";
const port:any = APP_CONST.PORT || 4000;
const io = new Server(port);

io.on("connection", (socket) => {
    console.log('connected')

  // send a message to the client
  socket.emit("hello from server", 1, "2", { 3: Buffer.from([4]) });

  // receive a message from the client
  socket.on("hello from client", (...args) => {
    console.log(args)
  });
});