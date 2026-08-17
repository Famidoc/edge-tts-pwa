/**
 * Edge TTS Voices Database
 * 包含多國語言、地區方言、男女聲、以及詳細的語音屬性
 */
const EDGE_VOICES = [
  // === 台灣 (zh-TW) ===
  {
    ShortName: 'zh-TW-HsiaoChenNeural',
    DisplayName: '曉臻 (HsiaoChen)',
    Locale: 'zh-TW',
    LanguageName: '繁體中文 (台灣)',
    Gender: 'Female',
    Age: 'Adult',
    Style: '溫和、親切、自然廣播'
  },
  {
    ShortName: 'zh-TW-YunJheNeural',
    DisplayName: '雲哲 (YunJhe)',
    Locale: 'zh-TW',
    LanguageName: '繁體中文 (台灣)',
    Gender: 'Male',
    Age: 'Adult',
    Style: '穩重、清晰、標準男聲'
  },
  {
    ShortName: 'zh-TW-HsiaoYuNeural',
    DisplayName: '曉雨 (HsiaoYu)',
    Locale: 'zh-TW',
    LanguageName: '繁體中文 (台灣)',
    Gender: 'Female',
    Age: 'Young',
    Style: '活潑、輕快、甜美少女'
  },

  // === 中文 - 香港 (zh-HK) ===
  {
    ShortName: 'zh-HK-HiuMaanNeural',
    DisplayName: '曉曼 (HiuMaan)',
    Locale: 'zh-HK',
    LanguageName: '粵語 (香港)',
    Gender: 'Female',
    Age: 'Adult',
    Style: '優雅、流暢港式粵語'
  },
  {
    ShortName: 'zh-HK-WanLungNeural',
    DisplayName: '雲龍 (WanLung)',
    Locale: 'zh-HK',
    LanguageName: '粵語 (香港)',
    Gender: 'Male',
    Age: 'Adult',
    Style: '沉穩、專業港式男聲'
  },
  {
    ShortName: 'zh-HK-HiuGaaiNeural',
    DisplayName: '曉佳 (HiuGaai)',
    Locale: 'zh-HK',
    LanguageName: '粵語 (香港)',
    Gender: 'Female',
    Age: 'Young',
    Style: '自然、生動活力'
  },

  // === 中文 - 大陸普通話 (zh-CN) ===
  {
    ShortName: 'zh-CN-XiaoxiaoNeural',
    DisplayName: '曉曉 (Xiaoxiao)',
    Locale: 'zh-CN',
    LanguageName: '簡體中文 (大陸)',
    Gender: 'Female',
    Age: 'Adult',
    Style: '溫暖、全能有聲書'
  },
  {
    ShortName: 'zh-CN-YunxiNeural',
    DisplayName: '雲希 (Yunxi)',
    Locale: 'zh-CN',
    LanguageName: '簡體中文 (大陸)',
    Gender: 'Male',
    Age: 'Young',
    Style: '活潑、陽光青年男聲'
  },
  {
    ShortName: 'zh-CN-YunjianNeural',
    DisplayName: '雲健 (Yunjian)',
    Locale: 'zh-CN',
    LanguageName: '簡體中文 (大陸)',
    Gender: 'Male',
    Age: 'Adult',
    Style: '磁性、紀錄片、影視解說'
  },
  {
    ShortName: 'zh-CN-XiaoyiNeural',
    DisplayName: '曉伊 (Xiaoyi)',
    Locale: 'zh-CN',
    LanguageName: '簡體中文 (大陸)',
    Gender: 'Female',
    Age: 'Adult',
    Style: '溫柔、情感朗讀'
  },
  {
    ShortName: 'zh-CN-YunyangNeural',
    DisplayName: '雲揚 (Yunyang)',
    Locale: 'zh-CN',
    LanguageName: '簡體中文 (大陸)',
    Gender: 'Male',
    Age: 'Adult',
    Style: '專業、新聞專業主播'
  },
  {
    ShortName: 'zh-CN-liaoning-XiaobeiNeural',
    DisplayName: '曉北 (東北話/遼寧)',
    Locale: 'zh-CN-liaoning',
    LanguageName: '簡體中文 (東北話)',
    Gender: 'Female',
    Age: 'Adult',
    Style: '幽默、親切東北方言'
  },
  {
    ShortName: 'zh-CN-shaanxi-XiaoniNeural',
    DisplayName: '曉妮 (陝西方言)',
    Locale: 'zh-CN-shaanxi',
    LanguageName: '簡體中文 (陝西話)',
    Gender: 'Female',
    Age: 'Adult',
    Style: '道地、特色陝西方言'
  },

  // === 英語 - 美國 (en-US) ===
  {
    ShortName: 'en-US-JennyNeural',
    DisplayName: 'Jenny (美國英語)',
    Locale: 'en-US',
    LanguageName: 'English (US)',
    Gender: 'Female',
    Age: 'Adult',
    Style: 'Conversational, Clear, Friendly'
  },
  {
    ShortName: 'en-US-GuyNeural',
    DisplayName: 'Guy (美國英語)',
    Locale: 'en-US',
    LanguageName: 'English (US)',
    Gender: 'Male',
    Age: 'Adult',
    Style: 'Casual, Natural, Resonant'
  },
  {
    ShortName: 'en-US-AriaNeural',
    DisplayName: 'Aria (美國英語)',
    Locale: 'en-US',
    LanguageName: 'English (US)',
    Gender: 'Female',
    Age: 'Adult',
    Style: 'Expressive, Dynamic, News'
  },
  {
    ShortName: 'en-US-ChristopherNeural',
    DisplayName: 'Christopher (美國英語)',
    Locale: 'en-US',
    LanguageName: 'English (US)',
    Gender: 'Male',
    Age: 'Adult',
    Style: 'Authoritative, Storytelling'
  },
  {
    ShortName: 'en-US-EricNeural',
    DisplayName: 'Eric (美國英語)',
    Locale: 'en-US',
    LanguageName: 'English (US)',
    Gender: 'Male',
    Age: 'Adult',
    Style: 'Gentle, Calm, Podcaster'
  },
  {
    ShortName: 'en-US-MichelleNeural',
    DisplayName: 'Michelle (美國英語)',
    Locale: 'en-US',
    LanguageName: 'English (US)',
    Gender: 'Female',
    Age: 'Adult',
    Style: 'Polite, Professional, Assistant'
  },
  {
    ShortName: 'en-US-AnaNeural',
    DisplayName: 'Ana (美國英語 - 兒童音)',
    Locale: 'en-US',
    LanguageName: 'English (US)',
    Gender: 'Female',
    Age: 'Child',
    Style: 'Cute, Playful Child'
  },

  // === 英語 - 英國 (en-GB) ===
  {
    ShortName: 'en-GB-SoniaNeural',
    DisplayName: 'Sonia (英國英語)',
    Locale: 'en-GB',
    LanguageName: 'English (UK)',
    Gender: 'Female',
    Age: 'Adult',
    Style: 'British Accent, Elegant, Clear'
  },
  {
    ShortName: 'en-GB-RyanNeural',
    DisplayName: 'Ryan (英國英語)',
    Locale: 'en-GB',
    LanguageName: 'English (UK)',
    Gender: 'Male',
    Age: 'Adult',
    Style: 'Refined, Gentlemanly British'
  },
  {
    ShortName: 'en-GB-LibbyNeural',
    DisplayName: 'Libby (英國英語)',
    Locale: 'en-GB',
    LanguageName: 'English (UK)',
    Gender: 'Female',
    Age: 'Adult',
    Style: 'Warm, Storybook Reader'
  },

  // === 日語 (ja-JP) ===
  {
    ShortName: 'ja-JP-NanamiNeural',
    DisplayName: '七海 (Nanami)',
    Locale: 'ja-JP',
    LanguageName: '日本語 (Japanese)',
    Gender: 'Female',
    Age: 'Adult',
    Style: '自然、親切、標準日語'
  },
  {
    ShortName: 'ja-JP-KeitaNeural',
    DisplayName: '圭太 (Keita)',
    Locale: 'ja-JP',
    LanguageName: '日本語 (Japanese)',
    Gender: 'Male',
    Age: 'Adult',
    Style: '爽朗、沉穩青年'
  },
  {
    ShortName: 'ja-JP-AoiNeural',
    DisplayName: '葵 (Aoi)',
    Locale: 'ja-JP',
    LanguageName: '日本語 (Japanese)',
    Gender: 'Female',
    Age: 'Adult',
    Style: '清亮、動漫風'
  },

  // === 韓語 (ko-KR) ===
  {
    ShortName: 'ko-KR-SunHiNeural',
    DisplayName: '善熙 (SunHi)',
    Locale: 'ko-KR',
    LanguageName: '한국어 (Korean)',
    Gender: 'Female',
    Age: 'Adult',
    Style: '溫柔、韓劇女聲'
  },
  {
    ShortName: 'ko-KR-InJoonNeural',
    DisplayName: '仁俊 (InJoon)',
    Locale: 'ko-KR',
    LanguageName: '한국어 (Korean)',
    Gender: 'Male',
    Age: 'Adult',
    Style: '低沉、標準男聲'
  },

  // === 法語 (fr-FR) ===
  {
    ShortName: 'fr-FR-DeniseNeural',
    DisplayName: 'Denise (法國法語)',
    Locale: 'fr-FR',
    LanguageName: 'Français (French)',
    Gender: 'Female',
    Age: 'Adult',
    Style: 'Chic, Fluent French'
  },
  {
    ShortName: 'fr-FR-HenriNeural',
    DisplayName: 'Henri (法國法語)',
    Locale: 'fr-FR',
    LanguageName: 'Français (French)',
    Gender: 'Male',
    Age: 'Adult',
    Style: 'Classic, Deep Male'
  },

  // === 德語 (de-DE) ===
  {
    ShortName: 'de-DE-KatjaNeural',
    DisplayName: 'Katja (德國德語)',
    Locale: 'de-DE',
    LanguageName: 'Deutsch (German)',
    Gender: 'Female',
    Age: 'Adult',
    Style: 'Precise, Professional'
  },
  {
    ShortName: 'de-DE-ConradNeural',
    DisplayName: 'Conrad (德國德語)',
    Locale: 'de-DE',
    LanguageName: 'Deutsch (German)',
    Gender: 'Male',
    Age: 'Adult',
    Style: 'Confident, Calm'
  },

  // === 西班牙語 (es-ES / es-MX) ===
  {
    ShortName: 'es-ES-ElviraNeural',
    DisplayName: 'Elvira (西班牙語 - 西班牙)',
    Locale: 'es-ES',
    LanguageName: 'Español (Spain)',
    Gender: 'Female',
    Age: 'Adult',
    Style: 'Warm, Expressive'
  },
  {
    ShortName: 'es-MX-DaliaNeural',
    DisplayName: 'Dalia (西班牙語 - 墨西哥)',
    Locale: 'es-MX',
    LanguageName: 'Español (Mexico)',
    Gender: 'Female',
    Age: 'Adult',
    Style: 'Friendly, Latin American'
  },

  // === 義大利語 (it-IT) ===
  {
    ShortName: 'it-IT-ElsaNeural',
    DisplayName: 'Elsa (義大利語)',
    Locale: 'it-IT',
    LanguageName: 'Italiano (Italian)',
    Gender: 'Female',
    Age: 'Adult',
    Style: 'Melodic, Expressive'
  },

  // === 越南語 (vi-VN) ===
  {
    ShortName: 'vi-VN-HoaiMyNeural',
    DisplayName: 'Hoài My (越南語)',
    Locale: 'vi-VN',
    LanguageName: 'Tiếng Việt (Vietnamese)',
    Gender: 'Female',
    Age: 'Adult',
    Style: 'Clear, Natural Northern Accent'
  },
  {
    ShortName: 'vi-VN-NamMinhNeural',
    DisplayName: 'Nam Minh (越南語)',
    Locale: 'vi-VN',
    LanguageName: 'Tiếng Việt (Vietnamese)',
    Gender: 'Male',
    Age: 'Adult',
    Style: 'Gentle, Standard Male'
  },

  // === 泰語 (th-TH) ===
  {
    ShortName: 'th-TH-PremwadeeNeural',
    DisplayName: 'Premwadee (泰語)',
    Locale: 'th-TH',
    LanguageName: 'ไทย (Thai)',
    Gender: 'Female',
    Age: 'Adult',
    Style: 'Sweet, Standard Thai'
  }
];

if (typeof window !== 'undefined') {
  window.EDGE_VOICES = EDGE_VOICES;
}
