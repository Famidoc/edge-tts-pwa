/**
 * Edge TTS PWA - Main Application Controller
 */

document.addEventListener('DOMContentLoaded', () => {
  // DOM Elements
  const languageFilter = document.getElementById('languageFilter');
  const genderFilters = document.querySelectorAll('.pill-btn[data-gender]');
  const voiceSearch = document.getElementById('voiceSearch');
  const voiceListBox = document.getElementById('voiceListBox');
  const selectedVoiceBadge = document.getElementById('selectedVoiceBadge');

  const rateSlider = document.getElementById('rateSlider');
  const rateValue = document.getElementById('rateValue');
  const pitchSlider = document.getElementById('pitchSlider');
  const pitchValue = document.getElementById('pitchValue');
  const volumeSlider = document.getElementById('volumeSlider');
  const volumeValue = document.getElementById('volumeValue');

  const textInput = document.getElementById('textInput');
  const charCount = document.getElementById('charCount');
  const btnClear = document.getElementById('btnClear');
  const btnPaste = document.getElementById('btnPaste');
  const sampleChips = document.querySelectorAll('.chip[data-sample]');

  const btnSynthesize = document.getElementById('btnSynthesize');
  const btnDownload = document.getElementById('btnDownload');
  const spinner = document.getElementById('spinner');
  const statusBanner = document.getElementById('statusBanner');
  const statusMessage = document.getElementById('statusMessage');

  const audioElement = document.getElementById('audioElement');
  const btnPlayPause = document.getElementById('btnPlayPause');
  const playIcon = document.getElementById('playIcon');
  const pauseIcon = document.getElementById('pauseIcon');
  const progressBarBg = document.getElementById('progressBarBg');
  const progressBarFill = document.getElementById('progressBarFill');
  const currentTimeDisplay = document.getElementById('currentTimeDisplay');
  const durationDisplay = document.getElementById('durationDisplay');
  const waveformCanvas = document.getElementById('waveformCanvas');

  const historyList = document.getElementById('historyList');
  const btnClearHistory = document.getElementById('btnClearHistory');
  const btnInstallPwa = document.getElementById('btnInstallPwa');

  // Application State
  const ttsClient = new EdgeTTSClient();
  let voices = window.EDGE_VOICES || [];
  let selectedVoice = voices.find(v => v.ShortName === 'zh-TW-HsiaoChenNeural') || voices[0];
  let currentGenderFilter = 'all';
  let currentAudioBlob = null;
  let currentAudioUrl = null;
  let audioContext = null;
  let analyser = null;
  let sourceNode = null;
  let animationId = null;
  let deferredPrompt = null;
  let historyData = [];

  // Sample Texts Dictionary
  const SAMPLES = {
    news: '各位聽眾朋友大家好，歡迎收聽今日重點新聞摘要。今天全台各地天氣晴朗穩定，白天氣溫舒適宜人。',
    dialogue: '嗨！好久不見，最近工作還順利嗎？這週末要不要一起去喝杯咖啡聊聊？',
    story: '在遙遠的銀河邊緣，有一顆閃爍著微光的藍色行星，那裡藏著一段被時間遺忘的古老傳說。',
    english: 'Hello and welcome! This is an ultra-natural text-to-speech demonstration powered entirely in your browser.'
  };

  // ==========================================
  // 1. Voice Filtering & Selection
  // ==========================================
  function initLanguageDropdown() {
    const languages = [
      { code: 'all', name: '全部語言與地區' },
      { code: 'zh-TW', name: '繁體中文 (台灣)' },
      { code: 'zh-HK', name: '粵語 (香港)' },
      { code: 'zh-CN', name: '普通話 (大陸)' },
      { code: 'en-US', name: 'English (US)' },
      { code: 'en-GB', name: 'English (UK)' },
      { code: 'ja-JP', name: '日本語 (Japanese)' },
      { code: 'ko-KR', name: '한국어 (Korean)' },
      { code: 'fr-FR', name: 'Français (French)' },
      { code: 'de-DE', name: 'Deutsch (German)' },
      { code: 'es-ES', name: 'Español (Spanish)' },
      { code: 'vi-VN', name: 'Tiếng Việt (Vietnamese)' },
      { code: 'th-TH', name: 'ไทย (Thai)' }
    ];

    languageFilter.innerHTML = languages.map(l => `<option value="${l.code}">${l.name}</option>`).join('');
  }

  function renderVoiceList() {
    const lang = languageFilter.value;
    const search = voiceSearch.value.trim().toLowerCase();

    const filtered = voices.filter(v => {
      const matchLang = lang === 'all' || v.Locale.startsWith(lang);
      const matchGender = currentGenderFilter === 'all' || v.Gender.toLowerCase() === currentGenderFilter;
      const matchSearch = !search || 
        v.DisplayName.toLowerCase().includes(search) || 
        v.ShortName.toLowerCase().includes(search) || 
        v.LanguageName.toLowerCase().includes(search) ||
        v.Style.toLowerCase().includes(search);
      return matchLang && matchGender && matchSearch;
    });

    if (filtered.length === 0) {
      voiceListBox.innerHTML = '<div class="empty-state">查無相符的語音角色</div>';
      return;
    }

    voiceListBox.innerHTML = filtered.map(v => {
      const isSelected = selectedVoice && selectedVoice.ShortName === v.ShortName;
      const genderTag = v.Gender === 'Female' 
        ? '<span class="tag female">女聲</span>' 
        : '<span class="tag male">男聲</span>';
      return `
        <div class="voice-item ${isSelected ? 'selected' : ''}" data-shortname="${v.ShortName}">
          <div class="voice-info">
            <span class="voice-name">${v.DisplayName}</span>
            <span class="voice-desc">${v.LanguageName} • ${v.Style}</span>
          </div>
          <div class="voice-tags">
            ${genderTag}
          </div>
        </div>
      `;
    }).join('');

    // 綁定點擊事件
    document.querySelectorAll('.voice-item').forEach(item => {
      item.addEventListener('click', () => {
        const shortName = item.getAttribute('data-shortname');
        const voice = voices.find(v => v.ShortName === shortName);
        if (voice) {
          selectedVoice = voice;
          updateSelectedVoiceUI();
          renderVoiceList();
        }
      });
    });
  }

  function updateSelectedVoiceUI() {
    if (selectedVoice) {
      selectedVoiceBadge.textContent = `${selectedVoice.DisplayName} (${selectedVoice.Gender === 'Female' ? '女' : '男'})`;
    }
  }

  // ==========================================
  // 2. Audio Sliders
  // ==========================================
  rateSlider.addEventListener('input', (e) => {
    rateValue.textContent = `${parseFloat(e.target.value).toFixed(1)}x`;
  });

  pitchSlider.addEventListener('input', (e) => {
    const val = parseInt(e.target.value, 10);
    pitchValue.textContent = val >= 0 ? `+${val}Hz` : `${val}Hz`;
  });

  volumeSlider.addEventListener('input', (e) => {
    volumeValue.textContent = `${e.target.value}%`;
  });

  // ==========================================
  // 3. Text Editor Toolbar
  // ==========================================
  textInput.addEventListener('input', () => {
    charCount.textContent = textInput.value.length;
  });

  btnClear.addEventListener('click', () => {
    textInput.value = '';
    charCount.textContent = '0';
    textInput.focus();
  });

  btnPaste.addEventListener('click', async () => {
    try {
      const text = await navigator.clipboard.readText();
      if (text) {
        textInput.value = text;
        charCount.textContent = text.length;
        showStatus('已貼上剪貼簿內容', 'info');
      }
    } catch (err) {
      showStatus('無法讀取剪貼簿，請手動 Ctrl+V 貼上', 'error');
    }
  });

  sampleChips.forEach(chip => {
    chip.addEventListener('click', () => {
      const sampleKey = chip.getAttribute('data-sample');
      if (SAMPLES[sampleKey]) {
        textInput.value = SAMPLES[sampleKey];
        charCount.textContent = textInput.value.length;
        if (sampleKey === 'english') {
          // 自動切換到英文
          const engVoice = voices.find(v => v.ShortName.startsWith('en-US'));
          if (engVoice) {
            selectedVoice = engVoice;
            languageFilter.value = 'en-US';
            renderVoiceList();
            updateSelectedVoiceUI();
          }
        }
      }
    });
  });

  // ==========================================
  // 4. Edge TTS Synthesis Core
  // ==========================================
  btnSynthesize.addEventListener('click', async () => {
    const text = textInput.value.trim();
    if (!text) {
      showStatus('請先輸入文字內容！', 'error');
      textInput.focus();
      return;
    }

    setLoading(true);
    showStatus('連線微軟 Edge TTS 服務中...', 'info');

    try {
      const blob = await ttsClient.synthesize({
        text,
        voiceShortName: selectedVoice.ShortName,
        locale: selectedVoice.Locale,
        rate: parseFloat(rateSlider.value),
        pitch: parseInt(pitchSlider.value, 10),
        volume: parseInt(volumeSlider.value, 10),
        onProgress: (info) => {
          showStatus(info.message, 'info');
        }
      });

      currentAudioBlob = blob;
      if (currentAudioUrl) {
        URL.revokeObjectURL(currentAudioUrl);
      }
      currentAudioUrl = URL.createObjectURL(blob);

      audioElement.src = currentAudioUrl;
      btnDownload.disabled = false;
      showStatus('語音合成成功！已開始播放', 'success');

      // 自動播放
      initAudioVisualizer();
      audioElement.play().catch(e => console.log('Auto-play prevented:', e));

      // 加入歷史紀錄
      addToHistory({
        text,
        voice: selectedVoice,
        rate: rateSlider.value,
        timestamp: new Date().toLocaleTimeString(),
        blobUrl: currentAudioUrl
      });

    } catch (err) {
      console.error('Synthesis Error:', err);
      showStatus(`語音生成失敗: ${err.message}`, 'error');
    } finally {
      setLoading(false);
    }
  });

  btnDownload.addEventListener('click', () => {
    if (!currentAudioBlob) return;
    const a = document.createElement('a');
    a.href = currentAudioUrl;
    const timeStr = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
    a.download = `edge-tts-${selectedVoice.ShortName}-${timeStr}.mp3`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    showStatus('MP3 音訊檔已開始下載！', 'success');
  });

  function setLoading(loading) {
    btnSynthesize.disabled = loading;
    if (loading) {
      spinner.style.display = 'inline-block';
    } else {
      spinner.style.display = 'none';
    }
  }

  function showStatus(msg, type = 'info') {
    statusBanner.className = `status-banner ${type}`;
    statusMessage.textContent = msg;
  }

  // ==========================================
  // 5. Audio Player & Visualizer
  // ==========================================
  btnPlayPause.addEventListener('click', () => {
    if (!audioElement.src) {
      showStatus('請先產生語音後再播放', 'error');
      return;
    }
    if (audioElement.paused) {
      initAudioVisualizer();
      if (audioContext && audioContext.state === 'suspended') {
        audioContext.resume();
      }
      audioElement.play();
    } else {
      audioElement.pause();
    }
  });

  audioElement.addEventListener('play', () => {
    playIcon.style.display = 'none';
    pauseIcon.style.display = 'block';
    startWaveform();
  });

  audioElement.addEventListener('pause', () => {
    playIcon.style.display = 'block';
    pauseIcon.style.display = 'none';
    stopWaveform();
  });

  audioElement.addEventListener('ended', () => {
    playIcon.style.display = 'block';
    pauseIcon.style.display = 'none';
    progressBarFill.style.width = '0%';
    stopWaveform();
  });

  audioElement.addEventListener('timeupdate', () => {
    const cur = audioElement.currentTime;
    const dur = audioElement.duration || 0;
    currentTimeDisplay.textContent = formatTime(cur);
    if (dur > 0) {
      durationDisplay.textContent = formatTime(dur);
      const pct = (cur / dur) * 100;
      progressBarFill.style.width = `${pct}%`;
    }
  });

  progressBarBg.addEventListener('click', (e) => {
    if (!audioElement.duration) return;
    const rect = progressBarBg.getBoundingClientRect();
    const pos = (e.clientX - rect.left) / rect.width;
    audioElement.currentTime = pos * audioElement.duration;
  });

  function formatTime(secs) {
    const m = Math.floor(secs / 60);
    const s = Math.floor(secs % 60);
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  }

  function initAudioVisualizer() {
    if (audioContext) return;
    try {
      const AudioContextClass = window.AudioContext || window.webkitAudioContext;
      audioContext = new AudioContextClass();
      analyser = audioContext.createAnalyser();
      analyser.fftSize = 64;
      sourceNode = audioContext.createMediaElementSource(audioElement);
      sourceNode.connect(analyser);
      analyser.connect(audioContext.destination);
    } catch (e) {
      console.warn('Web Audio API not supported or initialized:', e);
    }
  }

  function startWaveform() {
    const canvas = waveformCanvas;
    const ctx = canvas.getContext('2d');
    const bufferLength = analyser ? analyser.frequencyBinCount : 32;
    const dataArray = new Uint8Array(bufferLength);

    function draw() {
      animationId = requestAnimationFrame(draw);
      canvas.width = canvas.clientWidth;
      canvas.height = canvas.clientHeight;
      const width = canvas.width;
      const height = canvas.height;

      ctx.clearRect(0, 0, width, height);

      if (analyser) {
        analyser.getByteFrequencyData(dataArray);
      }

      const barWidth = (width / bufferLength) * 1.5;
      let x = 0;

      for (let i = 0; i < bufferLength; i++) {
        const barHeight = analyser ? (dataArray[i] / 255) * height * 0.85 : 4;
        
        // 漸層顏色
        const gradient = ctx.createLinearGradient(0, height - barHeight, 0, height);
        gradient.addColorStop(0, '#38bdf8');
        gradient.addColorStop(0.5, '#6366f1');
        gradient.addColorStop(1, '#a855f7');

        ctx.fillStyle = gradient;
        ctx.beginPath();
        ctx.roundRect(x, height - barHeight, barWidth - 3, barHeight, 4);
        ctx.fill();

        x += barWidth;
      }
    }

    cancelAnimationFrame(animationId);
    draw();
  }

  function stopWaveform() {
    cancelAnimationFrame(animationId);
    const canvas = waveformCanvas;
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, canvas.width, canvas.height);
  }

  // ==========================================
  // 6. History Management
  // ==========================================
  function addToHistory(item) {
    historyData.unshift(item);
    if (historyData.length > 15) historyData.pop();
    renderHistory();
  }

  function renderHistory() {
    if (historyData.length === 0) {
      historyList.innerHTML = '<div class="empty-state">尚無轉換紀錄</div>';
      return;
    }

    historyList.innerHTML = historyData.map((item, idx) => `
      <div class="history-item">
        <div class="history-main">
          <div class="history-text">${item.text}</div>
          <div class="history-meta">
            <span>${item.voice.DisplayName}</span>
            <span>速度: ${item.rate}x</span>
            <span>${item.timestamp}</span>
          </div>
        </div>
        <div class="history-actions">
          <button class="icon-btn play-hist-btn" data-idx="${idx}" title="重播">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z"/></svg>
          </button>
          <button class="icon-btn delete delete-hist-btn" data-idx="${idx}" title="刪除">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"/></svg>
          </button>
        </div>
      </div>
    `).join('');

    document.querySelectorAll('.play-hist-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const idx = parseInt(btn.getAttribute('data-idx'), 10);
        const item = historyData[idx];
        if (item && item.blobUrl) {
          audioElement.src = item.blobUrl;
          currentAudioUrl = item.blobUrl;
          btnDownload.disabled = false;
          initAudioVisualizer();
          audioElement.play();
          showStatus(`重播: ${item.text.slice(0, 15)}...`, 'info');
        }
      });
    });

    document.querySelectorAll('.delete-hist-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const idx = parseInt(btn.getAttribute('data-idx'), 10);
        historyData.splice(idx, 1);
        renderHistory();
      });
    });
  }

  btnClearHistory.addEventListener('click', () => {
    historyData = [];
    renderHistory();
  });

  // ==========================================
  // 7. PWA Installation & Service Worker
  // ==========================================
  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    deferredPrompt = e;
    btnInstallPwa.style.display = 'inline-flex';
  });

  btnInstallPwa.addEventListener('click', async () => {
    if (!deferredPrompt) return;
    deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    if (outcome === 'accepted') {
      btnInstallPwa.style.display = 'none';
      showStatus('感謝您安裝 Edge TTS 應用程式！', 'success');
    }
    deferredPrompt = null;
  });

  if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('./sw.js').catch(err => {
        console.log('ServiceWorker registration note:', err);
      });
    });
  }

  // ==========================================
  // 8. Event Listeners for Filters
  // ==========================================
  languageFilter.addEventListener('change', renderVoiceList);
  voiceSearch.addEventListener('input', renderVoiceList);

  genderFilters.forEach(btn => {
    btn.addEventListener('click', () => {
      genderFilters.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      currentGenderFilter = btn.getAttribute('data-gender');
      renderVoiceList();
    });
  });

  // Initial Boot
  initLanguageDropdown();
  renderVoiceList();
  updateSelectedVoiceUI();
});
