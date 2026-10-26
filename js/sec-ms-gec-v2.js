/**
 * Sec-MS-GEC v2 Token Generator (Universal: Node.js & Browser)
 * 微軟 Edge TTS 大聲朗讀安全簽章演算法 v2
 */

(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.SecMsGecV2 = factory();
  }
}(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  const WIN_EPOCH = 11644473600n;
  const TRUSTED_CLIENT_TOKEN = '6A5AA1D4EAFF4E9FB37E23D68491D6F4';

  const _SHA256_INITIAL = [
    0x6A09E667, 0xBB67AE85, 0x3C6EF372, 0xA54FF53A,
    0x510E527F, 0x9B05688C, 0x1F83D9AB, 0x5BE0CD19
  ];
  const _SHA256_STATE = [
    0xFD9FBEA2, 0x91243CE7, 0xBE499094, 0xCD2E1E0A,
    0x6C006F49, 0x04BD35AB, 0xFEB0A7E4, 0x03EFFBD2
  ];
  const _SHA256_SCHEDULE = [
    0xEB24BF9E, 0x1558691F, 0xA0C09EE2, 0x0CFA32BA,
    0xA622EE8C, 0xD1DD9491, 0xC0DD25A0, 0xF9E70AB6,
    0xF0C31573, 0x7058CE4E, 0x7188E606, 0x00E5AB33,
    0xD258B060, 0x72766564
  ];
  const _SHA256_ROUND_CONSTANTS = [
    0x428A2F98, 0x71374491, 0xB5C0FBCF, 0xE9B5DBA5,
    0x3956C25B, 0x59F111F1, 0x923F82A4, 0xAB1C5ED5,
    0xD807AA98, 0x12835B01, 0x243185BE, 0x550C7DC3,
    0x72BE5D74, 0x80DEB1FE, 0x9BDC06A7, 0xC19BF174,
    0xE49B69C1, 0xEFBE4786, 0x0FC19DC6, 0x240CA1CC,
    0x2DE92C6F, 0x4A7484AA, 0x5CB0A9DC, 0x76F988DA,
    0x983E5152, 0xA831C66D, 0xB00327C8, 0xBF597FC7,
    0xC6E00BF3, 0xD5A79147, 0x06CA6351, 0x14292967,
    0x27B70A85, 0x2E1B2138, 0x4D2C6DFC, 0x53380D13,
    0x650A7354, 0x766A0ABB, 0x81C2C92E, 0x92722C85,
    0xA2BFE8A1, 0xA81A664B, 0xC24B8B70, 0xC76C51A3,
    0xD192E819, 0xD6990624, 0xF40E3585, 0x106AA070,
    0x19A4C116, 0x1E376C08, 0x2748774C, 0x34B0BCB5,
    0x391C0CB3, 0x4ED8AA4A, 0x5B9CCA4F, 0x682E6FF3,
    0x748F82EE, 0x78A5636F, 0x84C87814, 0x8CC70208,
    0x90BEFFFA, 0xA4506CEB, 0xBEF9A3F7, 0xC67178F2
  ];
  const _SHA256_ADJUSTMENT = 0xC9DC06A7;
  const _SHA256_BLOCK_CONSTANTS = [
    ..._SHA256_ROUND_CONSTANTS.slice(0, 14),
    _SHA256_ADJUSTMENT,
    ..._SHA256_ROUND_CONSTANTS.slice(15)
  ];
  const _SHA256_SIGMA0_ADJUSTMENT = 0x059C0B80;
  const _SHA256_SIGMA1_ADJUSTMENT = 0x000B92C0;

  const _CS64_COEFFICIENTS = [
    [0xE82E91B1, 0xB32700D0],
    [0x44DE24C6, 0x88DFF51D],
    [0x3BEB65BC, 0x29514038],
    [0xC89C5933, 0xB328CBDF],
    [0x8D1EC211, 0xD405B4D5],
    [0x314EF5D5, 0x26E55F3C],
    [0xE92491B1, 0x607801C6],
    [0xF0A5B9D5, 0x82B2C1FB],
    [0x06064CF3, 0xFA51A3DA],
    [0xDA79FA60, 0x207CC464],
    [0xBED20560, 0x3C3C74F3],
    [0x89F9C9F8, 0xD2D14B61],
    [0x35FA38C6, 0xBB04A2C1],
    [0xCB49E3C6, 0xC5626167]
  ];
  const _CS64_FACTOR = 0x82893933;
  const _CS64_ADJUSTMENT0 = 0xF2F90B1A;
  const _CS64_ADJUSTMENT1 = 0x0B1A0000;

  function _u32(val) {
    return Number(BigInt(val) & 0xFFFFFFFFn);
  }

  function _rol16(value) {
    const v = _u32(value);
    return (((v << 16) | (v >>> 16)) >>> 0);
  }

  function _words_le4_even(data) {
    const padLen = (4 - (data.length % 4)) % 4;
    const totalLen = data.length + padLen;
    const padded = new Uint8Array(totalLen);
    padded.set(data);
    if (totalLen === 0) return [];
    const dv = new DataView(padded.buffer, padded.byteOffset, totalLen);
    const words = [];
    for (let i = 0; i < totalLen; i += 4) {
      words.push(dv.getUint32(i, true));
    }
    if (words.length % 2 !== 0) {
      words.push(0);
    }
    return words;
  }

  function _sigma0(v) {
    v = _u32(v);
    return (((v >>> 7) ^ (v << 25) ^ (v >>> 18) ^ (v << 14) ^ (v >>> 3)) >>> 0);
  }

  function _sigma1(v) {
    v = _u32(v);
    return (((v >>> 17) ^ (v << 15) ^ (v >>> 19) ^ (v << 13) ^ (v >>> 10)) >>> 0);
  }

  function _mul32(a, b) {
    return Number((BigInt(a) * BigInt(b)) & 0xFFFFFFFFn);
  }

  function _add32(...args) {
    let sum = 0n;
    for (const x of args) {
      sum += BigInt(x);
    }
    return Number(sum & 0xFFFFFFFFn);
  }

  function _rot_e(e) {
    const rot = BigInt(e) * 0x100000001n;
    return Number(((rot >> 6n) ^ (rot >> 11n) ^ (rot >> 25n)) & 0xFFFFFFFFn);
  }

  function _rot_a(a) {
    const rot = BigInt(a) * 0x100000001n;
    return Number(((rot >> 2n) ^ (rot >> 13n) ^ (rot >> 22n)) & 0xFFFFFFFFn);
  }

  function _sha256_rounds(state, words, firstRound = 0) {
    let [a, b, c, d, e, f, g, h] = state;
    const constants = (firstRound === 14) ? _SHA256_BLOCK_CONSTANTS : _SHA256_ROUND_CONSTANTS;
    const aligned = Math.min(64, Math.floor((firstRound + 7) / 8) * 8);

    for (let i = firstRound; i < aligned; i++) {
      const sig1 = _rot_e(e);
      const ch = (g ^ (e & (f ^ g))) >>> 0;
      const t1 = _add32(h, sig1, ch, constants[i], words[i]);
      const sig0 = _rot_a(a);
      const maj = ((a & b) | (c & (a | b))) >>> 0;
      const t2 = _add32(sig0, maj);
      [a, b, c, d, e, f, g, h] = [
        _add32(t1, t2),
        a,
        b,
        c,
        _add32(d, t1),
        e,
        f,
        g
      ];
    }

    for (let i = aligned; i < 64; i += 8) {
      let sig1 = _rot_e(e);
      let ch = (g ^ (e & (f ^ g))) >>> 0;
      let t1 = _add32(h, sig1, ch, constants[i], words[i]);
      d = _add32(d, t1);
      let sig0 = _rot_a(a);
      let maj = ((a & b) | (c & (a | b))) >>> 0;
      h = _add32(t1, sig0, maj);

      sig1 = _rot_e(d);
      ch = (f ^ (d & (e ^ f))) >>> 0;
      t1 = _add32(g, sig1, ch, constants[i + 1], words[i + 1]);
      c = _add32(c, t1);
      sig0 = _rot_a(h);
      maj = ((h & a) | (b & (h | a))) >>> 0;
      g = _add32(t1, sig0, maj);

      sig1 = _rot_e(c);
      ch = (e ^ (c & (d ^ e))) >>> 0;
      t1 = _add32(f, sig1, ch, constants[i + 2], words[i + 2]);
      b = _add32(b, t1);
      sig0 = _rot_a(g);
      maj = ((g & h) | (a & (g | h))) >>> 0;
      f = _add32(t1, sig0, maj);

      sig1 = _rot_e(b);
      ch = (d ^ (b & (c ^ d))) >>> 0;
      t1 = _add32(e, sig1, ch, constants[i + 3], words[i + 3]);
      a = _add32(a, t1);
      sig0 = _rot_a(f);
      maj = ((f & g) | (h & (f | g))) >>> 0;
      e = _add32(t1, sig0, maj);

      sig1 = _rot_e(a);
      ch = (c ^ (a & (b ^ c))) >>> 0;
      t1 = _add32(d, sig1, ch, constants[i + 4], words[i + 4]);
      h = _add32(h, t1);
      sig0 = _rot_a(e);
      maj = ((e & f) | (g & (e | f))) >>> 0;
      d = _add32(t1, sig0, maj);

      sig1 = _rot_e(h);
      ch = (b ^ (h & (a ^ b))) >>> 0;
      t1 = _add32(c, sig1, ch, constants[i + 5], words[i + 5]);
      g = _add32(g, t1);
      sig0 = _rot_a(d);
      maj = ((d & e) | (f & (d | e))) >>> 0;
      c = _add32(t1, sig0, maj);

      sig1 = _rot_e(g);
      ch = (a ^ (g & (h ^ a))) >>> 0;
      t1 = _add32(b, sig1, ch, constants[i + 6], words[i + 6]);
      f = _add32(f, t1);
      sig0 = _rot_a(c);
      maj = ((c & d) | (e & (c | d))) >>> 0;
      b = _add32(t1, sig0, maj);

      sig1 = _rot_e(f);
      ch = (h ^ (f & (g ^ h))) >>> 0;
      t1 = _add32(a, sig1, ch, constants[i + 7], words[i + 7]);
      e = _add32(e, t1);
      sig0 = _rot_a(b);
      maj = ((b & c) | (d & (b | c))) >>> 0;
      a = _add32(t1, sig0, maj);
    }

    return [a, b, c, d, e, f, g, h];
  }

  function _expand_sha256_schedule(words, firstWord = 16) {
    for (let i = firstWord; i < 64; i++) {
      const x = words[i - 2];
      const y = words[i - 15];
      const sigma1 = _sigma1(x);
      const sigma0 = _sigma0(y);
      words.push(_add32(sigma1, words[i - 7], sigma0, words[i - 16]));
    }
  }

  let _initCache = null;
  let _initDataKey = null;

  function _sha256_init(dataPrefix7) {
    let key = '';
    for (let i = 0; i < 7; i++) key += dataPrefix7[i].toString(16).padStart(2, '0');
    if (_initCache && _initDataKey === key) return _initCache;

    const words = new Array(14).fill(0);
    words.push((dataPrefix7[0] << 16) | (dataPrefix7[1] << 8) | dataPrefix7[2]);
    words.push(((dataPrefix7[3] << 24) | (dataPrefix7[4] << 16) | (dataPrefix7[5] << 8) | dataPrefix7[6]) >>> 0);

    for (let i = 16; i < 30; i++) {
      let val = _SHA256_SCHEDULE[i - 16];
      if (i - 2 >= 14) {
        val = _add32(val, (i === 16 ? (_sigma1(words[i - 2]) ^ _SHA256_SIGMA1_ADJUSTMENT) : _sigma1(words[i - 2])));
      }
      if (i - 7 >= 14) {
        val = _add32(val, words[i - 7]);
      }
      if (i - 15 >= 14) {
        val = _add32(val, (i === 29 ? (_sigma0(words[i - 15]) ^ _SHA256_SIGMA0_ADJUSTMENT) : _sigma0(words[i - 15])));
      }
      words.push(_u32(val));
    }

    const w28_sig1 = _sigma1(words[28]);
    const w15_sig0 = _sigma0(words[15]);
    const w30 = _add32(
      w28_sig1,
      words[23],
      w15_sig0,
      words[14],
      _SHA256_ADJUSTMENT,
      -_SHA256_ROUND_CONSTANTS[14]
    );
    words.push(w30);

    _expand_sha256_schedule(words, 31);
    const working = _sha256_rounds(_SHA256_STATE, words, 14);
    _initCache = _SHA256_INITIAL.map((x, idx) => _add32(x, working[idx]));
    _initDataKey = key;
    return _initCache;
  }

  function _sha256_digest(data) {
    if (data.length < 7) throw new Error('Data length must be >= 7');
    const length = 57 + data.length;
    const padLen = (55 - length) % 64;
    const totalPaddedLen = data.length - 7 + 1 + (padLen >= 0 ? padLen : padLen + 64) + 8;
    const padded = new Uint8Array(totalPaddedLen);
    const dvPadded = new DataView(padded.buffer);

    padded.set(data.subarray(7), 0);
    padded[data.length - 7] = 0x80;
    dvPadded.setBigUint64(totalPaddedLen - 8, BigInt(length * 8), false);

    let state = _sha256_init(data.subarray(0, 7));
    for (let offset = 0; offset < totalPaddedLen; offset += 64) {
      const words = [];
      for (let i = 0; i < 64; i += 4) {
        words.push(dvPadded.getUint32(offset + i, false));
      }
      _expand_sha256_schedule(words);
      const working = _sha256_rounds(state, words);
      state = state.map((x, idx) => _add32(x, working[idx]));
    }

    const out = new Uint8Array(32);
    const dvOut = new DataView(out.buffer);
    for (let i = 0; i < 8; i++) {
      dvOut.setUint32(i * 4, state[i], false);
    }
    return out;
  }

  function _cs64_digest(data, digest) {
    const dvDigest = new DataView(digest.buffer, digest.byteOffset, digest.byteLength);
    let key_a = dvDigest.getUint32(0, true) | 1;
    let key_b = dvDigest.getUint32(4, true) | 1;

    const factors = [
      _mul32(key_a, _CS64_FACTOR),
      _mul32(key_b, _CS64_FACTOR)
    ];

    const terms = _CS64_COEFFICIENTS.map(([coeff], idx) => _mul32(coeff, factors[idx % 2]));
    const offsets = _CS64_COEFFICIENTS.map(([, offset]) => offset);

    const prependedData = new Uint8Array(data.length + 1);
    prependedData[0] = 0;
    prependedData.set(data, 1);
    const words = _words_le4_even(prependedData);

    for (let i = 0; i < words.length; i++) {
      const word = words[i];
      let term = _mul32(word, i % 2 === 0 ? key_a : key_b);
      let offset = _mul32(_rol16(word), i % 2 === 0 ? 0xEF0569FB : 0xC31713DB);
      if (i === 0) {
        term = _add32(term, _mul32(_CS64_ADJUSTMENT0, factors[0]));
        offset = _add32(offset, _CS64_ADJUSTMENT1);
      }
      terms.push(term);
      offsets.push(offset);
    }

    let swap_acc = 0;
    let swap_last = 0;
    let state = 0;
    let acc = 0;

    for (let i = 0; i < terms.length; i += 2) {
      const x = terms[i];
      const y = terms[i + 1];

      let t = _rol16(_add32(offsets[i], x));
      let q = _mul32(t, 0x76F50F34);
      swap_acc = _add32(swap_acc, _add32(_mul32(_rol16(q), 0xC3EFEA97), q));

      t = _rol16(_add32(offsets[i + 1], y));
      q = _mul32(t, 0x1881CE3C);
      swap_last = _add32(_mul32(_rol16(q), 0x35BD1EC9), q);
      swap_acc = _add32(swap_acc, swap_last);

      state = _add32(_mul32(state, key_a), x);
      state = _mul32(_rol16(state), 0xCF98B111);
      state = _mul32(_rol16(state), 0x87085B9F);
      state = _mul32(_rol16(state), 0x12CEB96D);
      state = _mul32(_rol16(state), 0x257E1D83);
      acc = _add32(acc, state);

      t = _add32(_mul32(state, key_b), y);
      t = _mul32(_rol16(t), 0xA27416F5);
      t = _mul32(_rol16(t), 0xD38396FF);
      state = _mul32(_rol16(_mul32(_rol16(t), 0x7C932B89)), 0xBFA49F69);
      acc = _add32(acc, state);
    }

    return [swap_last ^ state, swap_acc ^ acc];
  }

  function uint8ToHex(arr) {
    let hex = '';
    for (let i = 0; i < arr.length; i++) {
      hex += arr[i].toString(16).padStart(2, '0');
    }
    return hex.toUpperCase();
  }

  function generateSecMsGecV2(timestampSeconds) {
    let ticks = timestampSeconds !== undefined ? BigInt(Math.floor(timestampSeconds)) : BigInt(Math.floor(Date.now() / 1000));
    ticks += WIN_EPOCH;
    ticks -= (ticks % 300n);
    ticks = ticks * 10000000n;

    const strToHash = new TextEncoder().encode(`${ticks}${TRUSTED_CLIENT_TOKEN}`);
    const digest = _sha256_digest(strToHash);
    const [cs0, cs1] = _cs64_digest(strToHash, digest);

    const csBuf = new Uint8Array(8);
    const dvCs = new DataView(csBuf.buffer);
    dvCs.setUint32(0, cs0 >>> 0, true);
    dvCs.setUint32(4, cs1 >>> 0, true);

    return `${uint8ToHex(csBuf)}-${uint8ToHex(digest)}`;
  }

  return {
    generateSecMsGecV2,
    TRUSTED_CLIENT_TOKEN,
    SEC_MS_GEC_VERSION: '2-143.0.3650.75'
  };
}));
