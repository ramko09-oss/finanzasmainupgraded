import { createServer } from 'node:http';
import { attachRealtime } from './realtime.js';
const server=createServer((req,res)=>{res.writeHead(200,{'Content-Type':'text/plain'});res.end('Servidor local de laboratorio SIDAA');});
const realtime=attachRealtime(server,{lab:true});
const port=Number(process.env.WS_PORT||3003);
server.listen(port,'127.0.0.1',()=>console.log(`WebSocket local: ws://127.0.0.1:${port}/ws`));
const close=()=>{realtime.close();server.close();};
process.on('SIGINT',close);process.on('SIGTERM',close);
