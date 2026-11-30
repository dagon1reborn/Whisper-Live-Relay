const http = require("http");
const { URL } = require("url");
const { WebSocketServer, WebSocket } = require("ws");

const PORT = Number(process.env.PORT) || 8080;
const HEARTBEAT_INTERVAL_MS = 25000;

// Map of roomName -> Set<WebSocket>
const rooms = new Map();

function joinRoom(ws, roomName) {
  const target = (roomName || "default").trim() || "default";

  if (ws.room && rooms.has(ws.room)) {
    const oldSet = rooms.get(ws.room);
    oldSet.delete(ws);
    if (oldSet.size === 0) {
      rooms.delete(ws.room);
    }
  }

  if (!rooms.has(target)) {
    rooms.set(target, new Set());
  }
  rooms.get(target).add(ws);
  ws.room = target;
}

function leaveRoom(ws) {
  if (!ws.room || !rooms.has(ws.room)) return;
  const set = rooms.get(ws.room);
  set.delete(ws);
  if (set.size === 0) {
    rooms.delete(ws.room);
  }
  ws.room = null;
}

const server = http.createServer((req, res) => {
  if (req.url === "/health" || req.url === "/") {
    res.writeHead(200, { "Content-Type": "application/json" });
    res.end(
      JSON.stringify({
        status: "ok",
        rooms: rooms.size,
        clients: wss.clients.size,
      })
    );
    return;
  }
  res.writeHead(404, { "Content-Type": "text/plain" });
  res.end("Not Found");
});

const wss = new WebSocketServer({ server });

wss.on("connection", (ws, req) => {
  ws.isAlive = true;

  // Determine initial room from ?room=..., ?chamber=..., or URL path
  let initialRoom = "default";
  try {
    const parsed = new URL(req.url, `http://${req.headers.host || "localhost"}`);
    const paramRoom =
      parsed.searchParams.get("room") || parsed.searchParams.get("chamber");
    if (paramRoom) {
      initialRoom = paramRoom;
    } else {
      const pathRoom = parsed.pathname.replace(/^\/+|\/+$/g, "");
      if (pathRoom && pathRoom !== "ws") {
        initialRoom = pathRoom;
      }
    }
  } catch {
    initialRoom = "default";
  }

  joinRoom(ws, initialRoom);

  ws.on("pong", () => {
    ws.isAlive = true;
  });

  ws.on("message", (data, isBinary) => {
    // Support optional JSON { type: "join", room: "..." } control message
    if (!isBinary) {
      try {
        const msg = JSON.parse(data.toString());
        if (
          msg &&
          typeof msg === "object" &&
          msg.type === "join" &&
          (msg.room || msg.chamber)
        ) {
          joinRoom(ws, String(msg.room || msg.chamber));
          ws.send(JSON.stringify({ type: "joined", room: ws.room }));
          return;
        }
      } catch {
        // Not JSON or not a join command; relay as-is
      }
    }

    const peers = rooms.get(ws.room);
    if (!peers) return;

    for (const peer of peers) {
      if (peer !== ws && peer.readyState === WebSocket.OPEN) {
        peer.send(data, { binary: isBinary });
      }
    }
  });

  ws.on("close", () => {
    leaveRoom(ws);
  });

  ws.on("error", () => {
    leaveRoom(ws);
  });
});

// Keep-alive heartbeat to clean up dropped connections
const heartbeat = setInterval(() => {
  for (const ws of wss.clients) {
    if (ws.isAlive === false) {
      leaveRoom(ws);
      ws.terminate();
      continue;
    }
    ws.isAlive = false;
    ws.ping();
  }
}, HEARTBEAT_INTERVAL_MS);

wss.on("close", () => {
  clearInterval(heartbeat);
});

server.listen(PORT, "0.0.0.0", () => {
  console.log(`Relay server listening on port ${PORT}`);
});
