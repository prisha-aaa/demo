const express = require('express');
const http = require('http');
const WebSocket = require('ws');

const app = express();
const server = http.createServer(app);
const wss = new WebSocket.Server({ server });

// Serve static files from public folder
app.use(express.static('public'));

let clients = {}; // connected peers

wss.on('connection', ws => {
  let id = null;

  ws.on('message', message => {
    const data = JSON.parse(message);

    // New user joins
    if(data.type === 'join') {
      id = data.id;
      clients[id] = ws;

      // Notify other users
      Object.keys(clients).forEach(clientId => {
        if(clientId != id) {
          clients[clientId].send(JSON.stringify({ type:'new-user', id }));
        }
      });
    }

    // Forward offer/answer/ice/mom messages
    if(['offer','answer','ice','mom'].includes(data.type)) {
      const target = clients[data.to];
      if(target) target.send(JSON.stringify(data));
    }
  });

  ws.on('close', () => {
    if(id) delete clients[id];
  });
});

server.listen(3000, () => console.log('Server running on http://localhost:3000'));
