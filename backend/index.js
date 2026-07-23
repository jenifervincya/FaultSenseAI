const express = require("express");
const http = require("http");
const { Server } = require("socket.io");
const cors = require("cors");
const { SerialPort } = require("serialport");
const { ReadlineParser } = require("@serialport/parser-readline");

const app = express();

app.use(cors());

const server = http.createServer(app);

const io = new Server(server, {
    cors: {
        origin: "*"
    }
});


// STM32 COM PORT
const port = new SerialPort({
    path: "COM5",
    baudRate: 115200
});


// Read line by line
const parser = port.pipe(
    new ReadlineParser({
        delimiter: "\r\n"
    })
);


// Receive STM32 data
parser.on("data", (line)=>{

    console.log("STM32:", line);


    /*
    Example:
    STM32:
    27.2,28.9,0.14,0.465,0.0004,0.0003,0.0004,FAULT
    */


    const data = line.replace("STM32: ","").split(",");


    if(data.length >= 8)
    {

        const jsonData = {

            rms: Number(data[0]),
            peak: Number(data[1]),
            thd: Number(data[2]),

            h1: Number(data[3]),
            h3: Number(data[4]),
            h5: Number(data[5]),
            h7: Number(data[6]),

            status:data[7]

        };


        // send to webpage
        io.emit(
            "faultData",
            jsonData
        );
    }

});



io.on("connection",(socket)=>{

    console.log("Dashboard connected");

});



server.listen(5000,()=>{

    console.log(
        "Backend running on port 5000"
    );

});