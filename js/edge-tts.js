/**
 * Edge TTS Client-Side Engine (微軟語音合成客戶端)
 * 支援：
 * 1. 純前端 WebSocket 直連 (動態 Sec-MS-GEC 數位簽章演算法，免 API Key)
 * 2. 伺服器代理模式 (若本地有執行 node server.js，自動無縫切換以避開非 Edge 瀏覽器之 UA 限制)
 */

class EdgeTTSClient {
  constructor() {
    this.TRUSTED_TOKEN = '6A5AA1D4EAFF4E9FB37E23D68491D6F4';
    this.WS_ENDPOINT = 'wss://speech.platform.bing.com/consumer/speech/synthesize/readaloud/edge/v1';
    this.SEC_MS_GEC_VERSION = '1-143.0.3650.75';
    this.WIN_EPOCH = 11644473600n;
  }

  /**
   * 產生隨機 UUID (32 字元 Hex)
   */
  generateUUID() {
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function (c) {
      const r = (Math.random() * 16) | 0;
      const v = c === 'x' ? r : (r & 0x3) | 0x8;
      return v.toString(16);
    }).replace(/-/g, '');
  }

  /**
   * 計算微軟要求的動態 Sec-MS-GEC 安全簽章 Token
   */
  async generateSecMsGec() {
    try {
      const nowUnixSeconds = BigInt(Math.floor(Date.now() / 1000));
      // 轉換為 Windows File Time (100 奈秒)
      let ticks = nowUnixSeconds + this.WIN_EPOCH;
      // 每 300 秒 (5分鐘) 向下取整
      ticks -= (ticks % 300n);
      ticks = ticks * 10000000n;
      const strToHash = `${ticks}${this.TRUSTED_TOKEN}`;

      const encoder = new TextEncoder();
      const data = encoder.encode(strToHash);
      const hashBuffer = await crypto.subtle.digest('SHA-256', data);
      const hashArray = Array.from(new Uint8Array(hashBuffer));
      return hashArray.map(b => b.toString(16).padStart(2, '0')).join('').toUpperCase();
    } catch (e) {
      console.warn('Crypto.subtle digest error:', e);
      return '';
    }
  }

  /**
   * 轉義 XML 特殊字元
   */
  escapeXml(unsafe) {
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

  /**
   * 格式化語速參數 (0.5 -> -50%, 1.0 -> +0%, 1.5 -> +50%, 2.0 -> +100%)
   */
  formatRate(rate) {
    const percentage = Math.round((rate - 1.0) * 100);
    return percentage >= 0 ? `+${percentage}%` : `${percentage}%`;
  }

  /**
   * 格式化音調參數 (-50Hz ~ +50Hz)
   */
  formatPitch(pitch) {
    return pitch >= 0 ? `+${pitch}Hz` : `${pitch}Hz`;
  }

  /**
   * 格式化音量參數 (0 ~ 100 -> -100% ~ +0%)
   */
  formatVolume(volume) {
    const percentage = Math.round((volume - 100));
    return percentage >= 0 ? `+${percentage}%` : `${percentage}%`;
  }

  /**
   * 嘗試使用本地代理伺服器 (/api/tts) 進行合成
   */
  async synthesizeViaProxy(options, onProgress) {
    onProgress({ status: 'connecting', message: '正在透過本地服務合成高品質音訊...' });
    const response = await fetch('/api/tts', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(options)
    });

    if (!response.ok) {
      const errJson = await response.json().catch(() => ({}));
      throw new Error(errJson.error || `伺服器回應錯誤 (Status: ${response.status})`);
    }

    onProgress({ status: 'completed', message: '語音合成完成！' });
    return await response.blob();
  }

  /**
   * 純前端 WebSocket 直連合成
   */
  async synthesizeViaWebSocket({
    text,
    voiceShortName,
    locale,
    rate,
    pitch,
    volume,
    onProgress
  }) {
    const connectionId = this.generateUUID();
    const requestId = this.generateUUID();
    const secMsGec = await this.generateSecMsGec();
    
    // 組合帶有最新簽章的微軟端點 URL
    const url = `${this.WS_ENDPOINT}?TrustedClientToken=${this.TRUSTED_TOKEN}&ConnectionId=${connectionId}&Sec-MS-GEC=${secMsGec}&Sec-MS-GEC-Version=${this.SEC_MS_GEC_VERSION}`;

    return new Promise((resolve, reject) => {
      let ws;
      try {
        ws = new WebSocket(url);
      } catch (err) {
        return reject(err);
      }

      ws.binaryType = 'arraybuffer';
      const audioChunks = [];
      let isSpeechConfigSent = false;
      let hasReceivedAudio = false;

      // 逾時保護 (25秒)
      const timeoutTimer = setTimeout(() => {
        if (ws.readyState === WebSocket.OPEN || ws.readyState === WebSocket.CONNECTING) {
          ws.close();
          reject(new Error('語音合成逾時，請檢查網路連線'));
        }
      }, 25000);

      ws.onopen = () => {
        onProgress({ status: 'connected', message: '已連線至微軟神經語音伺服器...' });

        // 1. 發送語音配置訊息 (speech.config)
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

        ws.send(configMessage);
        isSpeechConfigSent = true;

        // 2. 發送 SSML 合成請求 (ssml)
        const rateStr = this.formatRate(rate);
        const pitchStr = this.formatPitch(pitch);
        const volumeStr = this.formatVolume(volume);
        const escapedText = this.escapeXml(text);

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

        ws.send(ssmlMessage);
        onProgress({ status: 'synthesizing', message: '正在串流接收高品質語音...' });
      };

      ws.onmessage = (event) => {
        if (typeof event.data === 'string') {
          if (event.data.includes('Path:turn.end')) {
            clearTimeout(timeoutTimer);
            ws.close();

            if (audioChunks.length === 0) {
              reject(new Error('未接收到音訊數據，請嘗試更換語音'));
              return;
            }

            // 合併二進位區塊
            const totalLength = audioChunks.reduce((acc, chunk) => acc + chunk.byteLength, 0);
            const combinedBuffer = new Uint8Array(totalLength);
            let offset = 0;
            for (const chunk of audioChunks) {
              combinedBuffer.set(new Uint8Array(chunk), offset);
              offset += chunk.byteLength;
            }

            const audioBlob = new Blob([combinedBuffer], { type: 'audio/mp3' });
            onProgress({ status: 'completed', message: '語音合成完成！' });
            resolve(audioBlob);
          }
        } else if (event.data instanceof ArrayBuffer) {
          const buffer = event.data;
          if (buffer.byteLength > 2) {
            const dataView = new DataView(buffer);
            const headerLength = dataView.getUint16(0);

            if (buffer.byteLength > 2 + headerLength) {
              const audioData = buffer.slice(2 + headerLength);
              audioChunks.push(audioData);
              hasReceivedAudio = true;
              onProgress({ status: 'receiving', message: '正在傳輸語音資料...' });
            }
          }
        }
      };

      ws.onerror = (err) => {
        clearTimeout(timeoutTimer);
        console.warn('Edge TTS WebSocket Error:', err);
        reject(new Error('微軟語音伺服器連線中斷或受瀏覽器跨域限制'));
      };

      ws.onclose = (event) => {
        clearTimeout(timeoutTimer);
        if (!hasReceivedAudio && audioChunks.length === 0) {
          reject(new Error(`WebSocket 連線關閉 (Code: ${event.code})`));
        }
      };
    });
  }

  /**
   * 核心文字轉語音方法 (雙引擎自適應)
   * @param {Object} options 
   * @param {string} options.text 要轉換的文字
   * @param {string} options.voiceShortName 語音名稱 (例如 zh-TW-HsiaoChenNeural)
   * @param {string} options.locale 語系代碼 (例如 zh-TW)
   * @param {number} options.rate 語速 (0.5 ~ 2.0, 預設 1.0)
   * @param {number} options.pitch 音調 (-50 ~ 50, 預設 0)
   * @param {number} options.volume 音量 (0 ~ 100, 預設 100)
   * @param {Function} options.onProgress 進度回調函式
   * @returns {Promise<Blob>} 回傳 MP3 音訊 Blob
   */
  async synthesize(options) {
    const { text } = options;
    if (!text || !text.trim()) {
      throw new Error('請輸入要轉換的文字');
    }

    const onProgress = options.onProgress || (() => {});

    // 1. 若當前由本地 server.js (http://localhost 或 127.0.0.1) 提供服務，優先使用本地代理保證 100% 成功
    const isLocalhost = window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1';
    if (isLocalhost) {
      try {
        return await this.synthesizeViaProxy(options, onProgress);
      } catch (proxyErr) {
        console.warn('Proxy failed or not enabled, trying direct WebSocket:', proxyErr);
      }
    }

    // 2. 嘗試直連微軟 WebSocket (附帶最新 Sec-MS-GEC 憑證)
    try {
      return await this.synthesizeViaWebSocket(options);
    } catch (wsErr) {
      // 3. 若直連失敗且在 localhost，再嘗試一次 proxy
      if (!isLocalhost) {
        try {
          return await this.synthesizeViaProxy(options, onProgress);
        } catch (e) {
          // 兩者皆無法連線時，拋出清晰診斷訊息
          throw new Error('微軟伺服器拒絕直連 (403/CORS)。建議使用 Microsoft Edge 瀏覽器開啟，或在終端機執行 `node server.js` 啟動本地代理服務！');
        }
      }
      throw wsErr;
    }
  }
}

if (typeof window !== 'undefined') {
  window.EdgeTTSClient = EdgeTTSClient;
}
