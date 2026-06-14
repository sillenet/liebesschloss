const http = require("node:http");
const fs = require("node:fs/promises");
const path = require("node:path");

const root = __dirname;
const dataFile = path.join(root, "locks-data.json");
const port = Number(process.env.PORT || 8080);
const host = process.env.HOST || "0.0.0.0";

const mimeTypes = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".gif": "image/gif",
  ".svg": "image/svg+xml"
};

async function readStore() {
  try {
    return JSON.parse(await fs.readFile(dataFile, "utf8"));
  } catch (error) {
    return {};
  }
}

async function writeStore(store) {
  await fs.writeFile(dataFile, JSON.stringify(store, null, 2));
}

function sendJson(response, status, payload) {
  response.writeHead(status, {
    "content-type": "application/json; charset=utf-8",
    "access-control-allow-origin": "*",
    "access-control-allow-methods": "GET, POST, OPTIONS",
    "access-control-allow-headers": "content-type"
  });
  response.end(JSON.stringify(payload));
}

function readBody(request) {
  return new Promise((resolve, reject) => {
    let body = "";
    request.on("data", (chunk) => {
      body += chunk;
      if (body.length > 1024 * 64) {
        request.destroy();
        reject(new Error("Body too large"));
      }
    });
    request.on("end", () => resolve(body));
    request.on("error", reject);
  });
}

function cleanPlace(value) {
  return String(value || "demo-qr").replace(/[^a-z0-9_-]/gi, "").slice(0, 48) || "demo-qr";
}

function cleanLock(lock) {
  const names = Array.isArray(lock.names) ? lock.names : [];
  return {
    x: Number(lock.x) || 0,
    y: Number(lock.y) || 0,
    tilt: Number(lock.tilt) || 0,
    color: String(lock.color || "gold").slice(0, 24),
    shape: String(lock.shape || "classic").slice(0, 24),
    names: [
      String(names[0] || "Du").slice(0, 16),
      String(names[1] || "Ich").slice(0, 16)
    ],
    createdAt: new Date().toISOString()
  };
}

async function handleApi(request, response, url) {
  const place = cleanPlace(url.searchParams.get("place"));
  const store = await readStore();
  store[place] ||= [];

  if (request.method === "OPTIONS") {
    sendJson(response, 204, {});
    return;
  }

  if (request.method === "GET") {
    sendJson(response, 200, { place, locks: store[place] });
    return;
  }

  if (request.method === "POST") {
    const payload = JSON.parse(await readBody(request) || "{}");
    const lock = cleanLock(payload.lock || payload);
    store[place].push(lock);
    await writeStore(store);
    sendJson(response, 201, { place, lock, locks: store[place] });
    return;
  }

  sendJson(response, 405, { error: "Method not allowed" });
}

async function serveFile(request, response, url) {
  const requested = url.pathname === "/" ? "/index.html" : decodeURIComponent(url.pathname);
  const filePath = path.normalize(path.join(root, requested));

  if (!filePath.startsWith(root)) {
    response.writeHead(403);
    response.end("Forbidden");
    return;
  }

  try {
    const file = await fs.readFile(filePath);
    const ext = path.extname(filePath).toLowerCase();
    response.writeHead(200, {
      "content-type": mimeTypes[ext] || "application/octet-stream",
      "cache-control": "no-store"
    });
    response.end(file);
  } catch (error) {
    response.writeHead(404);
    response.end("Not found");
  }
}

const server = http.createServer(async (request, response) => {
  try {
    const url = new URL(request.url, `http://${request.headers.host}`);
    if (url.pathname === "/api/locks") {
      await handleApi(request, response, url);
    } else {
      await serveFile(request, response, url);
    }
  } catch (error) {
    sendJson(response, 500, { error: "Server error" });
  }
});

server.on("error", (error) => {
  console.error(`Server konnte nicht starten: ${error.message}`);
  console.error("Versuche bei Bedarf einen anderen Port, z.B. PORT=8090 npm start");
  process.exit(1);
});

server.listen(port, host, () => {
  console.log(`Liebesschloss-App: http://localhost:${port}/index.html?place=demo-qr`);
});
