const express = require("express");
const cors = require("cors");
const http = require("http");
const { Server } = require("socket.io");
const { SerialPort } = require("serialport");
const { ReadlineParser } = require("@serialport/parser-readline");


const app = express();

app.use(cors());


const server = http.createServer(app);


const io = new Server(server, {
    cors:{
        origin:"*"
    }
});


// CHANGE THIS TO YOUR STM32 COM PORT
const port = new SerialPort({

    path:"COM5",
    baudRate:115200

});


const parser = port.pipe(
    new ReadlineParser({
        delimiter:"\r\n"
    })
);



parser.on("data",(line)=>{

    console.log("STM32:", line);


    let values = line.split(",");


    if(values.length >= 8)
    {

        let sensorData = {

            rms: values[0],
            peak: values[1],
            thd: values[2],
            h1: values[3],
            h3: values[4],
            h5: values[5],
            h7: values[6],
            status: values[7]

        };


        io.emit(
            "faultData",
            sensorData
        );

    }

});



app.get("/",(req,res)=>{

    res.send("FaultSense AI Backend Running");

});



server.listen(5000,()=>{

    console.log(
        "Server running at port 5000"
    );

});