const express = require('express');
const net = require('net');
const app = express();

// Store active SSE client connections
let clients = [];

// SSE endpoint for frontend (e.g. at http://localhost:3000/events)
app.get('/events', (req, res) => {
  // Set necessary headers for SSE
  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection', 'keep-alive');
  res.flushHeaders(); // flush the headers

  // Keep this client open
  clients.push(res);
  console.log('SSE client connected, total:', clients.length);

  // When client disconnects, remove it
  req.on('close', () => {
    clients = clients.filter(c => c !== res);
    console.log('SSE client disconnected, total:', clients.length);
  });
});

// (Optional) serve static files for your frontend, if needed
 app.use(express.static('public'));

// Start HTTP server for SSE on port 3000
const HTTP_PORT = 3000;
app.listen(HTTP_PORT, () => {
  console.log(`HTTP/SSE server listening on port ${HTTP_PORT}`);
});

// Create raw TCP server on port 4000 to receive SIM808 data
const TCP_PORT = 4000;
const tcpServer = net.createServer((socket) => {
  console.log('SIM808 connected via TCP');

  // Set a 10-second timeout for inactivity
  socket.setTimeout(30000); // 10 seconds in milliseconds

  // Handle timeout event
  socket.on('timeout', () => {
    console.log('TCP connection timed out due to inactivity');
    socket.end(); // Close the connection
  });

  socket.on('data', (data) => {
    // Assume data is a complete JSON string from STM32
    const text = data.toString().trim();
    try {
      const json = JSON.parse(text);           // parse incoming JSON
      const payload = JSON.stringify(json);    // prepare string
      console.log('Received JSON from SIM808:', payload);

      // Broadcast to all SSE clients
      clients.forEach(client => {
        client.write(`data: ${payload}\n\n`);
      });
    } catch(err) {
      console.error('Error parsing JSON from SIM808:', err, text);
    }
  });

  socket.on('end', () => {
    console.log('SIM808 TCP connection closed');
  });
});

// Start TCP server for SIM808 on port 4000
tcpServer.listen(TCP_PORT, () => {
  console.log(`TCP server listening on port ${TCP_PORT}`);
});
