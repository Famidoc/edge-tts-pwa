/**
 * Edge TTS Client-Side Engine (純前端微軟語音合成客戶端)
 * 使用 WebSocket 直連微軟 Read Aloud 語音端點，免 API Key 產生高品質 MP3 音訊。
 */

class EdgeTTSClient {
  constructor() {
    this.TRUSTED_TOKEN = '6A5AA1D4EAFF4E9FB37E23D68491D6F4';
    this.WS_ENDPOINT = 'wss://speech.platform.bing.com/consumer/speech/synthesize/readaloud/edge/v1';
  }

  /**
   * 產生隨機 UUID
   */
  generateUUID() {
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function (c) {
      const r = (Math.random() * 16) | 0;
      const v = c === 'x' ? r : (r & 0x3) | 0x8;
      return v.toString(16);
    }).replace(/-/g, '');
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
   * 核心文字轉語音方法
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
  async synthesize({
    text,
    voiceShortName = 'zh-TW-HsiaoChenNeural',
    locale = 'zh-TW',
    rate = 1.0,
    pitch = 0,
    volume = 100,
    onProgress = () => {}
  }) {
    if (!text || !text.trim()) {
      throw new Error('請輸入要轉換的文字');
    }

    const connectionId = this.generateUUID();
    const requestId = this.generateUUID();
    const url = `${this.WS_ENDPOINT}?TrustedClientToken=${this.TRUSTED_TOKEN}&ConnectionId=${connectionId}`;

    return new Promise((resolve, reject) => {
      const ws = new WebSocket(url);
      ws.binaryType = 'arraybuffer';

      const audioChunks = [];
      let isSpeechConfigSent = false;
      let hasReceivedAudio = false;

      // 設定逾時保護 (30秒)
      const timeoutTimer = setTimeout(() => {
        if (ws.readyState === WebSocket.OPEN || ws.readyState === WebSocket.CONNECTING) {
          ws.close();
          reject(new Error('語音合成逾時，請檢查網路連線後重試'));
        }
      }, 30000);

      ws.onopen = () => {
        onProgress({ status: 'connected', message: '已連接微軟語音伺服器...' });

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
        onProgress({ status: 'synthesizing', message: '正在合成自然語音串流...' });
      };

      ws.onmessage = (event) => {
        if (typeof event.data === 'string') {
          // 文字訊息控制指令
          if (event.data.includes('Path:turn.end')) {
            clearTimeout(timeoutTimer);
            ws.close();

            if (audioChunks.length === 0) {
              reject(new Error('未接收到音訊數據，請嘗試更換語音或縮短文字長度'));
              return;
            }

            // 合併所有二進位音訊區塊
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
          // 二進位音訊數據區塊 (微軟 Edge 格式：前2字節為標頭長度)
          const buffer = event.data;
          if (buffer.byteLength > 2) {
            const dataView = new DataView(buffer);
            const headerLength = dataView.getUint16(0);

            if (buffer.byteLength > 2 + headerLength) {
              const audioData = buffer.slice(2 + headerLength);
              audioChunks.push(audioData);
              hasReceivedAudio = true;
              onProgress({ status: 'receiving', message: '接收語音數據中...' });
            }
          }
        }
      };

      ws.onerror = (err) => {
        clearTimeout(timeoutTimer);
        console.error('Edge TTS WebSocket Error:', err);
        reject(new Error('連線微軟語音伺服器時發生錯誤，請檢查網路。'));
      };

      ws.onclose = (event) => {
        clearTimeout(timeoutTimer);
        if (!hasReceivedAudio && audioChunks.length === 0) {
          // 若異常關閉且無音訊
          reject(new Error(`WebSocket 連線關閉 (Code: ${event.code})`));
        }
      };
    });
  }
}

if (typeof window !== 'undefined') {
  window.EdgeTTSClient = EdgeTTSClient;
}
