/**
 * Edge TTS PWA - Local Standalone Server & Proxy
 * 純 Node.js 內建模組 (免額外安裝 npm 套件)，提供靜態檔案伺服器與微軟語音代理
 */

const http = require('http');
const https = require('https');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const PORT = process.env.PORT || 3000;
const PUBLIC_DIR = __dirname;

const TRUSTED_TOKEN = '6A5AA1D4EAFF4E9FB37E23D68491D6F4';
const SEC_MS_GEC_VERSION = '1-143.0.3650.75';
const WIN_EPOCH = 11644473600;

// MIME 類型對照表
const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.ico': 'image/x-icon',
  '.mp3': 'audio/mpeg'
};

function getSecMsGec() {
  const nowUnix = Math.floor(Date.now() / 1000);
  let ticks = nowUnix + WIN_EPOCH;
  ticks -= (ticks % 300);
  ticks = BigInt(ticks) * 10000000n;
  const strToHash = `${ticks}${TRUSTED_TOKEN}`;
  return crypto.createHash('sha256').update(strToHash, 'ascii').digest('hex').toUpperCase();
}

function getMuid() {
  return crypto.randomBytes(16).toString('hex').toUpperCase();
}

function generateUUID() {
  return 'xxxxxxxxxxxx4xxxyxxxxxxxxxxxxxxx'.replace(/[xy]/g, function (c) {
    const r = (Math.random() * 16) | 0;
    const v = c === 'x' ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

function escapeXml(unsafe) {
  return unsafe.replace(/[<>&'"]/g, function (c) {
    switch (c) {
      case '<': return '&lt;';
      case '>': return '&gt;';
      case '&': return '&amp;';
      case '\'': return '&apos;';
      case '"': return '&quot;';
    }
  });
}

function formatRate(rate) {
  const percentage = Math.round((rate - 1.0) * 100);
  return percentage >= 0 ? `+${percentage}%` : `${percentage}%`;
}

function formatPitch(pitch) {
  return pitch >= 0 ? `+${pitch}Hz` : `${pitch}Hz`;
}

function formatVolume(volume) {
  const percentage = Math.round((volume - 100));
  return percentage >= 0 ? `+${percentage}%` : `${percentage}%`;
}

/**
 * 核心語音合成呼叫
 */
function requestEdgeTTS({ text, voiceShortName = 'zh-TW-HsiaoChenNeural', locale = 'zh-TW', rate = 1.0, pitch = 0, volume = 100 }) {
  return new Promise((resolve, reject) => {
    const connId = generateUUID();
    const requestId = generateUUID();
    const secMsGec = getSecMsGec();
    const queryPath = `/consumer/speech/synthesize/readaloud/edge/v1?TrustedClientToken=${TRUSTED_TOKEN}&ConnectionId=${connId}&Sec-MS-GEC=${secMsGec}&Sec-MS-GEC-Version=${SEC_MS_GEC_VERSION}`;
    const wsKey = crypto.randomBytes(16).toString('base64');

    const req = https.request({
      hostname: 'speech.platform.bing.com',
      port: 443,
      path: queryPath,
      method: 'GET',
      headers: {
        'Connection': 'Upgrade',
        'Upgrade': 'websocket',
        'Sec-WebSocket-Version': '13',
        'Sec-WebSocket-Key': wsKey,
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36 Edg/143.0.0.0',
        'Origin': 'chrome-extension://jdiccldimpdaibmpdkjnbmckianbfold',
        'Cookie': `muid=${getMuid()};`,
        'Pragma': 'no-cache',
        'Cache-Control': 'no-cache'
      }
    });

    const timeoutTimer = setTimeout(() => {
      req.destroy(new Error('Microsoft TTS Server connection timeout'));
    }, 25000);

    req.on('upgrade', (res, socket) => {
      clearTimeout(timeoutTimer);

      function sendFrame(textData) {
        const payload = Buffer.from(textData, 'utf8');
        const length = payload.length;
        let header;
        if (length < 126) {
          header = Buffer.from([0x81, 0x80 | length, 0, 0, 0, 0]);
        } else if (length < 65536) {
          header = Buffer.alloc(8);
          header[0] = 0x81;
          header[1] = 0x80 | 126;
          header.writeUInt16BE(length, 2);
        }
        socket.write(Buffer.concat([header, payload]));
      }

      const timestamp = new Date().toISOString();
      const configMessage =
        `X-Timestamp:${timestamp}\r\n` +
        `Content-Type:application/json; charset=utf-8\r\n` +
        `Path:speech.config\r\n\r\n` +
        JSON.stringify({
          context: {
            synthesis: {
              audio: {
                metadataoptions: {
                  sentenceBoundaryEnabled: 'false',
                  wordBoundaryEnabled: 'false'
                },
                outputFormat: 'audio-24khz-48kbitrate-mono-mp3'
              }
            }
          }
        });

      sendFrame(configMessage);

      const rateStr = formatRate(rate);
      const pitchStr = formatPitch(pitch);
      const volumeStr = formatVolume(volume);
      const escapedText = escapeXml(text);

      const ssmlBody =
        `<speak version='1.0' xmlns='http://www.w3.org/2001/10/synthesis' xml:lang='${locale}'>` +
          `<voice name='${voiceShortName}'>` +
            `<prosody pitch='${pitchStr}' rate='${rateStr}' volume='${volumeStr}'>` +
              `${escapedText}` +
            `</prosody>` +
          `</voice>` +
        `</speak>`;

      const ssmlMessage =
        `X-RequestId:${requestId}\r\n` +
        `Content-Type:application/ssml+xml\r\n` +
        `X-Timestamp:${timestamp}\r\n` +
        `Path:ssml\r\n\r\n` +
        ssmlBody;

      sendFrame(ssmlMessage);

      const audioBuffers = [];
      let incomingBuffer = Buffer.alloc(0);

      socket.on('data', (chunk) => {
        incomingBuffer = Buffer.concat([incomingBuffer, chunk]);

        while (incomingBuffer.length >= 2) {
          const firstByte = incomingBuffer[0];
          const secondByte = incomingBuffer[1];
          const opcode = firstByte & 0x0f;
          let payloadLength = secondByte & 0x7f;
          let headerLength = 2;

          if (payloadLength === 126) {
            if (incomingBuffer.length < 4) break;
            payloadLength = incomingBuffer.readUInt16BE(2);
            headerLength = 4;
          } else if (payloadLength === 127) {
            if (incomingBuffer.length < 10) break;
            payloadLength = Number(incomingBuffer.readBigUInt64BE(2));
            headerLength = 10;
          }

          if (incomingBuffer.length < headerLength + payloadLength) break;

          const payload = incomingBuffer.slice(headerLength, headerLength + payloadLength);
          incomingBuffer = incomingBuffer.slice(headerLength + payloadLength);

          if (opcode === 0x01) { // Text frame
            const textMsg = payload.toString('utf8');
            if (textMsg.includes('Path:turn.end')) {
              socket.end();
              const fullAudio = Buffer.concat(audioBuffers);
              if (fullAudio.length === 0) {
                return reject(new Error('未接收到音訊數據'));
              }
              return resolve(fullAudio);
            }
          } else if (opcode === 0x02) { // Binary frame
            if (payload.length > 2) {
              const binHeaderLen = payload.readUInt16BE(0);
              if (payload.length > 2 + binHeaderLen) {
                const audioData = payload.slice(2 + binHeaderLen);
                audioBuffers.push(audioData);
              }
            }
          } else if (opcode === 0x08) { // Close frame
            socket.end();
          }
        }
      });

      socket.on('error', (err) => {
        // Socket error handling
      });
    });

    req.on('response', (res) => {
      clearTimeout(timeoutTimer);
      reject(new Error(`微軟語音伺服器拒絕連線 (HTTP ${res.statusCode})`));
    });

    req.on('error', (err) => {
      clearTimeout(timeoutTimer);
      reject(err);
    });

    req.end();
  });
}

// 建立 HTTP 伺服器
const server = http.createServer(async (req, res) => {
  // CORS 標頭
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    res.writeHead(204);
    res.end();
    return;
  }

  const url = new URL(req.url, `http://${req.headers.host}`);

  // API 路由：語音合成代理
  if (url.pathname === '/api/tts' && req.method === 'POST') {
    let body = '';
    req.on('data', chunk => body += chunk);
    req.on('end', async () => {
      try {
        const payload = JSON.parse(body || '{}');
        const audioBuffer = await requestEdgeTTS(payload);

        res.writeHead(200, {
          'Content-Type': 'audio/mpeg',
          'Content-Length': audioBuffer.length,
          'Cache-Control': 'no-cache'
        });
        res.end(audioBuffer);
      } catch (err) {
        console.error('[TTS Error]', err.message);
        res.writeHead(500, { 'Content-Type': 'application/json; charset=utf-8' });
        res.end(JSON.stringify({ error: err.message }));
      }
    });
    return;
  }

  // 靜態檔案伺服
  let reqPath = url.pathname;
  if (reqPath === '/') reqPath = '/index.html';

  const safePath = path.normalize(path.join(PUBLIC_DIR, reqPath));
  if (!safePath.startsWith(PUBLIC_DIR)) {
    res.writeHead(403);
    res.end('403 Forbidden');
    return;
  }

  fs.stat(safePath, (err, stats) => {
    if (err || !stats.isFile()) {
      res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('404 Not Found');
      return;
    }

    const ext = path.extname(safePath).toLowerCase();
    const contentType = MIME_TYPES[ext] || 'application/octet-stream';

    res.writeHead(200, { 'Content-Type': contentType });
    fs.createReadStream(safePath).pipe(res);
  });
});

server.listen(PORT, () => {
  console.log('====================================================');
  console.log(`🎙️  Edge TTS PWA 伺服器已啟動！`);
  console.log(`🌐 本地網址: http://localhost:${PORT}`);
  console.log(`✨ 支援所有瀏覽器 (Chrome / Edge / Safari / Firefox)`);
  console.log('====================================================');
});
