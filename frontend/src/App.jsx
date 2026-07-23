import { useEffect, useState } from "react";
import { io } from "socket.io-client";

import {
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer
} from "recharts";

import "./App.css";


const socket = io("http://localhost:5000");


function App(){

  const [data,setData] = useState({});
  const [history,setHistory] = useState([]);
  const [harmonics,setHarmonics] = useState([]);
  const [faultHistory,setFaultHistory] = useState([]);
  const [connected,setConnected] = useState(false);



useEffect(()=>{


  socket.on("connect",()=>{
    setConnected(true);
  });


  socket.on("disconnect",()=>{
    setConnected(false);
  });



  socket.on("faultData",(value)=>{


    setData(value);



    setFaultHistory(prev=>[
      {
        time:new Date().toLocaleTimeString(),
        rms:value.rms,
        peak:value.peak,
        thd:value.thd,
        status:value.status
      },
      ...prev
    ].slice(0,50));




    setHistory(prev=>[
      ...prev,
      {
        time:prev.length,
        rms:value.rms,
        thd:value.thd
      }
    ].slice(-30));




    setHarmonics([
      {
        name:"H1",
        value:value.h1
      },
      {
        name:"H3",
        value:value.h3
      },
      {
        name:"H5",
        value:value.h5
      },
      {
        name:"H7",
        value:value.h7
      }
    ]);



  });



return ()=>{

  socket.off("connect");
  socket.off("disconnect");
  socket.off("faultData");

};


},[]);





function downloadCSV(){


if(faultHistory.length===0)
{
  return;
}



const header =
"Time,RMS,Peak,THD,Status\n";



const rows =
faultHistory.map(row=>

`${row.time},${row.rms},${row.peak},${row.thd},${row.status}`

).join("\n");



const blob =
new Blob(
[
header+rows
],
{
type:"text/csv"
}
);



const url =
URL.createObjectURL(blob);



const link =
document.createElement("a");

link.href=url;

link.download="FaultSense_Data.csv";

link.click();



}






return(


<div className="container">



<h1>
FaultSense AI Dashboard
</h1>




<div className="connection">

{
connected?
"🟢 STM32 Connected":
"🔴 Disconnected"
}

</div>





<div className={`status ${data.status}`}>

{
data.status || "WAITING"
}

</div>






<button onClick={downloadCSV}>
Download CSV
</button>







<div className="cards">



<div className="card">

<h3>
RMS Current
</h3>

<p>
{data.rms || 0} A
</p>

</div>





<div className="card">

<h3>
Peak Current
</h3>

<p>
{data.peak || 0} A
</p>

</div>





<div className="card">

<h3>
THD
</h3>

<p>
{data.thd || 0} %
</p>

</div>



</div>






<h2>
Live RMS Monitoring
</h2>




<div className="chart">


<ResponsiveContainer width="100%" height="300">


<LineChart data={history}>


<CartesianGrid />


<XAxis dataKey="time"/>


<YAxis/>


<Tooltip/>



<Line
type="monotone"
dataKey="rms"
/>



</LineChart>



</ResponsiveContainer>


</div>







<h2>
FFT Harmonic Spectrum
</h2>




<div className="chart">


<ResponsiveContainer width="100%" height="300">


<BarChart data={harmonics}>


<CartesianGrid/>


<XAxis dataKey="name"/>


<YAxis/>


<Tooltip/>



<Bar
dataKey="value"
/>



</BarChart>


</ResponsiveContainer>


</div>









<h2>
Current Harmonics
</h2>



<table>


<thead>

<tr>

<th>H1</th>
<th>H3</th>
<th>H5</th>
<th>H7</th>

</tr>


</thead>



<tbody>

<tr>

<td>{data.h1}</td>

<td>{data.h3}</td>

<td>{data.h5}</td>

<td>{data.h7}</td>


</tr>


</tbody>


</table>







<h2>
Fault History
</h2>




<table>


<thead>

<tr>

<th>Time</th>
<th>RMS</th>
<th>Peak</th>
<th>THD</th>
<th>Status</th>


</tr>


</thead>





<tbody>


{
faultHistory.map((item,index)=>(


<tr key={index}>


<td>{item.time}</td>

<td>{item.rms}</td>

<td>{item.peak}</td>

<td>{item.thd}</td>

<td>{item.status}</td>


</tr>


))

}



</tbody>



</table>





</div>


)


}



export default App;