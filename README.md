# Edge TTS PWA 語音合成工作坊 🎙️

這是一個 **100% 純前端、免 API Key、支援 PWA 安裝** 的文字轉語音（Text-to-Speech）應用程式。透過瀏覽器直接連接微軟 Edge TTS 擬真神經網絡語音服務，產出高品質真人自然語音與 MP3 檔案。

---

## ✨ 核心特色

- **免 API 金鑰**：完全不需要申請或付費購買 LLM 或雲端服務 API Key。
- **極致擬真聲線**：內建微軟 Edge 官方神經網絡語音庫（包含台灣繁體中文「曉臻」、「雲哲」、「曉雨」、香港粵語、美英英語、日語、韓語等全球 100+ 種語言）。
- **豐富的自訂性**：支援篩選男女聲、自訂語速（0.5x ~ 2.0x）、音調（-50Hz ~ +50Hz 模擬年齡與音色）與音量。
- **PWA 支援**：可直接「安裝」至 Windows、macOS、iOS、Android 桌面作為獨立應用程式使用。
- **音訊下載與動態頻譜**：具備 Web Audio 即時動態波形頻譜、一鍵下載 MP3、歷史紀錄重播。
- **GitHub Pages 完美相容**：純靜態架構，上傳至 GitHub 即可一鍵免費上線。

---

## 🚀 如何部署至 GitHub Pages？

1. **在 GitHub 上建立一個新的公開儲存庫（Repository）**（例如命名為 `edge-tts-pwa`）。
2. 將本專案資料夾內的所有檔案上傳或 Push 至該儲存庫：
   ```bash
   git init
   git add .
   git commit -m "feat: initial commit for Edge TTS PWA"
   git branch -M main
   git remote add origin https://github.com/<您的GitHub帳號>/edge-tts-pwa.git
   git push -u origin main
   ```
3. 進入 GitHub 儲存庫的 **Settings** -> **Pages**。
4. 在 **Build and deployment** 下方的 **Branch** 選擇 `main`，資料夾選擇 `/ (root)`，點擊 **Save**。
5. 稍等約 1 分鐘，GitHub 就會產生專屬的 HTTPS 網址（例如 `https://<您的帳號>.github.io/edge-tts-pwa/`），立即可以在電腦和手機上打開使用並安裝成 PWA！

---

## 💻 本地快速啟動（支援所有瀏覽器）

若在本地電腦執行，專案內建極簡 0 相依性 Node.js 伺服器：

```bash
# 啟動伺服器
npm start
# 或直接執行
node server.js
```

啟動後請在瀏覽器開啟：`http://localhost:3000`

---

## 📁 專案檔案結構

```
edge-tts-pwa/
├── index.html          # 主頁面
├── manifest.json       # PWA 設定檔
├── sw.js               # Service Worker 離線快取
├── server.js           # 本地伺服器與跨瀏覽器代理 (0 外部套件)
├── package.json        # 專案資訊與啟動指令 (npm start)
├── css/
│   └── style.css       # 現代深色質感設計系統
├── js/
│   ├── voices.js       # 多國語言與台灣男女聲資料庫
│   ├── edge-tts.js     # 純前端 WebSocket / Proxy 雙引擎 TTS
│   └── app.js          # 主應用控制器、播放器與頻譜
├── icons/
│   └── icon.svg        # 應用程式向量圖示
└── README.md           # 專案說明與部署指南
```
