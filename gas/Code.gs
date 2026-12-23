// Fichier assemblé : modifier gas/source.js ou public/core.js, puis npm run build.
var SE = (() => {
  var __defProp = Object.defineProperty;
  var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
  var __getOwnPropNames = Object.getOwnPropertyNames;
  var __hasOwnProp = Object.prototype.hasOwnProperty;
  var __defNormalProp = (obj, key, value) => key in obj ? __defProp(obj, key, { enumerable: true, configurable: true, writable: true, value }) : obj[key] = value;
  var __export = (target, all) => {
    for (var name in all)
      __defProp(target, name, { get: all[name], enumerable: true });
  };
  var __copyProps = (to, from, except, desc) => {
    if (from && typeof from === "object" || typeof from === "function") {
      for (let key of __getOwnPropNames(from))
        if (!__hasOwnProp.call(to, key) && key !== except)
          __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
    }
    return to;
  };
  var __toCommonJS = (mod2) => __copyProps(__defProp({}, "__esModule", { value: true }), mod2);
  var __publicField = (obj, key, value) => __defNormalProp(obj, typeof key !== "symbol" ? key + "" : key, value);

  // gas/source.js
  var source_exports = {};
  __export(source_exports, {
    doGet: () => doGet,
    doPost: () => doPost,
    dureeDeVie: () => dureeDeVie,
    envoyer: () => envoyer,
    nouveauCode: () => nouveauCode,
    pendantShabbat: () => pendantShabbat,
    preparer: () => preparer,
    tache: () => tache
  });

  // node_modules/@noble/hashes/_u64.js
  var fromNumH = (n) => n / 2 ** 32 | 0;
  var fromNumL = (n) => n >>> 0;
  function setU64FromNum(view, byteOffset, n, isLE) {
    const h = fromNumH(n);
    const l = fromNumL(n);
    view.setUint32(byteOffset, isLE ? l : h, isLE);
    view.setUint32(byteOffset + 4, isLE ? h : l, isLE);
  }

  // node_modules/@noble/hashes/utils.js
  function isBytes(a2) {
    return a2 instanceof Uint8Array || ArrayBuffer.isView(a2) && a2.constructor.name === "Uint8Array" && "BYTES_PER_ELEMENT" in a2 && a2.BYTES_PER_ELEMENT === 1;
  }
  var atitle = (title) => title ? `"${title}" ` : "";
  function anumber(n, title = "") {
    if (typeof n !== "number")
      throw new TypeError(atitle(title) + "expected number, got " + typeof n);
    if (!Number.isSafeInteger(n) || n < 0)
      throw new RangeError(atitle(title) + "expected integer >= 0, got " + n);
    return n;
  }
  function _checkOutputLength(length, title = "outputLen") {
    anumber(length, title);
    if (length >= 2 ** 29)
      throw new RangeError(atitle(title) + "expected fewer than 2^29 bytes");
    return length;
  }
  function abool(value, title = "") {
    if (typeof value !== "boolean")
      throw new TypeError(atitle(title) + "expected boolean, got type=" + typeof value);
    return value;
  }
  function abytes(value, length, title = "") {
    if (isBytes(value) && (length === void 0 || value.length === length))
      return value;
    if (length !== void 0)
      anumber(length, "length");
    const bytes = isBytes(value);
    const ofLen = length !== void 0 ? ` of length ${length}` : "";
    const got = bytes ? `length=${value.length}` : `type=${typeof value}`;
    const message = atitle(title) + "expected Uint8Array" + ofLen + ", got " + got;
    if (!bytes)
      throw new TypeError(message);
    throw new RangeError(message);
  }
  function ahash(h) {
    if (typeof h !== "function" || typeof h.create !== "function")
      throw new TypeError("expected hash wrapped by utils.createHasher");
    if (Object.prototype.hasOwnProperty.call(h, "tupleMode") && h.tupleMode)
      throw new TypeError("expected a byte-stream hash");
    anumber(h.outputLen);
    anumber(h.blockLen);
    if (h.outputLen < 1 || h.blockLen < 1)
      throw new Error("hash blockLen / outputLen must be >= 1");
  }
  function aexists(instance, checkFinished = true) {
    if (checkFinished !== true && checkFinished !== false)
      throw new TypeError('"checkFinished" expected boolean, got type=' + typeof checkFinished);
    if (instance.destroyed)
      throw new Error("hash was destroyed");
    if (checkFinished && instance.finished)
      throw new Error("digest() was already called");
  }
  function aoutput(out, instance) {
    abytes(out, void 0, "output");
    const min = instance.outputLen;
    if (!(out.length >= min)) {
      throw new RangeError('"output" expected length >= ' + min);
    }
  }
  function clean(...arrays) {
    for (let i = 0; i < arrays.length; i++) {
      arrays[i].fill(0);
    }
  }
  function createView(arr) {
    return new DataView(arr.buffer, arr.byteOffset, arr.byteLength);
  }
  var hasHexBuiltin = /* @__PURE__ */ (() => (
    // @ts-ignore
    typeof Uint8Array.from([]).toHex === "function" && typeof Uint8Array.fromHex === "function"
  ))();
  var hexes = /* @__PURE__ */ Array.from({ length: 256 }, (_, i) => i.toString(16).padStart(2, "0"));
  function bytesToHex(bytes) {
    abytes(bytes);
    if (hasHexBuiltin)
      return bytes.toHex();
    const batch = [];
    let hex2 = "";
    for (const byte of bytes) {
      batch.push(hexes[byte]);
      if (batch.length === 4096) {
        hex2 += batch.join("");
        batch.length = 0;
      }
    }
    return hex2 + batch.join("");
  }
  function asciiToBase16(ch) {
    return ch >= 48 && ch <= 57 ? ch - 48 : ch >= 65 && ch <= 70 ? ch - (65 - 10) : ch >= 97 && ch <= 102 ? ch - (97 - 10) : void 0;
  }
  function hexToBytes(hex2) {
    if (typeof hex2 !== "string")
      throw new TypeError("hex string expected, got " + typeof hex2);
    if (hasHexBuiltin) {
      try {
        return Uint8Array.fromHex(hex2);
      } catch (error) {
        if (error instanceof SyntaxError)
          throw new RangeError(error.message);
        throw error;
      }
    }
    const hl = hex2.length;
    const al = hl / 2;
    if (hl % 2)
      throw new RangeError("hex string expected, got unpadded hex of length " + hl);
    const array = new Uint8Array(al);
    for (let ai = 0, hi = 0; ai < al; ai++, hi += 2) {
      const n1 = asciiToBase16(hex2.charCodeAt(hi));
      const n2 = asciiToBase16(hex2.charCodeAt(hi + 1));
      if (n1 === void 0 || n2 === void 0) {
        const char = hex2[hi] + hex2[hi + 1];
        throw new RangeError('hex string expected, got non-hex character "' + char + '" at index ' + hi);
      }
      array[ai] = n1 * 16 + n2;
    }
    return array;
  }
  function concatBytes(...arrays) {
    let sum = 0;
    for (let i = 0; i < arrays.length; i++) {
      const a2 = arrays[i];
      abytes(a2);
      sum += a2.length;
    }
    const res = new Uint8Array(sum);
    for (let i = 0, pad = 0; i < arrays.length; i++) {
      const a2 = arrays[i];
      res.set(a2, pad);
      pad += a2.length;
    }
    return res;
  }
  function _hashOnce(hash, message) {
    try {
      _checkOutputLength(hash.outputLen);
      return hash.update(message).digest();
    } catch (error) {
      hash.destroy();
      throw error;
    }
  }
  function _digestOutput(hash) {
    let out;
    try {
      out = new Uint8Array(_checkOutputLength(hash.outputLen));
      hash.digestInto(out);
      return out;
    } catch (error) {
      if (out)
        clean(out);
      hash.destroy();
      throw error;
    }
  }
  function _wrapShortHash(stateful, maxLen, direct, onlyDefaultOpts = false) {
    const U8_PROTOTYPE = Uint8Array.prototype;
    const GET_PROTOTYPE = Object.getPrototypeOf;
    const IS_VIEW = ArrayBuffer.isView;
    const HAS_OWN = Object.prototype.hasOwnProperty;
    const GET_TAG = Object.getOwnPropertyDescriptor(GET_PROTOTYPE(U8_PROTOTYPE), Symbol.toStringTag).get;
    const oneShot = (msg, opts) => (
      // These intrinsic checks cannot invoke input-controlled code: Proxies fail isView before
      // getPrototypeOf, while subclasses, Buffer, cross-realm views, and forged metadata stay on the
      // stateful path. Passing all checks guarantees a plain Uint8Array, so abytes(msg) is skipped.
      onlyDefaultOpts && opts !== void 0 || !IS_VIEW(msg) || GET_PROTOTYPE(msg) !== U8_PROTOTYPE || GET_TAG.call(msg) !== "Uint8Array" || HAS_OWN.call(msg, "length") || HAS_OWN.call(msg, "buffer") || HAS_OWN.call(msg, "byteOffset") || HAS_OWN.call(msg, "byteLength") || msg.length > maxLen ? stateful(msg, opts) : direct(msg, msg.length)
    );
    return Object.freeze(Object.assign(oneShot, stateful));
  }
  function _initHasher(hashC, hashCons, info) {
    const tmp = hashCons(void 0);
    hashC.outputLen = tmp.outputLen;
    hashC.blockLen = tmp.blockLen;
    hashC.canXOF = tmp.canXOF;
    hashC.create = (opts) => hashCons(opts);
    if (info)
      Object.assign(hashC, info);
    return Object.freeze(hashC);
  }
  function _createHasher(hashCons, info) {
    const hashC = (msg, opts) => {
      const h = hashCons(opts);
      try {
        return h.update(msg).digest();
      } catch (error) {
        h.destroy();
        throw error;
      }
    };
    return _initHasher(hashC, hashCons, info);
  }
  function randomBytes(bytesLength = 32) {
    anumber(bytesLength, "bytesLength");
    const cr = typeof globalThis === "object" ? globalThis.crypto : null;
    if (typeof cr?.getRandomValues !== "function")
      throw new Error("crypto.getRandomValues must be defined");
    if (bytesLength > 65536)
      throw new RangeError(`"bytesLength" expected <= 65536, got ${bytesLength}`);
    return cr.getRandomValues(new Uint8Array(bytesLength));
  }
  var oidNist = (suffix) => ({
    // Current NIST hashAlgs suffixes used here fit in one DER subidentifier octet.
    // Larger suffix values would need base-128 OID encoding and a different length byte.
    oid: Uint8Array.from([6, 9, 96, 134, 72, 1, 101, 3, 4, 2, suffix])
  });

  // node_modules/@noble/hashes/_md.js
  var HashMD = class {
    constructor(blockLen, outputLen, padOffset, isLE) {
      __publicField(this, "blockLen");
      __publicField(this, "outputLen");
      __publicField(this, "canXOF", false);
      __publicField(this, "padOffset");
      __publicField(this, "isLE");
      // For partial updates less than block size
      __publicField(this, "buffer");
      __publicField(this, "view");
      __publicField(this, "finished", false);
      __publicField(this, "length", 0);
      __publicField(this, "pos", 0);
      __publicField(this, "destroyed", false);
      anumber(blockLen, "blockLen");
      anumber(outputLen, "outputLen");
      anumber(padOffset, "padOffset");
      abool(isLE, "isLE");
      this.blockLen = blockLen;
      this.outputLen = outputLen;
      this.padOffset = padOffset;
      this.isLE = isLE;
      this.buffer = new Uint8Array(blockLen);
      this.view = createView(this.buffer);
    }
    update(data) {
      aexists(this);
      abytes(data);
      const { view, buffer, blockLen } = this;
      const len = data.length;
      let processed = false;
      for (let pos = 0; pos < len; ) {
        const take = Math.min(blockLen - this.pos, len - pos);
        if (take === blockLen) {
          if (len - pos < 2 * blockLen && data.byteLength - pos >= blockLen) {
            buffer.set(len === blockLen ? data : data.subarray(pos, pos + blockLen));
            this.process(view, 0);
            buffer.fill(0);
            pos += blockLen;
            processed = true;
            continue;
          }
          const dataView = createView(data);
          for (; blockLen <= len - pos; pos += blockLen)
            this.process(dataView, pos);
          processed = true;
          continue;
        }
        buffer.set(pos === 0 && take === len ? data : data.subarray(pos, pos + take), this.pos);
        this.pos += take;
        pos += take;
        if (this.pos === blockLen) {
          this.process(view, 0);
          this.pos = 0;
          processed = true;
        }
      }
      this.length += data.length;
      if (processed)
        this.roundClean();
      return this;
    }
    digestInto(out) {
      aexists(this);
      aoutput(out, this);
      this.finished = true;
      const { buffer, view, blockLen, isLE } = this;
      let { pos } = this;
      buffer[pos++] = 128;
      buffer.fill(0, pos);
      if (this.padOffset > blockLen - pos) {
        this.process(view, 0);
        buffer.fill(0);
      }
      setU64FromNum(view, blockLen - 8, this.length * 8, isLE);
      this.process(view, 0);
      this.roundClean();
      const len = this.outputLen;
      const outLen = len / 4;
      const state = this.get();
      if (len % 4 || outLen > state.length)
        throw new Error("invalid outputLen");
      for (let i = 0, p = 0; i < outLen; i++, p += 4) {
        const w = state[i];
        if (isLE) {
          out[p] = w;
          out[p + 1] = w >>> 8;
          out[p + 2] = w >>> 16;
          out[p + 3] = w >>> 24;
        } else {
          out[p] = w >>> 24;
          out[p + 1] = w >>> 16;
          out[p + 2] = w >>> 8;
          out[p + 3] = w;
        }
      }
    }
    digest() {
      const { buffer, outputLen } = this;
      this.digestInto(buffer);
      const res = buffer.slice(0, outputLen);
      this.destroy();
      return res;
    }
    _cloneIntoMeta(to) {
      const { buffer, length, finished, destroyed, pos } = this;
      to.destroyed = destroyed;
      to.finished = finished;
      to.length = length;
      to.pos = pos;
      if (pos)
        to.buffer.set(buffer);
      return to;
    }
    clone() {
      return this._cloneInto();
    }
  };
  function _primeRoots(out, fn, check) {
    let h = 0;
    for (let p = 2, i = 0; i < out.length; p++) {
      let d = 2;
      while (p % d)
        d++;
      if (d === p) {
        const w = fn(p) % 1 * 2 ** 32 | 0;
        out[i++] = w;
        h = (h << 5) - h + w | 0;
      }
    }
    if (h !== check)
      throw new Error("invalid SHA2 constants");
    return out;
  }
  var SHA256_IV = /* @__PURE__ */ _primeRoots(
    /* @__PURE__ */ new Uint32Array(8),
    Math.sqrt,
    -1516613119
  );

  // node_modules/@noble/hashes/sha2.js
  var SHA256_K = /* @__PURE__ */ _primeRoots(
    /* @__PURE__ */ new Int32Array(64),
    Math.cbrt,
    -366505483
  );
  var SHA256_W = /* @__PURE__ */ new Int32Array(/* @__PURE__ */ new ArrayBuffer(64));
  var sha256OneShotBusy = false;
  function setBig32(out, pos, word) {
    out[pos] = word >>> 24;
    out[pos + 1] = word >>> 16;
    out[pos + 2] = word >>> 8;
    out[pos + 3] = word;
  }
  var SHA256_S = /* @__PURE__ */ new Int32Array(8);
  function sha256Compress(S, W) {
    let A = S[0], B = S[1], C = S[2], D = S[3], E = S[4], F = S[5], G = S[6], H = S[7];
    let T1 = 0, T2 = 0;
    for (let i = 0; i < 64; i += 2) {
      const j = i & 15;
      let w0 = W[j];
      if (i >= 16) {
        const W15 = W[j + 1 & 15], W2 = W[j + 14 & 15];
        w0 = (w0 + ((W15 >>> 7 | W15 << 25) ^ (W15 >>> 18 | W15 << 14) ^ W15 >>> 3) | 0) + (W[j + 9 & 15] + ((W2 >>> 17 | W2 << 15) ^ (W2 >>> 19 | W2 << 13) ^ W2 >>> 10) | 0) | 0;
        W[j] = w0;
      }
      T1 = ((H + SHA256_K[i] | 0) + w0 | 0) + (G ^ E & (F ^ G)) | 0;
      T1 = T1 + ((E >>> 6 | E << 26) ^ (E >>> 11 | E << 21) ^ (E >>> 25 | E << 7)) | 0;
      T2 = ((A >>> 2 | A << 30) ^ (A >>> 13 | A << 19) ^ (A >>> 22 | A << 10)) + (A & B ^ C & (A ^ B)) | 0;
      H = G;
      G = F;
      F = E;
      E = D + T1 | 0;
      D = C;
      C = B;
      B = A;
      A = T1 + T2 | 0;
      const j1 = i + 1 & 15;
      let w1 = W[j1];
      if (i >= 16) {
        const W15 = W[j1 + 1 & 15], W2 = W[j1 + 14 & 15];
        w1 = (w1 + ((W15 >>> 7 | W15 << 25) ^ (W15 >>> 18 | W15 << 14) ^ W15 >>> 3) | 0) + (W[j1 + 9 & 15] + ((W2 >>> 17 | W2 << 15) ^ (W2 >>> 19 | W2 << 13) ^ W2 >>> 10) | 0) | 0;
        W[j1] = w1;
      }
      T1 = ((H + SHA256_K[i + 1] | 0) + w1 | 0) + (G ^ E & (F ^ G)) | 0;
      T1 = T1 + ((E >>> 6 | E << 26) ^ (E >>> 11 | E << 21) ^ (E >>> 25 | E << 7)) | 0;
      T2 = ((A >>> 2 | A << 30) ^ (A >>> 13 | A << 19) ^ (A >>> 22 | A << 10)) + (A & B ^ C & (A ^ B)) | 0;
      H = G;
      G = F;
      F = E;
      E = D + T1 | 0;
      D = C;
      C = B;
      B = A;
      A = T1 + T2 | 0;
    }
    S[0] = A + S[0] | 0;
    S[1] = B + S[1] | 0;
    S[2] = C + S[2] | 0;
    S[3] = D + S[3] | 0;
    S[4] = E + S[4] | 0;
    S[5] = F + S[5] | 0;
    S[6] = G + S[6] | 0;
    S[7] = H + S[7] | 0;
  }
  function sha256OneShotCore(input, len, IV, outputLen, W, S) {
    S.set(IV);
    for (let start = 0; ; start += 64) {
      const blockLen = Math.min(64, Math.max(0, len - start));
      let pos = 0;
      for (; pos + 4 <= blockLen; pos += 4) {
        const offset = start + pos;
        W[pos >>> 2] = input[offset] << 24 | input[offset + 1] << 16 | input[offset + 2] << 8 | input[offset + 3];
      }
      for (let i = pos >>> 2; i < 16; i++)
        W[i] = 0;
      let word = 0;
      let shift = 24;
      for (; pos < blockLen; pos++, shift -= 8)
        word |= input[start + pos] << shift;
      if (len >= start && blockLen < 64)
        W[pos >>> 2] = word | 128 << shift;
      const last = len - start < 56;
      if (last)
        W[15] = len * 8;
      sha256Compress(S, W);
      if (last)
        break;
    }
    const out = new Uint8Array(outputLen);
    for (let pos = 0; pos < outputLen; pos += 4)
      setBig32(out, pos, S[pos >>> 2]);
    return out;
  }
  function sha256HashOneShot(input, len, IV, outputLen) {
    const shared = !sha256OneShotBusy;
    const W = shared ? SHA256_W : new Int32Array(16);
    const S = shared ? SHA256_S : new Int32Array(8);
    if (shared)
      sha256OneShotBusy = true;
    try {
      return sha256OneShotCore(input, len, IV, outputLen, W, S);
    } finally {
      for (let i = 0; i < 16; i++)
        W[i] = 0;
      for (let i = 0; i < 8; i++)
        S[i] = 0;
      if (shared)
        sha256OneShotBusy = false;
    }
  }
  function sha256Wrap(stateful, IV) {
    const outputLen = stateful.outputLen;
    return _wrapShortHash(stateful, 119, (input, len) => sha256HashOneShot(input, len, IV, outputLen));
  }
  var SHA2_32B = class extends HashMD {
    constructor(outputLen, IV) {
      super(64, outputLen, 8, false);
      // Chaining value in one Int32Array(8), updated in place by the shared sha256Compress().
      __publicField(this, "S");
      const S = new Int32Array(8);
      S.set(IV);
      this.S = S;
    }
    get() {
      return this.S;
    }
    _cloneInto(to) {
      (to || (to = new this.constructor())).S.set(this.S);
      return this._cloneIntoMeta(to);
    }
    process(view, offset) {
      for (let i = 0; i < 16; i++, offset += 4)
        SHA256_W[i] = view.getInt32(offset, false);
      sha256Compress(this.S, SHA256_W);
    }
    roundClean() {
      for (let i = 0; i < 16; i++)
        SHA256_W[i] = 0;
    }
    destroy() {
      this.destroyed = true;
      this.buffer.fill(0);
      for (let i = 0; i < 8; i++)
        this.S[i] = 0;
    }
  };
  var _SHA256 = class extends SHA2_32B {
    constructor() {
      super(32, SHA256_IV);
    }
  };
  var sha256 = /* @__PURE__ */ sha256Wrap(
    /* @__PURE__ */ _createHasher(() => new _SHA256(), /* @__PURE__ */ oidNist(1)),
    SHA256_IV
  );

  // node_modules/@noble/curves/utils.js
  /*! noble-curves - MIT License (c) 2022 Paul Miller (paulmillr.com) */
  function aarray(item, title, inner = () => {
  }) {
    if (!Array.isArray(item))
      throw new TypeError(`"${title}" expected array, got type=${typeof item}`);
    for (let i = 0; i < item.length; i++)
      inner(item[i], `${title}[${i}]`);
    return item;
  }
  var abytes2 = (value, length, title) => abytes(value, length, title);
  var anumber2 = anumber;
  function astring(value, title = "") {
    if (typeof value !== "string") {
      const prefix = title && `"${title}" `;
      throw new TypeError(prefix + "expected string, got type=" + typeof value);
    }
    return value;
  }
  function aobject(value, title = "object") {
    if (value === null || typeof value !== "object" || Array.isArray(value) || ArrayBuffer.isView(value) || Object.prototype.toString.call(value) !== "[object Object]")
      throw new TypeError(title === "object" ? "expected valid options object" : `"${title}" expected object, got type=${typeof value}`);
    return value;
  }
  var hasOwn = (o2, k) => Object.prototype.hasOwnProperty.call(o2, k);
  function _getOwnOption(options, key) {
    const o2 = options;
    if (hasOwn(o2, key))
      return options[key];
    if (!(key in o2))
      return void 0;
    for (let p = Object.getPrototypeOf(o2); p !== null; p = Object.getPrototypeOf(p)) {
      if (!hasOwn(p, key))
        continue;
      if (p === Object.prototype)
        return void 0;
      throw new TypeError(`param "${String(key)}" is invalid: expected own property`);
    }
    return void 0;
  }
  function afunction(value, title) {
    if (typeof value !== "function")
      throw new TypeError(`"${title}" is invalid: expected function, got ${typeof value}`);
    return value;
  }
  var bytesToHex2 = bytesToHex;
  var concatBytes2 = (...arrays) => concatBytes(...arrays);
  var hexToBytes2 = (hex2) => hexToBytes(hex2);
  var isBytes2 = isBytes;
  var randomBytes2 = (bytesLength) => randomBytes(bytesLength);
  var _0n = /* @__PURE__ */ BigInt(0);
  var _1n = /* @__PURE__ */ BigInt(1);
  var atitle2 = (title) => title ? `"${title}" ` : "";
  function abool2(value, title = "") {
    if (typeof value !== "boolean")
      throw new TypeError(atitle2(title) + "expected boolean, got type=" + typeof value);
    return value;
  }
  function abignumber(n) {
    if (typeof n === "bigint") {
      if (!isPosBig(n))
        throw new RangeError("positive bigint expected, got " + n);
    } else
      anumber2(n);
    return n;
  }
  function asafenumber(value, title = "") {
    if (typeof value !== "number") {
      const prefix = title && `"${title}" `;
      throw new TypeError(prefix + "expected number, got type=" + typeof value);
    }
    if (!Number.isSafeInteger(value)) {
      const prefix = title && `"${title}" `;
      throw new RangeError(prefix + "expected safe integer, got " + value);
    }
  }
  function numberToHexUnpadded(num) {
    const hex2 = abignumber(num).toString(16);
    return hex2.length & 1 ? "0" + hex2 : hex2;
  }
  function hexToNumber(hex2) {
    if (typeof hex2 !== "string")
      throw new TypeError("hex string expected, got " + typeof hex2);
    return hex2 === "" ? _0n : BigInt("0x" + hex2);
  }
  function bytesToNumberBE(bytes) {
    return hexToNumber(bytesToHex(bytes));
  }
  function bytesToNumberLE(bytes) {
    return hexToNumber(bytesToHex(copyBytes(abytes(bytes)).reverse()));
  }
  function numberToBytesBE(n, len) {
    anumber(len);
    if (len === 0)
      throw new Error("zero output length is invalid");
    n = abignumber(n);
    const expectedLen = len * 2;
    const hex2 = n.toString(16);
    if (hex2.length > expectedLen)
      throw new RangeError("number is too large");
    return hexToBytes(hex2.padStart(expectedLen, "0"));
  }
  function numberToBytesLE(n, len) {
    return numberToBytesBE(n, len).reverse();
  }
  function copyBytes(bytes) {
    return Uint8Array.from(abytes2(bytes));
  }
  function isPosBig(n) {
    return typeof n === "bigint" && _0n <= n;
  }
  function inRange(n, min, max) {
    return isPosBig(n) && isPosBig(min) && isPosBig(max) && min <= n && n < max;
  }
  function aInRange(title, n, min, max) {
    if (!inRange(n, min, max))
      throw new RangeError("expected valid " + title + ": " + min + " <= n < " + max + ", got " + n);
  }
  function bitLen(n) {
    if (n < _0n)
      throw new Error("expected non-negative bigint, got " + n);
    return n === _0n ? 0 : n.toString(2).length;
  }
  var bitMask = (n) => {
    anumber2(n, "n");
    return (_1n << BigInt(n)) - _1n;
  };
  function createHmacDrbg(hashLen, qByteLen, hmacFn) {
    anumber(hashLen, "hashLen");
    anumber(qByteLen, "qByteLen");
    if (typeof hmacFn !== "function")
      throw new TypeError("hmacFn must be a function");
    const u8n = (len) => new Uint8Array(len);
    const NULL = Uint8Array.of();
    const byte0 = Uint8Array.of(0);
    const byte1 = Uint8Array.of(1);
    const _maxDrbgIters = 1e3;
    let v = u8n(hashLen);
    let k = u8n(hashLen);
    let i = 0;
    const reset = () => {
      v.fill(1);
      k.fill(0);
      i = 0;
    };
    const h = (...msgs) => hmacFn(k, concatBytes2(v, ...msgs));
    const reseed = (seed = NULL) => {
      k = h(byte0, seed);
      v = h();
      if (seed.length === 0)
        return;
      k = h(byte1, seed);
      v = h();
    };
    const gen = () => {
      if (i++ >= _maxDrbgIters)
        throw new Error("drbg: tried max amount of iterations");
      let len = 0;
      const out = [];
      while (len < qByteLen) {
        v = h();
        const sl = v.slice();
        out.push(sl);
        len += v.length;
      }
      return concatBytes2(...out);
    };
    const genUntil = (seed, pred) => {
      reset();
      reseed(seed);
      let res = void 0;
      while ((res = pred(gen())) === void 0)
        reseed();
      reset();
      return res;
    };
    return genUntil;
  }
  function validateObject(object, fields = {}, optFields = {}, title = "object") {
    aobject(object, title);
    aobject(fields, "fields");
    aobject(optFields, "optFields");
    function checkField(fieldName, expectedType, isOpt) {
      const label = title === "object" ? `param "${String(fieldName)}"` : `"${title}.${String(fieldName)}"`;
      let val;
      if (!isOpt && expectedType === "function") {
        val = object[fieldName];
      } else {
        try {
          val = _getOwnOption(object, fieldName);
        } catch {
          throw new TypeError(`${label} is invalid: expected own property`);
        }
      }
      if (isOpt && val === void 0)
        return;
      const current = typeof val;
      if (current !== expectedType || val === null)
        throw new TypeError(`${label} is invalid: expected ${expectedType}, got ${current}`);
    }
    const iter = (f, isOpt) => Object.entries(f).forEach(([k, v]) => checkField(k, v, isOpt));
    iter(fields, false);
    iter(optFields, true);
  }

  // node_modules/@noble/curves/abstract/modular.js
  /*! noble-curves - MIT License (c) 2022 Paul Miller (paulmillr.com) */
  var _0n2 = /* @__PURE__ */ BigInt(0);
  var _1n2 = /* @__PURE__ */ BigInt(1);
  var _2n = /* @__PURE__ */ BigInt(2);
  var _3n = /* @__PURE__ */ BigInt(3);
  var _4n = /* @__PURE__ */ BigInt(4);
  var _5n = /* @__PURE__ */ BigInt(5);
  var _7n = /* @__PURE__ */ BigInt(7);
  var _8n = /* @__PURE__ */ BigInt(8);
  var _9n = /* @__PURE__ */ BigInt(9);
  var _15n = /* @__PURE__ */ BigInt(15);
  var _16n = /* @__PURE__ */ BigInt(16);
  var POW_WINDOWED_MIN = /* @__PURE__ */ BigInt("0x10000000000000000");
  function mod(a2, b) {
    if (b <= _0n2)
      throw new Error("mod: expected positive modulus, got " + b);
    const result = a2 % b;
    return result >= _0n2 ? result : b + result;
  }
  function pow(num, power, modulo) {
    if (modulo <= _1n2)
      throw new Error("pow: expected modulus > 1, got " + modulo);
    if (typeof power !== "bigint")
      throw new TypeError("invalid exponent: expected bigint, got " + typeof power);
    if (power < _0n2)
      throw new Error("invalid exponent, negatives unsupported");
    if (power === _0n2)
      return _1n2;
    if (power === _1n2)
      return num;
    let d = num % modulo;
    if (d < _0n2)
      d += modulo;
    if (power < POW_WINDOWED_MIN) {
      let p2 = _1n2;
      while (power > _0n2) {
        if (power & _1n2)
          p2 = p2 * d % modulo;
        d = d * d % modulo;
        power >>= _1n2;
      }
      return p2;
    }
    const digits = [];
    while (power > _0n2) {
      digits.push(Number(power & _15n));
      power >>= _4n;
    }
    const table = new Array(16);
    table[0] = _1n2;
    table[1] = d;
    for (let i = 2; i < 16; i++)
      table[i] = table[i - 1] * d % modulo;
    let p = table[digits[digits.length - 1]];
    for (let w = digits.length - 2; w >= 0; w--) {
      p = p * p % modulo;
      p = p * p % modulo;
      p = p * p % modulo;
      p = p * p % modulo;
      const digit = digits[w];
      if (digit !== 0)
        p = p * table[digit] % modulo;
    }
    return p;
  }
  function invert(number, modulo) {
    if (number === _0n2)
      throw new Error("invert: expected non-zero number");
    if (modulo <= _1n2)
      throw new Error("invert: expected modulus > 1, got " + modulo);
    let a2 = mod(number, modulo);
    let b = modulo;
    let x = _0n2, u = _1n2;
    while (a2 !== _0n2) {
      const q = b / a2;
      const r = b - a2 * q;
      const m = x - u * q;
      b = a2, a2 = r, x = u, u = m;
    }
    const gcd = b;
    if (gcd !== _1n2)
      throw new Error("invert: does not exist");
    return mod(x, modulo);
  }
  function invertCt(a2, prime) {
    if (prime <= _1n2)
      throw new Error("invertCt: expected prime modulus > 1, got " + prime);
    const an = mod(a2, prime);
    if (an === _0n2)
      throw new Error("invertCt: expected non-zero number");
    const inverse = pow(an, prime - _2n, prime);
    if (mod(an * inverse, prime) !== _1n2)
      throw new Error("invertCt: does not exist");
    return inverse;
  }
  function assertIsSquare(Fp, root, n) {
    const F = Fp;
    if (!F.eql(F.sqr(root), n))
      throw new Error("Cannot find square root");
  }
  function aoddModulus(order, fnName) {
    if ((order & _1n2) === _0n2)
      throw new Error(fnName + ": expected odd modulus, got " + order);
  }
  function sqrt3mod4(Fp, n) {
    const F = Fp;
    const p1div4 = (F.ORDER + _1n2) / _4n;
    const root = F.pow(n, p1div4);
    assertIsSquare(F, root, n);
    return root;
  }
  function sqrt5mod8(Fp, n) {
    const F = Fp;
    const p5div8 = (F.ORDER - _5n) / _8n;
    const n2 = F.mul(n, _2n);
    const v = F.pow(n2, p5div8);
    const nv = F.mul(n, v);
    const i = F.mul(F.mul(nv, _2n), v);
    const root = F.mul(nv, F.sub(i, F.ONE));
    assertIsSquare(F, root, n);
    return root;
  }
  function sqrt9mod16(P) {
    const Fp_ = Field(P);
    const tn = tonelliShanks(P);
    const c1 = tn(Fp_, Fp_.neg(Fp_.ONE));
    const c2 = tn(Fp_, c1);
    const c3 = tn(Fp_, Fp_.neg(c1));
    const c4 = (P + _7n) / _16n;
    return ((Fp, n) => {
      const F = Fp;
      let tv1 = F.pow(n, c4);
      let tv2 = F.mul(tv1, c1);
      const tv3 = F.mul(tv1, c2);
      const tv4 = F.mul(tv1, c3);
      const e1 = F.eql(F.sqr(tv2), n);
      const e2 = F.eql(F.sqr(tv3), n);
      tv1 = F.cmov(tv1, tv2, e1);
      tv2 = F.cmov(tv4, tv3, e2);
      const e3 = F.eql(F.sqr(tv2), n);
      const root = F.cmov(tv1, tv2, e3);
      assertIsSquare(F, root, n);
      return root;
    });
  }
  function tonelliShanks(P) {
    if (P < _3n)
      throw new Error("sqrt is not defined for small field");
    aoddModulus(P, "tonelliShanks");
    let Q = P - _1n2;
    let S = 0;
    while (Q % _2n === _0n2) {
      Q /= _2n;
      S++;
    }
    let Z = _2n;
    const _Fp = Field(P);
    while (FpLegendre(_Fp, Z) === 1) {
      if (Z++ > 1e3)
        throw new Error("Cannot find square root: probably non-prime P");
    }
    if (S === 1)
      return sqrt3mod4;
    let cc = _Fp.pow(Z, Q);
    const Q1div2 = (Q + _1n2) / _2n;
    return function tonelliSlow(Fp, n) {
      const F = Fp;
      if (F.is0(n))
        return n;
      if (FpLegendre(F, n) !== 1)
        throw new Error("Cannot find square root");
      let M = S;
      let c = F.mul(F.ONE, cc);
      let t = F.pow(n, Q);
      let R = F.pow(n, Q1div2);
      while (!F.eql(t, F.ONE)) {
        if (F.is0(t))
          throw new Error("Cannot find square root: probably non-prime P");
        let i = 1;
        let t_tmp = F.sqr(t);
        while (!F.eql(t_tmp, F.ONE)) {
          i++;
          t_tmp = F.sqr(t_tmp);
          if (i === M)
            throw new Error("Cannot find square root");
        }
        const exponent = _1n2 << BigInt(M - i - 1);
        const b = F.pow(c, exponent);
        M = i;
        c = F.sqr(b);
        t = F.mul(t, c);
        R = F.mul(R, b);
      }
      return R;
    };
  }
  function FpSqrt(P) {
    aoddModulus(P, "Fp.sqrt");
    if (P % _4n === _3n)
      return sqrt3mod4;
    if (P % _8n === _5n)
      return sqrt5mod8;
    if (P % _16n === _9n)
      return sqrt9mod16(P);
    return tonelliShanks(P);
  }
  var FIELD_FIELDS = [
    "create",
    "isValid",
    "is0",
    "neg",
    "inv",
    "sqrt",
    "sqr",
    "eql",
    "add",
    "sub",
    "mul",
    "pow",
    "div",
    "addN",
    "subN",
    "mulN",
    "sqrN"
  ];
  function validateField(field) {
    aobject(field, "field");
    if (typeof field.ORDER !== "bigint")
      throw new TypeError('param "ORDER" is invalid: expected bigint, got ' + typeof field.ORDER);
    asafenumber(field.BYTES, "BYTES");
    asafenumber(field.BITS, "BITS");
    for (const name of FIELD_FIELDS)
      afunction(field[name], "field." + name);
    if (field.BYTES < 1 || field.BITS < 1)
      throw new Error("invalid field: expected BYTES/BITS > 0");
    if (field.ORDER <= _1n2)
      throw new Error("invalid field: expected ORDER > 1, got " + field.ORDER);
    return field;
  }
  function FpInvertBatch(Fp, nums, passZero = false) {
    validateField(Fp);
    aarray(nums, "nums");
    abool2(passZero, "passZero");
    const F = Fp;
    const inverted = new Array(nums.length).fill(passZero ? F.ZERO : void 0);
    const multipliedAcc = nums.reduce((acc, num, i) => {
      if (F.is0(num))
        return acc;
      inverted[i] = acc;
      return F.mul(acc, num);
    }, F.ONE);
    const invertedAcc = F.inv(multipliedAcc);
    nums.reduceRight((acc, num, i) => {
      if (F.is0(num))
        return acc;
      inverted[i] = F.mul(acc, inverted[i]);
      return F.mul(acc, num);
    }, invertedAcc);
    return inverted;
  }
  function FpLegendre(Fp, n) {
    validateField(Fp);
    const F = Fp;
    aoddModulus(F.ORDER, "FpLegendre");
    const p1mod2 = (F.ORDER - _1n2) / _2n;
    const powered = F.pow(n, p1mod2);
    const yes = F.eql(powered, F.ONE);
    const zero = F.eql(powered, F.ZERO);
    const no = F.eql(powered, F.neg(F.ONE));
    if (!yes && !zero && !no)
      throw new Error("invalid Legendre symbol result");
    return yes ? 1 : zero ? 0 : -1;
  }
  function nLength(n, nBitLength) {
    if (nBitLength !== void 0)
      anumber2(nBitLength);
    if (n <= _0n2)
      throw new Error("invalid n length: expected positive n, got " + n);
    if (nBitLength !== void 0 && nBitLength < 1)
      throw new Error("invalid n length: expected positive bit length, got " + nBitLength);
    const bits = bitLen(n);
    if (nBitLength !== void 0 && nBitLength < bits)
      throw new Error(`invalid n length: expected nBitLength (${nBitLength}) >= bitLen(n) (${bits})`);
    const _nBitLength = nBitLength !== void 0 ? nBitLength : bits;
    const nByteLength = Math.ceil(_nBitLength / 8);
    return { nBitLength: _nBitLength, nByteLength };
  }
  var FIELD_SQRT = /* @__PURE__ */ new WeakMap();
  var _Field = class {
    constructor(ORDER, opts = {}) {
      __publicField(this, "ORDER");
      __publicField(this, "BITS");
      __publicField(this, "BYTES");
      __publicField(this, "isLE");
      __publicField(this, "ZERO", _0n2);
      __publicField(this, "ONE", _1n2);
      __publicField(this, "_lengths");
      __publicField(this, "_mod");
      if (ORDER <= _1n2)
        throw new Error("invalid field: expected ORDER > 1, got " + ORDER);
      let _nbitLength = void 0;
      this.isLE = false;
      validateObject(opts, {}, {
        BITS: "number",
        sqrt: "function",
        isLE: "boolean",
        allowedLengths: "object",
        modFromBytes: "boolean"
      });
      const BITS = _getOwnOption(opts, "BITS");
      const sqrt = _getOwnOption(opts, "sqrt");
      const isLE = _getOwnOption(opts, "isLE");
      const allowedLengths = _getOwnOption(opts, "allowedLengths");
      const modFromBytes = _getOwnOption(opts, "modFromBytes");
      if (typeof BITS === "number")
        _nbitLength = BITS;
      if (typeof sqrt === "function")
        Object.defineProperty(this, "sqrt", { value: sqrt, enumerable: true });
      if (typeof isLE === "boolean")
        this.isLE = isLE;
      if (allowedLengths)
        this._lengths = Object.freeze(allowedLengths.slice());
      if (typeof modFromBytes === "boolean")
        this._mod = modFromBytes;
      const { nBitLength, nByteLength } = nLength(ORDER, _nbitLength);
      if (nByteLength > 2048)
        throw new Error("invalid field: expected ORDER of <= 2048 bytes");
      this.ORDER = ORDER;
      this.BITS = nBitLength;
      this.BYTES = nByteLength;
      Object.freeze(this);
    }
    create(num) {
      return mod(num, this.ORDER);
    }
    isValid(num) {
      if (typeof num !== "bigint")
        throw new TypeError("invalid field element: expected bigint, got " + typeof num);
      return _0n2 <= num && num < this.ORDER;
    }
    is0(num) {
      return num === _0n2;
    }
    // is valid and invertible
    isValidNot0(num) {
      return !this.is0(num) && this.isValid(num);
    }
    isOdd(num) {
      return (num & _1n2) === _1n2;
    }
    neg(num) {
      return mod(-num, this.ORDER);
    }
    eql(lhs, rhs) {
      return lhs === rhs;
    }
    sqr(num) {
      return mod(num * num, this.ORDER);
    }
    add(lhs, rhs) {
      return mod(lhs + rhs, this.ORDER);
    }
    sub(lhs, rhs) {
      return mod(lhs - rhs, this.ORDER);
    }
    mul(lhs, rhs) {
      return mod(lhs * rhs, this.ORDER);
    }
    pow(num, power) {
      return pow(num, power, this.ORDER);
    }
    div(lhs, rhs) {
      return mod(lhs * invert(rhs, this.ORDER), this.ORDER);
    }
    // Same as above, but doesn't normalize
    sqrN(num) {
      return num * num;
    }
    addN(lhs, rhs) {
      return lhs + rhs;
    }
    subN(lhs, rhs) {
      return lhs - rhs;
    }
    mulN(lhs, rhs) {
      return lhs * rhs;
    }
    inv(num) {
      return invert(num, this.ORDER);
    }
    sqrt(num) {
      let sqrt = FIELD_SQRT.get(this);
      if (!sqrt)
        FIELD_SQRT.set(this, sqrt = FpSqrt(this.ORDER));
      return sqrt(this, num);
    }
    toBytes(num) {
      return this.isLE ? numberToBytesLE(num, this.BYTES) : numberToBytesBE(num, this.BYTES);
    }
    fromBytes(bytes, skipValidation = false) {
      abytes2(bytes);
      abool2(skipValidation, "skipValidation");
      const { _lengths: allowedLengths, BYTES, isLE, ORDER, _mod: modFromBytes } = this;
      if (allowedLengths) {
        if (bytes.length < 1 || !allowedLengths.includes(bytes.length) || bytes.length > BYTES) {
          throw new Error("Field.fromBytes: expected " + allowedLengths + " bytes, got " + bytes.length);
        }
        const padded = new Uint8Array(BYTES);
        padded.set(bytes, isLE ? 0 : padded.length - bytes.length);
        bytes = padded;
      }
      if (bytes.length !== BYTES)
        throw new Error("Field.fromBytes: expected " + BYTES + " bytes, got " + bytes.length);
      let scalar = isLE ? bytesToNumberLE(bytes) : bytesToNumberBE(bytes);
      if (modFromBytes)
        scalar = mod(scalar, ORDER);
      if (!skipValidation) {
        if (!this.isValid(scalar))
          throw new Error("invalid field element: outside of range 0..ORDER");
      }
      return scalar;
    }
    // TODO: we don't need it here, move out to separate fn
    invertBatch(lst) {
      return FpInvertBatch(this, lst, true);
    }
    // We can't move this out because Fp6, Fp12 implement it
    // and it's unclear what to return in there.
    cmov(a2, b, condition) {
      abool2(condition, "condition");
      return condition ? b : a2;
    }
  };
  function Field(ORDER, opts = {}) {
    Object.freeze(_Field.prototype);
    return new _Field(ORDER, opts);
  }
  function getFieldBytesLength(fieldOrder) {
    if (typeof fieldOrder !== "bigint")
      throw new Error("field order must be bigint");
    if (fieldOrder <= _1n2)
      throw new Error("field order must be greater than 1");
    const bitLength = bitLen(fieldOrder - _1n2);
    return Math.ceil(bitLength / 8);
  }
  function getMinHashLength(fieldOrder) {
    const length = getFieldBytesLength(fieldOrder);
    return length + Math.ceil(length / 2);
  }
  function mapHashToField(key, fieldOrder, isLE = false) {
    abytes2(key);
    abool2(isLE, "isLE");
    const len = key.length;
    const fieldLen = getFieldBytesLength(fieldOrder);
    const minLen = Math.max(getMinHashLength(fieldOrder), 16);
    if (len < minLen || len > 1024)
      throw new Error("expected " + minLen + "-1024 bytes of input, got " + len);
    const num = isLE ? bytesToNumberLE(key) : bytesToNumberBE(key);
    const reduced = mod(num, fieldOrder - _1n2) + _1n2;
    return isLE ? numberToBytesLE(reduced, fieldLen) : numberToBytesBE(reduced, fieldLen);
  }

  // node_modules/@noble/curves/abstract/curve.js
  /*! noble-curves - MIT License (c) 2022 Paul Miller (paulmillr.com) */
  var _0n3 = /* @__PURE__ */ BigInt(0);
  var _1n3 = /* @__PURE__ */ BigInt(1);
  var _4n2 = /* @__PURE__ */ BigInt(4);
  var BLIND_BYTES = 16;
  var BLIND_BITS = 128;
  var FW_WINDOW = 5;
  var TABLE_BYTES_MAX = /* @__PURE__ */ (() => 2 ** 31)();
  function validatePointCons(Point) {
    const pc = Point;
    if (typeof pc !== "function")
      throw new TypeError('"Point" expected constructor, got type=' + typeof Point);
    afunction(pc.fromAffine, "Point.fromAffine");
    afunction(pc.fromBytes, "Point.fromBytes");
    afunction(pc.fromHex, "Point.fromHex");
    aobject(pc.BASE, "Point.BASE");
    aobject(pc.ZERO, "Point.ZERO");
    validateField(pc.Fp);
    validateField(pc.Fn);
  }
  function normalizeZ(c, points) {
    validatePointCons(c);
    validateMSMPoints(points, c);
    const invertedZs = FpInvertBatch(c.Fp, points.map((p) => p.Z));
    return points.map((p, i) => c.fromAffine(p.toAffine(invertedZs[i])));
  }
  function validateW(W, bits, min = 1) {
    anumber2(W, "windowSize");
    if (W < min || W > bits)
      throw new RangeError("invalid window size, expected [" + min + ".." + bits + "], got W=" + W);
  }
  function validateTableBytes(numPoints, fpBytes) {
    const bytes = numPoints * (4 * fpBytes + 128);
    if (bytes > TABLE_BYTES_MAX)
      throw new RangeError("invalid window size: table would need ~" + Math.ceil(bytes / 2 ** 20) + " MiB, max " + TABLE_BYTES_MAX / 2 ** 20 + " MiB");
  }
  function probeRandomBytes(randomBytes3, length) {
    if (randomBytes3 === void 0)
      return void 0;
    afunction(randomBytes3, "randomBytes");
    try {
      const probe = randomBytes3(length);
      if (!isBytes2(probe) || probe.length !== length)
        return void 0;
    } catch {
      return void 0;
    }
    return randomBytes3;
  }
  function validateMSMPoints(points, c) {
    aarray(points, "points");
    points.forEach((p, i) => {
      if (!(p instanceof c))
        throw new Error("invalid point at index " + i);
    });
  }
  function validateMSMScalars(scalars, field, maxScalar) {
    if (!Array.isArray(scalars))
      throw new Error("array of scalars expected");
    scalars.forEach((s, i) => {
      const ok = maxScalar === void 0 ? field.isValid(s) : isPosBig(s) && s < maxScalar;
      if (!ok)
        throw new Error("invalid scalar at index " + i);
    });
  }
  var pointWindowSizes = /* @__PURE__ */ new WeakMap();
  function getWindowSize(P) {
    return pointWindowSizes.get(P) || 1;
  }
  function oddMultiples(p, size) {
    const dbl = p.double();
    const t = [p];
    for (let j = 1; j < size; j++)
      t.push(t[j - 1].add(dbl));
    return t;
  }
  function wnafDigits(n, W) {
    const size = 2 ** W;
    const half = size / 2;
    const mask = BigInt(size - 1);
    const d = [];
    while (n > _0n3) {
      let w = 0;
      if (n & _1n3) {
        w = Number(n & mask);
        if (w >= half)
          w -= size;
        n -= BigInt(w);
      }
      d.push(w);
      n >>= _1n3;
    }
    return d;
  }
  function signedWindowDigits(n, W, windows) {
    const size = 2 ** W;
    const half = size / 2;
    const mask = BigInt(size - 1);
    const shiftBy = BigInt(W);
    const d = [];
    for (let w = 0; w < windows; w++) {
      let v = Number(n & mask);
      n >>= shiftBy;
      if (v > half) {
        v -= size;
        n += _1n3;
      }
      d.push(v);
    }
    if (n !== _0n3)
      throw new Error("invalid wnaf");
    return d;
  }
  function wnafWalk(zero, tables, digits) {
    let max = 0;
    for (const d of digits)
      max = Math.max(max, d.length);
    let acc = zero;
    for (let bit = max - 1; bit >= 0; bit--) {
      if (bit !== max - 1)
        acc = acc.double();
      for (let i = 0; i < digits.length; i++) {
        const w = digits[i][bit];
        if (w) {
          const item = tables[i][Math.abs(w) - 1 >> 1];
          acc = acc.add(w < 0 ? item.negate() : item);
        }
      }
    }
    return acc;
  }
  var ScalarMultiplier = class {
    // Parametrized with a given Point class (not individual point)
    constructor(Point, randomBytes3) {
      __publicField(this, "Point");
      __publicField(this, "BASE");
      __publicField(this, "ZERO");
      __publicField(this, "randomBytes");
      __publicField(this, "wnafPrecomputes", /* @__PURE__ */ new WeakMap());
      __publicField(this, "baseCanBeBlinded");
      __publicField(this, "bits");
      validatePointCons(Point);
      this.randomBytes = probeRandomBytes(randomBytes3, BLIND_BYTES);
      this.Point = Point;
      this.BASE = Point.BASE;
      this.ZERO = Point.ZERO;
      this.bits = Point.Fn.BITS;
    }
    /**
     * Creates a signed fixed-window wNAF precomputation table: for every window w, the
     * multiples `[1..2^(W−1)]⋅2^(w⋅W)⋅P`, flattened. All doublings are baked into the table,
     * so cached multiplication is additions-only. `windows = ceil(bits/W) + 1`: the extra
     * window absorbs the final carry of signed-digit recoding.
     * For a 256-bit curve and W=6, the table is 44⋅32 = 1408 points.
     * @param point - Point instance
     * @param W - window size
     * @param bits - scalar bitlength the table must cover
     */
    buildWnafTable(point, W, bits) {
      const windows = Math.ceil(bits / W) + 1;
      const half = 2 ** (W - 1);
      const comp = [];
      let base = point;
      for (let w = 0; w < windows; w++) {
        let acc = base;
        for (let i = 0; i < half; i++) {
          comp.push(acc);
          acc = acc.add(base);
        }
        base = comp[comp.length - 1].double();
      }
      return { W, bits, windows, comp };
    }
    /**
     * Implements ec multiplication using precomputed signed fixed-window wNAF tables.
     * Constant-time: fixed window count with one table addition per window — zero digits feed
     * the fake accumulator — and no doublings; the lookup scans the whole window slice.
     * Scalar bounds are validated by the public entry points ({@link ScalarMultiplier.mulCT},
     * {@link ScalarMultiplier.mulCTBlinded}, {@link ScalarMultiplier.mulUnsafe});
     * signedWindowDigits throws if `n` exceeds the table.
     * @returns real and fake (for const-time) points
     */
    wnafCachedCT(precomputes, n) {
      const { W, windows, comp } = precomputes;
      const half = 2 ** (W - 1);
      const digits = signedWindowDigits(n, W, windows);
      let p = this.ZERO;
      let f = this.BASE;
      for (let w = 0; w < windows; w++) {
        const digit = digits[w];
        const start = w * half;
        const idx = Math.abs(digit) - 1;
        let sel = comp[start];
        for (let i = 1; i < half; i++)
          sel = i === idx ? comp[start + i] : sel;
        const neg = sel.negate();
        if (digit === 0)
          f = f.add(comp[start]);
        else
          p = p.add(digit < 0 ? neg : sel);
      }
      return { p, f };
    }
    // Cache key is point identity plus (W, bits); at most two entries exist per point (public-width
    // `Fn.BITS` and blinded `Fn.BITS + BLIND_BITS`). Callers must not reuse the same point with
    // incompatible `transform(...)` layouts and expect a separate cache entry.
    getWnafPrecomputes(W, point, bits, transform) {
      let entries = this.wnafPrecomputes.get(point);
      let comp = entries?.find((entry) => entry.W === W && entry.bits === bits);
      if (!comp) {
        comp = this.buildWnafTable(point, W, bits);
        if (typeof transform === "function")
          comp = { ...comp, comp: transform(comp.comp) };
        if (!entries) {
          entries = [];
          this.wnafPrecomputes.set(point, entries);
        }
        entries.push(comp);
      }
      return comp;
    }
    assertPoint(point) {
      if (!(point instanceof this.Point))
        throw new TypeError('"point" expected Point instance, got type=' + typeof point);
    }
    // Shared prologue of the constant-time entry points. Rejects scalar 0: in key/signature-style
    // callers a zero scalar means broken upstream plumbing, and concrete Points already reject it.
    // Uses inRange instead of Fn.isValidNot0: validateField() only certifies the arithmetic subset.
    validateMulInput(point, scalar) {
      this.assertPoint(point);
      if (!inRange(scalar, _1n3, this.Point.Fn.ORDER))
        throw new Error("invalid scalar");
    }
    // Constant-time dispatch shared by mulCT / mulCTBlinded. Un-precomputed points (W===1, e.g.
    // ECDH peer keys) skip building a throwaway cached table in favor of a small fixed-window
    // multiply. `n` must be < 2^bits.
    runCT(point, n, bits, transform) {
      const W = getWindowSize(point);
      if (W === 1)
        return this.fixedWindowCT(point, n, bits);
      return this.wnafCachedCT(this.getWnafPrecomputes(W, point, bits, transform), n);
    }
    mulCT(point, scalar, transform) {
      this.validateMulInput(point, scalar);
      return this.runCT(point, scalar, this.bits, transform);
    }
    mulCTBlinded(point, scalar, transform) {
      this.validateMulInput(point, scalar);
      if (this.randomBytes === void 0)
        throw new Error("randomBytes is required for scalar blinding");
      const bits = this.Point.Fn.BITS + BLIND_BITS;
      const blind = this.randomBytes(BLIND_BYTES);
      if (!isBytes2(blind) || blind.length !== BLIND_BYTES)
        throw new Error("randomBytes returned invalid byte array");
      blind[0] = blind[0] & 63 | 128;
      const n = scalar + bytesToNumberBE(blind) * this.Point.Fn.ORDER;
      return this.runCT(point, n, bits, transform);
    }
    /**
     * Constant-time multiplication `n*point` for an un-precomputed point, via a small fixed window.
     * A cached wNAF table only pays off when reused; a flat 2^FW_WINDOW table (`size-1` adds) is
     * far cheaper to build for a single use. The point-operation sequence is independent of `n`:
     * build the table, then per window exactly FW_WINDOW doublings, a data-oblivious scan over
     * every table entry, and one addition (adds the identity when the window digit is 0 — never
     * skipped).
     *
     * `n` must be `< 2^bits`. Assumes complete addition (adding the identity costs the same as any
     * add), which holds for the Weierstrass/Edwards point types used here. The table is left in
     * projective form (no normalizeZ): normalizing this small a table costs more than the
     * mixed-add savings it would buy for a single multiply.
     * @returns real point `p`; `f` duplicates it only to match {@link wnafCachedCT}'s return shape
     * (this path needs no fake accumulator — its op-count is already scalar-independent).
     */
    fixedWindowCT(point, n, bits) {
      const W = FW_WINDOW;
      const size = 1 << W;
      const mask = bitMask(W);
      const table = new Array(size);
      table[0] = this.ZERO;
      for (let i = 1; i < size; i++)
        table[i] = table[i - 1].add(point);
      const windows = Math.ceil(bits / W);
      let acc = this.ZERO;
      for (let window = windows - 1; window >= 0; window--) {
        if (window !== windows - 1)
          for (let d = 0; d < W; d++)
            acc = acc.double();
        const digit = Number(n >> BigInt(window * W) & mask);
        let sel = table[0];
        for (let i = 1; i < size; i++)
          sel = i === digit ? table[i] : sel;
        acc = acc.add(sel);
      }
      return { p: acc, f: acc };
    }
    shouldBlind(point, cofactor) {
      if (this.randomBytes === void 0)
        return false;
      if (cofactor === _1n3)
        return true;
      if (point !== this.BASE)
        return false;
      if (this.baseCanBeBlinded === void 0)
        this.baseCanBeBlinded = this.mulUnsafe(this.BASE, this.Point.Fn.ORDER).is0();
      return this.baseCanBeBlinded;
    }
    mulSecret(point, scalar, cofactor, transform) {
      return this.shouldBlind(point, cofactor) ? this.mulCTBlinded(point, scalar, transform) : this.mulCT(point, scalar, transform);
    }
    mulUnsafe(point, scalar, transform) {
      this.assertPoint(point);
      if (!isPosBig(scalar))
        throw new Error("invalid scalar");
      const W = getWindowSize(point);
      if (W === 1 || scalar >= this.Point.Fn.ORDER)
        return mulAddUnsafe(this.Point, [point], [scalar], true);
      const precomputes = this.getWnafPrecomputes(W, point, this.bits, transform);
      return this.wnafCachedCT(precomputes, scalar).p;
    }
    // Remembers the window size used for precomputed wNAF multiplication of the given point
    // and drops any previously built tables. Usually only the base point is precomputed.
    // W=1 resets the point to the un-precomputed (table-less) paths.
    // W is additionally capped so tables stay under ~2 GiB ({@link TABLE_BYTES_MAX}).
    setWindowSize(point, W) {
      this.assertPoint(point);
      validateW(W, this.bits);
      const windows = Math.ceil((this.bits + BLIND_BITS) / W) + 1;
      validateTableBytes(windows * 2 ** (W - 1), this.Point.Fp.BYTES);
      pointWindowSizes.set(point, W);
      this.wnafPrecomputes.delete(point);
    }
    // True when a window size is set: tables themselves are built lazily on first multiply.
    hasWindowSize(point) {
      return getWindowSize(point) !== 1;
    }
  };
  function mulAddUnsafe(c, points, scalars, allowOversized = false) {
    validatePointCons(c);
    validateMSMPoints(points, c);
    abool2(allowOversized, "allowOversized");
    validateMSMScalars(scalars, c.Fn, allowOversized ? c.Fn.ORDER ** _4n2 : void 0);
    if (points.length !== scalars.length)
      throw new Error("arrays of points and scalars must have equal length");
    const tables = points.map((p) => oddMultiples(p, 4));
    const digits = scalars.map((n) => wnafDigits(n, 4));
    return wnafWalk(c.ZERO, tables, digits);
  }
  function createField(order, field, isLE) {
    if (field) {
      if (field.ORDER !== order)
        throw new Error("Field.ORDER must match order: Fp == p, Fn == n");
      validateField(field);
      return field;
    } else {
      return Field(order, { isLE });
    }
  }
  function createCurveFields(type, CURVE, curveOpts = {}, FpFnLE) {
    if (type !== "weierstrass" && type !== "edwards")
      throw new Error('expected curve type "weierstrass" or "edwards"');
    if (FpFnLE === void 0)
      FpFnLE = type === "edwards";
    if (!CURVE || typeof CURVE !== "object")
      throw new Error(`expected valid ${type} CURVE object`);
    validateObject(curveOpts);
    const _b = type === "weierstrass" ? "b" : "d";
    const own = {};
    for (const p of ["p", "n", "h", "Gx", "Gy", "a", _b]) {
      const val = _getOwnOption(CURVE, p);
      if (val !== void 0)
        own[p] = val;
    }
    for (const p of ["p", "n", "h"]) {
      const val = own[p];
      if (!(isPosBig(val) && val !== _0n3))
        throw new Error(`CURVE.${p} must be positive bigint`);
    }
    const Fp = createField(own.p, _getOwnOption(curveOpts, "Fp"), FpFnLE);
    const Fn = createField(own.n, _getOwnOption(curveOpts, "Fn"), FpFnLE);
    for (const p of ["Gx", "Gy", "a", _b]) {
      if (!Fp.isValid(own[p]))
        throw new Error(`CURVE.${p} must be valid field element of CURVE.Fp`);
    }
    CURVE = Object.freeze({ ...CURVE, ...own });
    return { CURVE, Fp, Fn };
  }
  function createKeygen(randomSecretKey, getPublicKey) {
    return function keygen(seed) {
      const secretKey = randomSecretKey(seed);
      return { secretKey, publicKey: getPublicKey(secretKey) };
    };
  }

  // node_modules/@noble/hashes/hmac.js
  var _HMAC = class {
    constructor(hash, key) {
      __publicField(this, "oHash");
      __publicField(this, "iHash");
      __publicField(this, "blockLen");
      __publicField(this, "outputLen");
      __publicField(this, "canXOF", false);
      __publicField(this, "finished", false);
      __publicField(this, "destroyed", false);
      ahash(hash);
      abytes(key, void 0, "key");
      this.iHash = hash.create();
      if (typeof this.iHash.update !== "function")
        throw new Error("expected Hash instance");
      this.blockLen = this.iHash.blockLen;
      this.outputLen = this.iHash.outputLen;
      const blockLen = this.blockLen;
      const pad = new Uint8Array(blockLen);
      let hashedKey;
      let oHash;
      try {
        if (key.length > blockLen) {
          const keyHash = hash.create();
          try {
            hashedKey = new Uint8Array(_checkOutputLength(keyHash.outputLen));
            keyHash.update(key).digestInto(hashedKey);
          } finally {
            keyHash.destroy();
          }
        }
        pad.set(hashedKey ?? key);
        for (let i = 0; i < pad.length; i++)
          pad[i] ^= 54;
        this.iHash.update(pad);
        this.oHash = oHash = hash.create();
        for (let i = 0; i < pad.length; i++)
          pad[i] ^= 54 ^ 92;
        oHash.update(pad);
      } catch (error) {
        this.iHash.destroy();
        oHash?.destroy();
        throw error;
      } finally {
        clean(pad);
        if (hashedKey)
          clean(hashedKey);
      }
    }
    update(buf) {
      aexists(this);
      this.iHash.update(buf);
      return this;
    }
    digestInto(out) {
      aexists(this);
      aoutput(out, this);
      this.finished = true;
      const buf = out.subarray(0, this.outputLen);
      this.iHash.digestInto(buf);
      this.oHash.update(buf);
      this.oHash.digestInto(buf);
      this.destroy();
    }
    digest() {
      aexists(this);
      return _digestOutput(this);
    }
    _cloneInto(to) {
      const existing = to;
      to || (to = Object.create(Object.getPrototypeOf(this), {}));
      const { oHash, iHash, finished, destroyed, blockLen, outputLen, canXOF } = this;
      to = to;
      to.finished = finished;
      to.destroyed = destroyed;
      to.blockLen = blockLen;
      to.outputLen = outputLen;
      to.canXOF = canXOF;
      to.oHash = oHash._cloneInto(existing?.oHash);
      to.iHash = iHash._cloneInto(existing?.iHash);
      return to;
    }
    clone() {
      return this._cloneInto();
    }
    destroy() {
      this.destroyed = true;
      this.oHash.destroy();
      this.iHash.destroy();
    }
  };
  var hmac = /* @__PURE__ */ (() => {
    const hmac_ = ((hash, key, message) => _hashOnce(new _HMAC(hash, key), message));
    hmac_.create = (hash, key) => new _HMAC(hash, key);
    return hmac_;
  })();

  // node_modules/@noble/curves/abstract/der.js
  /*! noble-curves - MIT License (c) 2022 Paul Miller (paulmillr.com) */
  var _0n4 = /* @__PURE__ */ BigInt(0);
  var DERErr = class extends Error {
    constructor(m = "") {
      super(m);
    }
  };
  var _DER = {
    // asn.1 DER encoding utils
    Err: DERErr,
    // Basic building block is TLV (Tag-Length-Value)
    _tlv: {
      encode: (tag, data) => {
        const { Err: E } = _DER;
        asafenumber(tag, "tag");
        if (tag < 0 || tag > 255)
          throw new E("tlv.encode: wrong tag");
        astring(data, "data");
        if (data.length & 1)
          throw new E("tlv.encode: unpadded data");
        const dataLen = data.length / 2;
        const len = numberToHexUnpadded(dataLen);
        if (len.length / 2 & 128)
          throw new E("tlv.encode: long form length too big");
        const lenLen = dataLen > 127 ? numberToHexUnpadded(len.length / 2 | 128) : "";
        const t = numberToHexUnpadded(tag);
        return t + lenLen + len + data;
      },
      // v - value, l - left bytes (unparsed)
      decode(tag, data) {
        const { Err: E } = _DER;
        data = abytes2(data, void 0, "DER data");
        let pos = 0;
        if (tag < 0 || tag > 255)
          throw new E("tlv.decode: wrong tag");
        if (data.length < 2 || data[pos++] !== tag)
          throw new E("tlv.decode: wrong tlv");
        const first = data[pos++];
        const isLong = !!(first & 128);
        let length = 0;
        if (!isLong)
          length = first;
        else {
          const lenLen = first & 127;
          if (!lenLen)
            throw new E("tlv.decode(long): indefinite length not supported");
          if (lenLen > 4)
            throw new E("tlv.decode(long): byte length is too big");
          const lengthBytes = data.subarray(pos, pos + lenLen);
          if (lengthBytes.length !== lenLen)
            throw new E("tlv.decode: length bytes not complete");
          if (lengthBytes[0] === 0)
            throw new E("tlv.decode(long): zero leftmost byte");
          for (const b of lengthBytes)
            length = length << 8 | b;
          pos += lenLen;
          if (length < 128)
            throw new E("tlv.decode(long): not minimal encoding");
        }
        const v = data.subarray(pos, pos + length);
        if (v.length !== length)
          throw new E("tlv.decode: wrong value length");
        return { v, l: data.subarray(pos + length) };
      }
    },
    // https://crypto.stackexchange.com/a/57734 Leftmost bit of first byte is 'negative' flag,
    // since we always use positive integers here. It must always be empty:
    // - add zero byte if exists
    // - if next byte doesn't have a flag, leading zero is not allowed (minimal encoding)
    _int: {
      encode(num) {
        const { Err: E } = _DER;
        abignumber(num);
        if (num < _0n4)
          throw new E("integer: negative integers are not allowed");
        let hex2 = numberToHexUnpadded(num);
        if (Number.parseInt(hex2[0], 16) & 8)
          hex2 = "00" + hex2;
        if (hex2.length & 1)
          throw new E("unexpected DER parsing assertion: unpadded hex");
        return hex2;
      },
      decode(data) {
        const { Err: E } = _DER;
        if (data.length < 1)
          throw new E("invalid signature integer: empty");
        if (data[0] & 128)
          throw new E("invalid signature integer: negative");
        if (data.length > 1 && data[0] === 0 && !(data[1] & 128))
          throw new E("invalid signature integer: unnecessary leading zero");
        return bytesToNumberBE(data);
      }
    },
    toSig(bytes, maxScalarBytes) {
      const { Err: E, _int: int, _tlv: tlv } = _DER;
      if (maxScalarBytes !== void 0) {
        anumber2(maxScalarBytes, "maxScalarBytes");
        if (maxScalarBytes < 1)
          throw new E("invalid signature: maxScalarBytes must be positive");
      }
      const data = abytes2(bytes, void 0, "signature");
      const { v: seqBytes, l: seqLeftBytes } = tlv.decode(48, data);
      if (seqLeftBytes.length)
        throw new E("invalid signature: left bytes after parsing");
      const { v: rBytes, l: rLeftBytes } = tlv.decode(2, seqBytes);
      const { v: sBytes, l: sLeftBytes } = tlv.decode(2, rLeftBytes);
      if (sLeftBytes.length)
        throw new E("invalid signature: left bytes after parsing");
      if (maxScalarBytes !== void 0 && (rBytes.length > maxScalarBytes || sBytes.length > maxScalarBytes))
        throw new E("invalid signature: integer too large");
      return { r: int.decode(rBytes), s: int.decode(sBytes) };
    },
    hexFromSig(sig) {
      const { _tlv: tlv, _int: int } = _DER;
      validateObject(sig, { r: "bigint", s: "bigint" }, {}, "sig");
      const rs = tlv.encode(2, int.encode(sig.r));
      const ss = tlv.encode(2, int.encode(sig.s));
      const seq = rs + ss;
      return tlv.encode(48, seq);
    }
  };
  var DER = /* @__PURE__ */ (() => {
    Object.freeze(_DER._tlv);
    Object.freeze(_DER._int);
    return Object.freeze(_DER);
  })();

  // node_modules/@noble/curves/abstract/weierstrass.js
  /*! noble-curves - MIT License (c) 2022 Paul Miller (paulmillr.com) */
  var divNearest = (num, den) => (num + (num >= 0 ? den : -den) / _2n2) / den;
  function _splitEndoScalar(k, basis, n) {
    aInRange("scalar", k, _0n5, n);
    const [[a1, b1], [a2, b2]] = basis;
    const c1 = divNearest(b2 * k, n);
    const c2 = divNearest(-b1 * k, n);
    let k1 = k - c1 * a1 - c2 * a2;
    let k2 = -c1 * b1 - c2 * b2;
    const k1neg = k1 < _0n5;
    const k2neg = k2 < _0n5;
    if (k1neg)
      k1 = -k1;
    if (k2neg)
      k2 = -k2;
    const MAX_NUM = bitMask(Math.ceil(bitLen(n) / 2)) + _1n4;
    if (k1 < _0n5 || k1 >= MAX_NUM || k2 < _0n5 || k2 >= MAX_NUM) {
      throw new Error("splitScalar (endomorphism): failed for k");
    }
    return { k1neg, k1, k2neg, k2 };
  }
  function validateSigFormat(format) {
    if (typeof format !== "string")
      throw new TypeError("Signature format must be a string, got type=" + typeof format);
    if (!["compact", "recovered", "der"].includes(format))
      throw new RangeError('Signature format must be "compact", "recovered", or "der"');
    return format;
  }
  function validateSigOpts(opts, def) {
    validateObject(opts);
    const optsn = {};
    for (let optName of Object.keys(def)) {
      const value = _getOwnOption(opts, optName);
      optsn[optName] = value === void 0 ? def[optName] : value;
    }
    abool2(optsn.lowS, "lowS");
    abool2(optsn.prehash, "prehash");
    if (optsn.format !== void 0)
      validateSigFormat(optsn.format);
    return optsn;
  }
  var _0n5 = /* @__PURE__ */ BigInt(0);
  var _1n4 = /* @__PURE__ */ BigInt(1);
  var _2n2 = /* @__PURE__ */ BigInt(2);
  var _3n2 = /* @__PURE__ */ BigInt(3);
  var _4n3 = /* @__PURE__ */ BigInt(4);
  function weierstrass(params, extraOpts = {}) {
    const validated = createCurveFields("weierstrass", params, extraOpts);
    const Fp = validated.Fp;
    const Fn = validated.Fn;
    let CURVE = validated.CURVE;
    const { h: cofactor, n: CURVE_ORDER } = CURVE;
    validateObject(extraOpts, {}, {
      allowInfinityPoint: "boolean",
      clearCofactor: "function",
      isTorsionFree: "function",
      fromBytes: "function",
      toBytes: "function",
      endo: "object",
      randomBytes: "function"
    });
    const endoOpts = _getOwnOption(extraOpts, "endo");
    const allowInfinityPoint = _getOwnOption(extraOpts, "allowInfinityPoint");
    const clearCofactor = _getOwnOption(extraOpts, "clearCofactor");
    const isTorsionFree = _getOwnOption(extraOpts, "isTorsionFree");
    const fromBytes = _getOwnOption(extraOpts, "fromBytes");
    const toBytes = _getOwnOption(extraOpts, "toBytes");
    const randomBytes3 = _getOwnOption(extraOpts, "randomBytes") ?? randomBytes2;
    let endo;
    if (endoOpts) {
      const beta = _getOwnOption(endoOpts, "beta");
      const basises = _getOwnOption(endoOpts, "basises");
      if (!Fp.is0(CURVE.a) || typeof beta !== "bigint" || !Array.isArray(basises)) {
        throw new Error('invalid endo: expected "beta": bigint and "basises": array');
      }
      endo = { beta, basises: basises.map((basis) => [...basis]) };
    }
    const lengths = getWLengths(Fp, Fn);
    function assertCompressionIsSupported() {
      if (!Fp.isOdd)
        throw new Error("compression is not supported: Field does not have .isOdd()");
    }
    function pointToBytes(_c, point, isCompressed) {
      if (point.is0()) {
        if (!allowInfinityPoint)
          throw new RangeError("bad point: ZERO");
        return Uint8Array.of(0);
      }
      const { x, y } = point.toAffine();
      const bx = Fp.toBytes(x);
      abool2(isCompressed, "isCompressed");
      if (isCompressed) {
        assertCompressionIsSupported();
        const hasEvenY = !Fp.isOdd(y);
        return concatBytes2(pprefix(hasEvenY), bx);
      } else {
        return concatBytes2(Uint8Array.of(4), bx, Fp.toBytes(y));
      }
    }
    function pointFromBytes(bytes) {
      abytes2(bytes, void 0, "Point");
      const { publicKey: comp, publicKeyUncompressed: uncomp } = lengths;
      const length = bytes.length;
      const head = bytes[0];
      const tail = bytes.subarray(1);
      if (allowInfinityPoint && length === 1 && head === 0)
        return { x: Fp.ZERO, y: Fp.ZERO };
      if (length === comp && (head === 2 || head === 3)) {
        const x = Fp.fromBytes(tail);
        if (!Fp.isValid(x))
          throw new RangeError("bad point: is not on curve, wrong x");
        const y2 = weierstrassEquation(x);
        let y;
        try {
          y = Fp.sqrt(y2);
        } catch (sqrtError) {
          const err = sqrtError instanceof Error ? ": " + sqrtError.message : "";
          throw new RangeError("bad point: is not on curve, sqrt error" + err);
        }
        if (Fp.is0(y))
          throw new RangeError("bad point: y=0");
        assertCompressionIsSupported();
        const evenY = Fp.isOdd(y);
        const evenH = (head & 1) === 1;
        if (evenH !== evenY)
          y = Fp.neg(y);
        return { x, y };
      } else if (length === uncomp && head === 4) {
        const L = Fp.BYTES;
        const x = Fp.fromBytes(tail.subarray(0, L));
        const y = Fp.fromBytes(tail.subarray(L, L * 2));
        if (!isValidXY(x, y))
          throw new RangeError("bad point: is not on curve");
        if (Fp.is0(y))
          throw new RangeError("bad point: y=0");
        return { x, y };
      } else {
        throw new RangeError(`bad point: got length ${length}, expected compressed=${comp} or uncompressed=${uncomp}`);
      }
    }
    const encodePoint = toBytes === void 0 ? pointToBytes : toBytes;
    const decodePoint = fromBytes === void 0 ? pointFromBytes : fromBytes;
    const b3 = Fp.mul(CURVE.b, _3n2);
    const mulA = Fp.is0(CURVE.a) ? (_) => Fp.ZERO : (x) => Fp.mul(CURVE.a, x);
    const isAm3 = Fp.eql(CURVE.a, Fp.neg(Fp.mul(Fp.ONE, _3n2)));
    const B = CURVE.b;
    function weierstrassEquation(x) {
      const x2 = Fp.sqr(x);
      const x3 = Fp.mul(x2, x);
      return Fp.add(Fp.add(x3, Fp.mul(x, CURVE.a)), CURVE.b);
    }
    function isValidXY(x, y) {
      const left = Fp.sqr(y);
      const right = weierstrassEquation(x);
      return Fp.eql(left, right);
    }
    if (!isValidXY(CURVE.Gx, CURVE.Gy))
      throw new Error("bad curve params: generator point");
    const _4a3 = Fp.mul(Fp.pow(CURVE.a, _3n2), _4n3);
    const _27b2 = Fp.mul(Fp.sqr(CURVE.b), BigInt(27));
    if (Fp.is0(Fp.add(_4a3, _27b2)))
      throw new Error("bad curve params: a or b");
    function acoord(title, n, banZero = false) {
      if (!Fp.isValid(n) || banZero && Fp.is0(n))
        throw new RangeError(`bad point coordinate ${title}`);
      return typeof n === "object" && n !== null ? Fp.create(n) : n;
    }
    function aprjpoint(other) {
      if (!(other instanceof Point))
        throw new Error("Weierstrass Point expected");
    }
    function splitEndoScalarN(k) {
      if (!endo || !endo.basises)
        throw new Error("no endo");
      return _splitEndoScalar(k, endo.basises, Fn.ORDER);
    }
    function pushWnafPair(points, scalars, p, k) {
      if (!Fn.isValid(k))
        throw new RangeError("invalid scalar: out of range");
      if (endo) {
        const { k1neg, k1, k2neg, k2 } = splitEndoScalarN(k);
        const psi = new Point(Fp.mul(p.X, endo.beta), p.Y, p.Z);
        points.push(k1neg ? p.negate() : p, k2neg ? psi.negate() : psi);
        scalars.push(k1, k2);
      } else {
        points.push(p);
        scalars.push(k);
      }
    }
    const validityCache = /* @__PURE__ */ new WeakSet();
    const _Point = class _Point {
      /** Does NOT validate if the point is valid. Use `.assertValidity()`. */
      constructor(X, Y, Z) {
        __publicField(this, "X");
        __publicField(this, "Y");
        __publicField(this, "Z");
        this.X = acoord("x", X);
        this.Y = acoord("y", Y, true);
        this.Z = acoord("z", Z);
        Object.freeze(this);
      }
      static CURVE() {
        return CURVE;
      }
      /** Does NOT validate if the point is valid. Use `.assertValidity()`. */
      static fromAffine(p) {
        const { x, y } = p || {};
        if (!p || !Fp.isValid(x) || !Fp.isValid(y))
          throw new Error("invalid affine point");
        if (p instanceof _Point)
          throw new Error("projective point not allowed");
        if (Fp.is0(x) && Fp.is0(y))
          return _Point.ZERO;
        return new _Point(x, y, Fp.ONE);
      }
      static fromBytes(bytes) {
        const P = _Point.fromAffine(decodePoint(abytes2(bytes, void 0, "point")));
        P.assertValidity();
        return P;
      }
      static fromHex(hex2) {
        return _Point.fromBytes(hexToBytes2(hex2));
      }
      get x() {
        return this.toAffine().x;
      }
      get y() {
        return this.toAffine().y;
      }
      /**
       * @param isLazy - true will defer table computation until the first multiplication
       */
      precompute(windowSize = 6, isLazy = true) {
        abool2(isLazy, "isLazy");
        wnaf.setWindowSize(this, windowSize);
        if (!isLazy)
          this.multiply(_3n2);
        return this;
      }
      // TODO: return `this`
      /** A point on curve is valid if it conforms to equation. */
      assertValidity() {
        const p = this;
        if (p.is0()) {
          if (allowInfinityPoint && Fp.is0(p.X) && Fp.is0(p.Z))
            return;
          throw new RangeError("bad point: ZERO");
        }
        if (validityCache.has(p))
          return;
        const { X, Y, Z } = p;
        const Z2 = Fp.sqr(Z);
        const left = Fp.mul(Fp.sqr(Y), Z);
        const X3 = Fp.mul(Fp.sqr(X), X);
        const right = Fp.add(Fp.add(X3, mulA(Fp.mul(X, Z2))), Fp.mul(CURVE.b, Fp.mul(Z2, Z)));
        if (!Fp.eql(left, right))
          throw new RangeError("bad point: equation left != right");
        if (!p.isTorsionFree())
          throw new RangeError("bad point: not in prime-order subgroup");
        validityCache.add(p);
      }
      hasEvenY() {
        const { y } = this.toAffine();
        if (!Fp.isOdd)
          throw new Error("Field doesn't support isOdd");
        return !Fp.isOdd(y);
      }
      /** Compare one point to another. */
      equals(other) {
        aprjpoint(other);
        const { X: X1, Y: Y1, Z: Z1 } = this;
        const { X: X2, Y: Y2, Z: Z2 } = other;
        const U1 = Fp.eql(Fp.mul(X1, Z2), Fp.mul(X2, Z1));
        const U2 = Fp.eql(Fp.mul(Y1, Z2), Fp.mul(Y2, Z1));
        return U1 && U2;
      }
      /** Flips point to one corresponding to (x, -y) in Affine coordinates. */
      negate() {
        return new _Point(this.X, Fp.neg(this.Y), this.Z);
      }
      // Renes-Costello-Batina exception-free doubling formula.
      // There is 30% faster Jacobian formula, but it is not complete.
      // https://eprint.iacr.org/2015/1060, algorithm 3
      // Cost: 8M + 3S + 3*a + 2*b3 + 15add.
      double() {
        const { X: X1, Y: Y1, Z: Z1 } = this;
        if (isAm3) {
          let t02 = Fp.sqr(X1), t12 = Fp.sqr(Y1), t22 = Fp.sqr(Z1);
          let t32 = Fp.mul(X1, Y1);
          t32 = Fp.addN(t32, t32);
          let Z32 = Fp.mul(X1, Z1);
          Z32 = Fp.addN(Z32, Z32);
          let Y32 = Fp.mul(B, t22);
          Y32 = Fp.subN(Y32, Z32);
          let X32 = Fp.addN(Y32, Y32);
          Y32 = Fp.addN(X32, Y32);
          X32 = Fp.subN(t12, Y32);
          Y32 = Fp.addN(t12, Y32);
          Y32 = Fp.mul(X32, Y32);
          X32 = Fp.mul(X32, t32);
          t32 = Fp.addN(t22, t22);
          t22 = Fp.addN(t22, t32);
          Z32 = Fp.mul(B, Z32);
          Z32 = Fp.subN(Z32, t22);
          Z32 = Fp.subN(Z32, t02);
          t32 = Fp.addN(Z32, Z32);
          Z32 = Fp.addN(Z32, t32);
          t32 = Fp.addN(t02, t02);
          t02 = Fp.addN(t32, t02);
          t02 = Fp.subN(t02, t22);
          t02 = Fp.mul(t02, Z32);
          Y32 = Fp.add(Y32, t02);
          t02 = Fp.mul(Y1, Z1);
          t02 = Fp.addN(t02, t02);
          Z32 = Fp.mul(t02, Z32);
          X32 = Fp.sub(X32, Z32);
          Z32 = Fp.mul(t02, t12);
          Z32 = Fp.add(Z32, Z32);
          Z32 = Fp.add(Z32, Z32);
          return new _Point(X32, Y32, Z32);
        }
        let X3 = Fp.ZERO, Y3 = Fp.ZERO, Z3 = Fp.ZERO;
        let t0 = Fp.mul(X1, X1);
        let t1 = Fp.mul(Y1, Y1);
        let t2 = Fp.mul(Z1, Z1);
        let t3 = Fp.mul(X1, Y1);
        t3 = Fp.add(t3, t3);
        Z3 = Fp.mul(X1, Z1);
        Z3 = Fp.add(Z3, Z3);
        X3 = mulA(Z3);
        Y3 = Fp.mul(b3, t2);
        Y3 = Fp.add(X3, Y3);
        X3 = Fp.sub(t1, Y3);
        Y3 = Fp.add(t1, Y3);
        Y3 = Fp.mul(X3, Y3);
        X3 = Fp.mul(t3, X3);
        Z3 = Fp.mul(b3, Z3);
        t2 = mulA(t2);
        t3 = Fp.sub(t0, t2);
        t3 = mulA(t3);
        t3 = Fp.add(t3, Z3);
        Z3 = Fp.add(t0, t0);
        t0 = Fp.add(Z3, t0);
        t0 = Fp.add(t0, t2);
        t0 = Fp.mul(t0, t3);
        Y3 = Fp.add(Y3, t0);
        t2 = Fp.mul(Y1, Z1);
        t2 = Fp.add(t2, t2);
        t0 = Fp.mul(t2, t3);
        X3 = Fp.sub(X3, t0);
        Z3 = Fp.mul(t2, t1);
        Z3 = Fp.add(Z3, Z3);
        Z3 = Fp.add(Z3, Z3);
        return new _Point(X3, Y3, Z3);
      }
      // Renes-Costello-Batina exception-free addition formula.
      // There is 30% faster Jacobian formula, but it is not complete.
      // https://eprint.iacr.org/2015/1060, algorithm 1
      // Cost: 12M + 0S + 3*a + 3*b3 + 23add.
      add(other) {
        aprjpoint(other);
        const { X: X1, Y: Y1, Z: Z1 } = this;
        const { X: X2, Y: Y2, Z: Z2 } = other;
        if (isAm3) {
          let t02 = Fp.mul(X1, X2), t12 = Fp.mul(Y1, Y2), t22 = Fp.mul(Z1, Z2);
          let t32 = Fp.addN(X1, Y1);
          let t42 = Fp.addN(X2, Y2);
          t32 = Fp.mul(t32, t42);
          t42 = Fp.addN(t02, t12);
          t32 = Fp.subN(t32, t42);
          t42 = Fp.addN(Y1, Z1);
          let X32 = Fp.addN(Y2, Z2);
          t42 = Fp.mul(t42, X32);
          X32 = Fp.addN(t12, t22);
          t42 = Fp.subN(t42, X32);
          X32 = Fp.addN(X1, Z1);
          let Y32 = Fp.addN(X2, Z2);
          X32 = Fp.mul(X32, Y32);
          Y32 = Fp.addN(t02, t22);
          Y32 = Fp.subN(X32, Y32);
          let Z32 = Fp.mul(B, t22);
          X32 = Fp.subN(Y32, Z32);
          Z32 = Fp.addN(X32, X32);
          X32 = Fp.addN(X32, Z32);
          Z32 = Fp.subN(t12, X32);
          X32 = Fp.addN(t12, X32);
          Y32 = Fp.mul(B, Y32);
          t12 = Fp.addN(t22, t22);
          t22 = Fp.addN(t12, t22);
          Y32 = Fp.subN(Y32, t22);
          Y32 = Fp.subN(Y32, t02);
          t12 = Fp.addN(Y32, Y32);
          Y32 = Fp.addN(t12, Y32);
          t12 = Fp.addN(t02, t02);
          t02 = Fp.addN(t12, t02);
          t02 = Fp.subN(t02, t22);
          t12 = Fp.mul(t42, Y32);
          t22 = Fp.mul(t02, Y32);
          Y32 = Fp.mul(X32, Z32);
          Y32 = Fp.add(Y32, t22);
          X32 = Fp.mul(t32, X32);
          X32 = Fp.sub(X32, t12);
          Z32 = Fp.mul(t42, Z32);
          t12 = Fp.mul(t32, t02);
          Z32 = Fp.add(Z32, t12);
          return new _Point(X32, Y32, Z32);
        }
        let X3 = Fp.ZERO, Y3 = Fp.ZERO, Z3 = Fp.ZERO;
        let t0 = Fp.mul(X1, X2);
        let t1 = Fp.mul(Y1, Y2);
        let t2 = Fp.mul(Z1, Z2);
        let t3 = Fp.add(X1, Y1);
        let t4 = Fp.add(X2, Y2);
        t3 = Fp.mul(t3, t4);
        t4 = Fp.add(t0, t1);
        t3 = Fp.sub(t3, t4);
        t4 = Fp.add(X1, Z1);
        let t5 = Fp.add(X2, Z2);
        t4 = Fp.mul(t4, t5);
        t5 = Fp.add(t0, t2);
        t4 = Fp.sub(t4, t5);
        t5 = Fp.add(Y1, Z1);
        X3 = Fp.add(Y2, Z2);
        t5 = Fp.mul(t5, X3);
        X3 = Fp.add(t1, t2);
        t5 = Fp.sub(t5, X3);
        Z3 = mulA(t4);
        X3 = Fp.mul(b3, t2);
        Z3 = Fp.add(X3, Z3);
        X3 = Fp.sub(t1, Z3);
        Z3 = Fp.add(t1, Z3);
        Y3 = Fp.mul(X3, Z3);
        t1 = Fp.add(t0, t0);
        t1 = Fp.add(t1, t0);
        t2 = mulA(t2);
        t4 = Fp.mul(b3, t4);
        t1 = Fp.add(t1, t2);
        t2 = Fp.sub(t0, t2);
        t2 = mulA(t2);
        t4 = Fp.add(t4, t2);
        t0 = Fp.mul(t1, t4);
        Y3 = Fp.add(Y3, t0);
        t0 = Fp.mul(t5, t4);
        X3 = Fp.mul(t3, X3);
        X3 = Fp.sub(X3, t0);
        t0 = Fp.mul(t3, t1);
        Z3 = Fp.mul(t5, Z3);
        Z3 = Fp.add(Z3, t0);
        return new _Point(X3, Y3, Z3);
      }
      subtract(other) {
        aprjpoint(other);
        return this.add(other.negate());
      }
      is0() {
        return this.equals(_Point.ZERO);
      }
      /**
       * Constant time multiplication.
       * Uses precomputed tables (signed fixed-window wNAF) when available.
       * Uses scalar blinding and avoids endomorphism splitting in the secret-scalar path.
       * @param scalar - by which the point would be multiplied
       * @returns New point
       */
      multiply(scalar) {
        if (!Fn.isValidNot0(scalar))
          throw new RangeError("invalid scalar: out of range");
        const { p, f } = wnaf.mulSecret(this, scalar, cofactor, normalize);
        return normalize([p, f])[0];
      }
      /**
       * Non-constant-time multiplication. Uses width-4 wNAF with GLV endomorphism splitting
       * when available (two half-width scalars sharing one halved doubling chain).
       * It's faster, but should only be used when you don't care about
       * an exposed secret key e.g. sig verification, which works over *public* keys.
       */
      multiplyUnsafe(scalar) {
        const p = this;
        const sc = scalar;
        if (!Fn.isValid(sc))
          throw new RangeError("invalid scalar: out of range");
        if (sc === _0n5 || p.is0())
          return _Point.ZERO;
        if (sc === _1n4)
          return p;
        if (wnaf.hasWindowSize(this))
          return wnaf.mulUnsafe(p, sc, normalize);
        const points = [];
        const scalars = [];
        pushWnafPair(points, scalars, p, sc);
        return mulAddUnsafe(_Point, points, scalars);
      }
      /**
       * Non-constant-time double-scalar multiplication `a⋅this + b⋅other` (Strauss–Shamir).
       * Both walks share one doubling chain via {@link mulAddUnsafe}, and GLV endomorphism
       * (when available) halves the chain again by splitting each scalar into two half-width
       * parts. Used by ECDSA verification and public-key recovery for `R = u1⋅G + u2⋅P`.
       * Only for public scalars.
       */
      mulAddUnsafe(a2, other, b) {
        aprjpoint(other);
        const points = [];
        const scalars = [];
        pushWnafPair(points, scalars, this, a2);
        pushWnafPair(points, scalars, other, b);
        return mulAddUnsafe(_Point, points, scalars);
      }
      /**
       * Converts Projective point to affine (x, y) coordinates.
       * (X, Y, Z) ∋ (x=X/Z, y=Y/Z).
       * @param invertedZ - Z^-1 (inverted zero) - optional, precomputation is useful for invertBatch
       */
      toAffine(invertedZ) {
        const p = this;
        let iz = invertedZ;
        if (iz != null && !Fp.isValid(iz))
          throw new RangeError('"invertedZ" expected valid field element');
        const { X, Y, Z } = p;
        if (Fp.eql(Z, Fp.ONE))
          return { x: X, y: Y };
        const is0 = p.is0();
        if (iz == null)
          iz = is0 ? Fp.ONE : Fp.inv(Z);
        const x = Fp.mul(X, iz);
        const y = Fp.mul(Y, iz);
        const zz = Fp.mul(Z, iz);
        if (is0)
          return { x: Fp.ZERO, y: Fp.ZERO };
        if (!Fp.eql(zz, Fp.ONE))
          throw new Error("invZ was invalid");
        return { x, y };
      }
      /**
       * Checks whether Point is free of torsion elements (is in prime subgroup).
       * Always torsion-free for cofactor=1 curves.
       */
      isTorsionFree() {
        if (cofactor === _1n4)
          return true;
        if (isTorsionFree)
          return isTorsionFree(_Point, this);
        return wnaf.mulUnsafe(this, CURVE_ORDER).is0();
      }
      clearCofactor() {
        if (cofactor === _1n4)
          return this;
        if (clearCofactor)
          return clearCofactor(_Point, this);
        return cofactor < Fn.ORDER ? this.multiplyUnsafe(cofactor) : wnaf.mulUnsafe(this, cofactor, normalize);
      }
      isSmallOrder() {
        if (cofactor === _1n4)
          return this.is0();
        return this.clearCofactor().is0();
      }
      toBytes(isCompressed = true) {
        abool2(isCompressed, "isCompressed");
        this.assertValidity();
        return encodePoint(_Point, this, isCompressed);
      }
      toHex(isCompressed = true) {
        return bytesToHex2(this.toBytes(isCompressed));
      }
      toString() {
        return `<Point ${this.is0() ? "ZERO" : this.toHex()}>`;
      }
    };
    __publicField(_Point, "BASE", new _Point(CURVE.Gx, CURVE.Gy, Fp.ONE));
    __publicField(_Point, "ZERO", new _Point(Fp.ZERO, Fp.ONE, Fp.ZERO));
    __publicField(_Point, "Fp", Fp);
    __publicField(_Point, "Fn", Fn);
    let Point = _Point;
    const normalize = (points) => normalizeZ(Point, points);
    const wnaf = new ScalarMultiplier(Point, randomBytes3);
    if (wnaf.bits >= 6)
      Point.BASE.precompute(6);
    Object.freeze(Point.prototype);
    Object.freeze(Point);
    return Point;
  }
  function pprefix(hasEvenY) {
    return Uint8Array.of(hasEvenY ? 2 : 3);
  }
  function getWLengths(Fp, Fn) {
    return {
      secretKey: Fn.BYTES,
      publicKey: 1 + Fp.BYTES,
      publicKeyUncompressed: 1 + 2 * Fp.BYTES,
      publicKeyHasPrefix: true,
      // Raw compact `(r || s)` signature width; DER and recovered signatures use
      // different lengths outside this helper.
      signature: 2 * Fn.BYTES
    };
  }
  function ecdh(Point, ecdhOpts = {}) {
    validatePointCons(Point);
    validateObject(ecdhOpts, {}, { randomBytes: "function" });
    const { Fn } = Point;
    const randomBytes_ = _getOwnOption(ecdhOpts, "randomBytes") ?? randomBytes2;
    const lengths = Object.assign(getWLengths(Point.Fp, Fn), {
      seed: Math.max(getMinHashLength(Fn.ORDER), 16)
    });
    function isValidSecretKey(secretKey) {
      try {
        const num = Fn.fromBytes(secretKey);
        return Fn.isValidNot0(num);
      } catch (error) {
        return false;
      }
    }
    function isValidPublicKey(publicKey, isCompressed) {
      const { publicKey: comp, publicKeyUncompressed } = lengths;
      if (isCompressed !== void 0)
        abool2(isCompressed, "isCompressed");
      try {
        const l = publicKey.length;
        if (isCompressed === true && l !== comp)
          return false;
        if (isCompressed === false && l !== publicKeyUncompressed)
          return false;
        return !Point.fromBytes(publicKey).is0();
      } catch (error) {
        return false;
      }
    }
    function randomSecretKey(seed) {
      seed = seed === void 0 ? randomBytes_(lengths.seed) : seed;
      return mapHashToField(abytes2(seed, lengths.seed, "seed"), Fn.ORDER);
    }
    function getPublicKey(secretKey, isCompressed = true) {
      return Point.BASE.multiply(Fn.fromBytes(secretKey)).toBytes(isCompressed);
    }
    function isProbPub(item) {
      const { secretKey, publicKey, publicKeyUncompressed } = lengths;
      const allowedLengths = Fn._lengths;
      if (!isBytes2(item))
        return void 0;
      const l = abytes2(item, void 0, "key").length;
      const isPub = l === publicKey || l === publicKeyUncompressed;
      const isSec = l === secretKey || !!allowedLengths?.includes(l);
      if (isPub && isSec)
        return void 0;
      return isPub;
    }
    function getSharedSecret(secretKeyA, publicKeyB, isCompressed = true) {
      if (isProbPub(secretKeyA) === true)
        throw new Error("first arg must be private key");
      if (isProbPub(publicKeyB) === false)
        throw new Error("second arg must be public key");
      const s = Fn.fromBytes(secretKeyA);
      const b = Point.fromBytes(publicKeyB);
      if (b.is0())
        throw new Error("invalid public key: point at infinity");
      return b.multiply(s).toBytes(isCompressed);
    }
    const utils = {
      isValidSecretKey,
      isValidPublicKey,
      randomSecretKey
    };
    const keygen = createKeygen(randomSecretKey, getPublicKey);
    Object.freeze(utils);
    Object.freeze(lengths);
    return Object.freeze({ getPublicKey, getSharedSecret, keygen, Point, utils, lengths });
  }
  function ecdsa(Point, hash, ecdsaOpts = {}) {
    validatePointCons(Point);
    const hash_ = hash;
    ahash(hash_);
    validateObject(ecdsaOpts, {}, {
      hmac: "function",
      lowS: "boolean",
      randomBytes: "function",
      bits2int: "function",
      bits2int_modN: "function"
    });
    const opts = /* @__PURE__ */ Object.create(null);
    for (const k of ["hmac", "lowS", "randomBytes", "bits2int", "bits2int_modN"]) {
      const v = _getOwnOption(ecdsaOpts, k);
      if (v !== void 0)
        opts[k] = v;
    }
    const randomBytes3 = opts.randomBytes === void 0 ? randomBytes2 : opts.randomBytes;
    const hmac2 = opts.hmac === void 0 ? (key, msg) => hmac(hash_, key, msg) : opts.hmac;
    const { Fp, Fn } = Point;
    const { ORDER: CURVE_ORDER, BITS: fnBits } = Fn;
    const blindLength = getMinHashLength(CURVE_ORDER);
    const csprng = probeRandomBytes(randomBytes3, blindLength);
    const { keygen, getPublicKey, getSharedSecret, utils, lengths } = ecdh(Point, opts);
    const defaultSigOpts = {
      prehash: true,
      lowS: typeof opts.lowS === "boolean" ? opts.lowS : true,
      format: "compact",
      extraEntropy: false
    };
    const hasLargeRecoveryLifts = CURVE_ORDER * _2n2 + _1n4 < Fp.ORDER;
    function isBiggerThanHalfOrder(number) {
      const HALF = CURVE_ORDER >> _1n4;
      return number > HALF;
    }
    function validateRS(title, num) {
      if (!Fn.isValidNot0(num))
        throw new Error(`invalid signature ${title}: out of range 1..Point.Fn.ORDER`);
      return num;
    }
    function assertFieldSignIsSupported() {
      if (!Fp.isOdd)
        throw new Error("Field doesn't support isOdd");
    }
    function getRecoveryBit(x, y, r) {
      assertFieldSignIsSupported();
      return (x === r ? 0 : 2) | Number(Fp.isOdd(y));
    }
    function assertRecoverableCurve() {
      if (hasLargeRecoveryLifts)
        throw new Error('"recovered" sig type is not supported for cofactor >2 curves');
    }
    function validateSigLength(bytes, format) {
      validateSigFormat(format);
      const size = lengths.signature;
      const sizer = format === "compact" ? size : format === "recovered" ? size + 1 : void 0;
      return abytes2(bytes, sizer);
    }
    class Signature {
      constructor(r, s, recovery) {
        __publicField(this, "r");
        __publicField(this, "s");
        __publicField(this, "recovery");
        this.r = validateRS("r", r);
        this.s = validateRS("s", s);
        if (recovery != null) {
          assertRecoverableCurve();
          if (![0, 1, 2, 3].includes(recovery))
            throw new Error("invalid recovery id");
          this.recovery = recovery;
        }
        Object.freeze(this);
      }
      static fromBytes(bytes, format = defaultSigOpts.format) {
        validateSigLength(bytes, format);
        let recid;
        if (format === "der") {
          if (bytes.length > 2 * Fn.BYTES + 16)
            throw new DER.Err("invalid signature: DER signature too long");
          const { r: r2, s: s2 } = DER.toSig(abytes2(bytes), Fn.BYTES + 1);
          return new Signature(r2, s2);
        }
        if (format === "recovered") {
          recid = bytes[0];
          format = "compact";
          bytes = bytes.subarray(1);
        }
        const L = lengths.signature / 2;
        const r = bytes.subarray(0, L);
        const s = bytes.subarray(L, L * 2);
        return new Signature(Fn.fromBytes(r), Fn.fromBytes(s), recid);
      }
      static fromHex(hex2, format) {
        return this.fromBytes(hexToBytes2(hex2), format);
      }
      assertRecovery() {
        const { recovery } = this;
        if (recovery == null)
          throw new Error("invalid recovery id: must be present");
        return recovery;
      }
      addRecoveryBit(recovery) {
        return new Signature(this.r, this.s, recovery);
      }
      // Unlike the top-level helper below, this method expects a digest that has
      // already been hashed to the curve's message representative.
      recoverPublicKey(messageHash) {
        const { r, s } = this;
        const recovery = this.assertRecovery();
        const radj = recovery === 2 || recovery === 3 ? r + CURVE_ORDER : r;
        if (!Fp.isValid(radj))
          throw new Error("invalid recovery id: sig.r+curve.n != R.x");
        const x = Fp.toBytes(radj);
        const R = Point.fromBytes(concatBytes2(pprefix((recovery & 1) === 0), x));
        const ir = Fn.inv(radj);
        const h = bits2int_modN(abytes2(messageHash, void 0, "msgHash"));
        const u1 = Fn.create(-h * ir);
        const u2 = Fn.create(s * ir);
        const Q = Point.BASE.mulAddUnsafe(u1, R, u2);
        if (Q.is0())
          throw new Error("invalid recovery: point at infinify");
        Q.assertValidity();
        return Q;
      }
      // Signatures should be low-s, to prevent malleability.
      hasHighS() {
        return isBiggerThanHalfOrder(this.s);
      }
      toBytes(format = defaultSigOpts.format) {
        validateSigFormat(format);
        if (format === "der")
          return hexToBytes2(DER.hexFromSig(this));
        const { r, s } = this;
        const rb = Fn.toBytes(r);
        const sb = Fn.toBytes(s);
        if (format === "recovered") {
          assertRecoverableCurve();
          return concatBytes2(Uint8Array.of(this.assertRecovery()), rb, sb);
        }
        return concatBytes2(rb, sb);
      }
      toHex(format) {
        return bytesToHex2(this.toBytes(format));
      }
    }
    Object.freeze(Signature.prototype);
    Object.freeze(Signature);
    const bits2int = opts.bits2int === void 0 ? function bits2int_def(bytes) {
      if (bytes.length > 8192)
        throw new Error("input is too large");
      const num = bytesToNumberBE(bytes);
      const delta = bytes.length * 8 - fnBits;
      return delta > 0 ? num >> BigInt(delta) : num;
    } : opts.bits2int;
    const bits2int_modN = opts.bits2int_modN === void 0 ? function bits2int_modN_def(bytes) {
      return Fn.create(bits2int(bytes));
    } : opts.bits2int_modN;
    const ORDER_MASK = bitMask(fnBits);
    function int2octets(num) {
      aInRange("num < 2^" + fnBits, num, _0n5, ORDER_MASK);
      return Fn.toBytes(num);
    }
    function validateMsgAndHash(message, prehash) {
      abytes2(message, void 0, "message");
      return prehash ? abytes2(hash_(message), void 0, "prehashed message") : message;
    }
    function prepSig(message, secretKey, opts2) {
      const { lowS, prehash, extraEntropy, format } = validateSigOpts(opts2, defaultSigOpts);
      message = validateMsgAndHash(message, prehash);
      const h1int = bits2int_modN(message);
      const d = Fn.fromBytes(secretKey);
      if (!Fn.isValidNot0(d))
        throw new Error("invalid private key");
      const seedArgs = [int2octets(d), int2octets(h1int)];
      if (extraEntropy !== false) {
        const e = extraEntropy === true ? randomBytes3(lengths.secretKey) : extraEntropy;
        seedArgs.push(abytes2(e, void 0, "extraEntropy"));
      }
      const seed = concatBytes2(...seedArgs);
      const m = h1int;
      function k2sig(kBytes) {
        const k = bits2int(kBytes);
        if (!Fn.isValidNot0(k))
          return;
        const q = Point.BASE.multiply(k).toAffine();
        const r = Fn.create(q.x);
        if (r === _0n5)
          return;
        let s;
        if (csprng !== void 0) {
          const b = bytesToNumberBE(mapHashToField(csprng(blindLength), CURVE_ORDER));
          const ibk = Fn.inv(Fn.mul(b, k));
          const bm = Fn.mul(b, m);
          const bd = Fn.mul(b, d);
          s = Fn.create(ibk * Fn.create(bm + bd * r));
        } else {
          const ik = invertCt(k, CURVE_ORDER);
          s = Fn.create(ik * Fn.create(m + r * d));
        }
        if (s === _0n5)
          return;
        let recovery = getRecoveryBit(q.x, q.y, r);
        let normS = s;
        if (lowS && isBiggerThanHalfOrder(s)) {
          normS = Fn.neg(s);
          recovery ^= 1;
        }
        return new Signature(r, normS, hasLargeRecoveryLifts ? void 0 : recovery);
      }
      return { seed, k2sig, format };
    }
    function sign(message, secretKey, opts2 = {}) {
      const { seed, k2sig, format } = prepSig(message, secretKey, opts2);
      const drbg = createHmacDrbg(hash_.outputLen, Fn.BYTES, hmac2);
      const sig = drbg(seed, k2sig);
      return sig.toBytes(format);
    }
    let publicKeyLengths;
    function getPublicKeyLengths() {
      if (publicKeyLengths !== void 0)
        return publicKeyLengths;
      const res = [];
      const encodings = [
        [Point.BASE, true],
        [Point.BASE, false],
        [Point.ZERO, true]
      ];
      for (const [p, isCompressed] of encodings) {
        try {
          const len = p.toBytes(isCompressed).length;
          if (!res.includes(len))
            res.push(len);
        } catch {
        }
      }
      return publicKeyLengths = res;
    }
    function verify(signature, message, publicKey, opts2 = {}) {
      const { lowS, prehash, format } = validateSigOpts(opts2, defaultSigOpts);
      publicKey = abytes2(publicKey, void 0, "publicKey");
      const pubLens = getPublicKeyLengths();
      if (!pubLens.includes(publicKey.length))
        throw new RangeError(`"publicKey" expected Uint8Array of length ${pubLens.join(" or ")}, got length=${publicKey.length}`);
      message = validateMsgAndHash(message, prehash);
      if (!isBytes2(signature)) {
        const end = signature instanceof Signature ? ", use sig.toBytes()" : "";
        throw new TypeError("verify expects Uint8Array signature" + end);
      }
      validateSigLength(signature, format);
      try {
        const sig = Signature.fromBytes(signature, format);
        const P = Point.fromBytes(publicKey);
        if (P.is0())
          return false;
        if (lowS && sig.hasHighS())
          return false;
        const { r, s } = sig;
        const h = bits2int_modN(message);
        const is = Fn.inv(s);
        const u1 = Fn.create(h * is);
        const u2 = Fn.create(r * is);
        const R = Point.BASE.mulAddUnsafe(u1, P, u2);
        if (R.is0())
          return false;
        const q = R.toAffine();
        const v = Fn.create(q.x);
        if (v !== r)
          return false;
        if (format === "recovered" && sig.recovery !== getRecoveryBit(q.x, q.y, r))
          return false;
        return true;
      } catch (e) {
        return false;
      }
    }
    function recoverPublicKey(signature, message, opts2 = {}) {
      const { prehash } = validateSigOpts(opts2, defaultSigOpts);
      message = validateMsgAndHash(message, prehash);
      return Signature.fromBytes(signature, "recovered").recoverPublicKey(message).toBytes();
    }
    return Object.freeze({
      keygen,
      getPublicKey,
      getSharedSecret,
      utils,
      lengths,
      Point,
      sign,
      verify,
      recoverPublicKey,
      Signature,
      hash: hash_
    });
  }

  // node_modules/@noble/curves/nist.js
  /*! noble-curves - MIT License (c) 2022 Paul Miller (paulmillr.com) */
  var p256_CURVE = /* @__PURE__ */ (() => ({
    p: BigInt("0xffffffff00000001000000000000000000000000ffffffffffffffffffffffff"),
    n: BigInt("0xffffffff00000000ffffffffffffffffbce6faada7179e84f3b9cac2fc632551"),
    h: BigInt(1),
    a: BigInt("0xffffffff00000001000000000000000000000000fffffffffffffffffffffffc"),
    b: BigInt("0x5ac635d8aa3a93e7b3ebbd55769886bc651d06b0cc53b0f63bce3c3e27d2604b"),
    Gx: BigInt("0x6b17d1f2e12c4247f8bce6e563a440f277037d812deb33a0f4a13945d898c296"),
    Gy: BigInt("0x4fe342e2fe1a7f9b8ee7eb4a7c0f9e162bce33576b315ececbb6406837bf51f5")
  }))();
  var p256_Point = /* @__PURE__ */ weierstrass(p256_CURVE);
  var p256 = /* @__PURE__ */ ecdsa(p256_Point, sha256);

  // public/core.js
  var o = (s) => s.split("|").map((x) => {
    const i = x.indexOf(":");
    return [x.slice(0, i), x.slice(i + 1)];
  });
  var AGE = o("18:18-25|26:26-35|36:36-50|50:Plus de 50 ans");
  var QUAND = o("ven:Vendredi soir|sam:Samedi midi|samhav:Samedi midi jusqu'à la Havdalah|apm:Samedi après-midi jusqu'à la Havdalah|tout:Tout Shabbat, nuit comprise|variable:Tout dépend des semaines");
  var TYPES = o("trad:Repas dans une famille traditionnelle|ortho:Repas dans une famille orthodoxe|age:Repas entre personnes de mon âge|conv:Repas avec d'autres personnes converties|peu:Repas entre personnes ayant grandi dans des familles peu pratiquantes|inter:Rencontres intergénérationnelles|ashk:Coutumes plutôt ashkénazes|seph:Coutumes plutôt séfarades");
  var TAILLE = o("petit:Petit comité (à peu près 5)|moyen:Moyen comité (à peu près 10)|grand:Grand comité (plus de 10)");
  var INCONNU = o("oui:Oui|echange:Oui, après un échange|groupe:Oui, mais uniquement en groupe|non:Non");
  var EUROS = o("0:Non|5:Oui, à hauteur de 5 €|10:Oui, à hauteur de 10 €|15:Oui, à hauteur de 15 €");
  var CACHER = o("non:Pas casher|vege:Cuisine végétarienne|vegan:Cuisine végane|alim:Cuisine non casher mais aliments casher|sep:Cuisine séparée viande/lait, sans aliments certifiés|sepcert:Cuisine séparée viande/lait, avec aliments certifiés|mehadrin:Mehadrin");
  var identite = [
    { id: "nom", l: "Prénom et nom", t: "text", req: 1, ac: "name" },
    { id: "email", l: "Adresse e-mail", t: "email", req: 1, ac: "email" },
    { id: "tel", l: "Numéro de téléphone", t: "tel", req: 1, ac: "tel" },
    { id: "commune", l: "Commune de résidence", t: "text", req: 1, ac: "address-level2" },
    { id: "cp", l: "Code postal", t: "cp", req: 1, ac: "postal-code" },
    { id: "age", l: "Quel âge avez-vous ?", t: "one", o: AGE, req: 1 }
  ];
  var montre = "Ce texte sera montré à la personne qui vous est proposée. N'y mettez ni nom de famille, ni adresse.";
  var referent = { titre: "Votre référent", aide: "Une personne qui vous connaît et peut confirmer votre démarche : rabbin, rabbanite, président de communauté ou autre responsable. L'organisation la contacte avant de confirmer votre inscription. Elle n'est jamais montrée aux hôtes ni aux invités.", f: [
    { id: "ref_nom", l: "Prénom et nom du référent", t: "text", req: 1 },
    { id: "ref_role", l: "Sa fonction", t: "one", o: o("rabbin:Rabbin ou rabbanite|president:Président(e) de communauté|asso:Responsable d'une association juive|prof:Enseignant(e) ou encadrant(e) de cours"), autre: 1, req: 1 },
    { id: "ref_lieu", l: "Sa communauté ou son organisation, et la ville", t: "text", req: 1 },
    { id: "ref_contact", l: "Son téléphone ou son e-mail", t: "text", req: 1 },
    { id: "ref_ok", l: "Peut-on le contacter ?", t: "one", o: o("oui:Oui, cette personne est prévenue|avant:Prévenez-moi avant de la contacter"), req: 1 }
  ] };
  var FORMS = {
    hote: [
      { titre: "Vous", f: [
        ...identite,
        { id: "compo", l: "Vous recevrez en tant que", t: "one", o: o("seul:Personne seule|couple:Couple|amis:Amis|famille:Famille avec enfants|coloc:Colocation"), autre: 1, req: 1 }
      ] },
      { titre: "Votre table", f: [
        { id: "quand", l: "Quand souhaitez-vous recevoir ?", t: "many", o: QUAND, autre: 1, req: 1 },
        { id: "freq", l: "À quelle fréquence souhaitez-vous accueillir ?", t: "one", o: o("connus:Tous les Shabbat, uniquement avec des personnes déjà venues|tous:Tous les Shabbat, qu'importe la personne tant qu'elle est compatible|deux:Une fois toutes les deux semaines|mois:Une fois par mois|occ:Occasionnellement"), autre: 1, req: 1 },
        { id: "places", l: "Combien de personnes pouvez-vous recevoir ?", t: "num", min: 1, max: 20, req: 1 },
        { id: "taille", l: "Combien de personnes autour de la table ?", t: "many", o: TAILLE, autre: 1, req: 1 },
        { id: "qui", l: "Qui seriez-vous prêt à accueillir ?", t: "many", o: o("homme:Homme(s)|femme:Femme(s)|tous:Le genre ne m'importe pas|couple:Couple(s)|enfants:Couple(s) avec enfant(s)|seul:Personne(s) seule(s)|regime:Quelqu'un avec des restrictions alimentaires (végétarien, végan...)"), autre: 1, req: 1 },
        { id: "agepref", l: "Accueillir uniquement des personnes de votre tranche d'âge ?", t: "one", o: o("oui:Oui|non:Non|ecart:Non, sauf quelques années d'écart|similaire:Non, sauf si profil très similaire"), req: 1 },
        { id: "inconnu", l: "Seriez-vous prêt à accueillir une personne que vous ne connaissez pas ?", t: "one", o: INCONNU, autre: 1, req: 1 },
        { id: "euros", l: "Aurez-vous besoin d'une légère participation financière ?", aide: "Il n'est pas question de plus-value, mais d'aider la communauté.", t: "one", o: EUROS, autre: 1, req: 1 }
      ] },
      { titre: "Votre pratique", f: [
        { id: "types", l: "Quel type de rencontre proposez-vous ?", t: "many", o: TYPES, autre: 1, req: 1 },
        { id: "obs", l: "Votre niveau d'observance du Shabbat", t: "one", o: o("repas:Le plus important pour moi reste les repas et moments communautaires|essaie:J'essaie de faire davantage Shabbat mais ne suis pas encore shomer/et|souple:Je suis shomer/et Shabbat, sans être regardant/e sur la pratique de mes invités|strict:Je suis shomer/et Shabbat et souhaite conserver l'observance complète chez moi"), autre: 1, req: 1 },
        { id: "cacher", l: "Votre niveau de cacherout", t: "one", o: CACHER, autre: 1, req: 1 }
      ] },
      referent,
      { titre: "Quelques mots", f: [
        { id: "desc", l: "Vos Shabbat, vos coutumes, vos règles", aide: montre, t: "long" },
        { id: "ambiance", l: "Quelle ambiance pourriez-vous proposer ?", aide: montre, t: "long" },
        { id: "syna", l: "Votre synagogue, et si vous souhaitez vous rejoindre à l'office pour marcher ensemble", aide: "Transmis à l'autre personne seulement après votre accord mutuel.", t: "long" },
        { id: "infos", l: "Autres informations importantes", aide: "Lu uniquement par l'organisation.", t: "long" }
      ] }
    ],
    invite: [
      { titre: "Vous", f: [
        ...identite,
        { id: "etes", l: "Vous êtes", t: "one", o: o("homme:Un homme|femme:Une femme|np:Je ne souhaite pas le préciser|couple:Un couple|enfants:Un couple ou parent solo avec enfant(s)"), autre: 1, req: 1 },
        { id: "avec", l: "Vous souhaitez venir", t: "one", o: o("seul:Seul(e)|ami:Avec un(e) ami(e)|couple:En couple|enfants:Avec mon ou mes enfants"), autre: 1, req: 1 },
        { id: "nb", l: "Combien serez-vous en tout ?", t: "num", min: 1, max: 12, req: 1 },
        { id: "trajet", l: "Quel trajet êtes-vous prêt à faire jusqu'à l'hôte ?", t: "one", o: o("p15:Jusqu'à 15 minutes à pied|p30:Jusqu'à 30 minutes à pied|p45:Jusqu'à 45 minutes à pied|t30:En transports, jusqu'à 30 minutes|t60:En transports, jusqu'à 1 h"), autre: 1, req: 1 }
      ] },
      { titre: "Vos attentes", f: [
        { id: "quand", l: "Quand souhaitez-vous être reçu ?", t: "many", o: QUAND, autre: 1, req: 1 },
        { id: "freq", l: "À quelle fréquence ?", t: "one", o: o("connus:Tous les Shabbat, uniquement chez des hôtes déjà rencontrés|tous:Tous les Shabbat, qu'importe l'hôte tant qu'il est compatible|deux:Une fois toutes les deux semaines|mois:Une fois par mois|occ:Occasionnellement"), autre: 1, req: 1 },
        { id: "taille", l: "Combien de personnes autour de la table ?", t: "many", o: [...TAILLE, ["tous", "Qu'importe"]], autre: 1, req: 1 },
        { id: "qui", l: "Une préférence sur le profil des hôtes ?", t: "many", o: o("homme:Homme(s)|femme:Femme(s)|tous:Le genre ne m'importe pas|couple:Couple|enfants:Couple avec enfant(s)|vege:Un hôte végétarien|vegan:Un hôte végan|seul:Personne seule"), autre: 1, req: 1 },
        { id: "agepref", l: "Être accueilli uniquement par des personnes de votre tranche d'âge ?", t: "one", o: o("oui:Oui|ecart:Non, sauf à quelques années d'écart|autres:Non, sauf si d'autres invités de mon âge|similaire:Non, sauf si profils très similaires|non:Non"), autre: 1, req: 1 },
        { id: "inconnu", l: "Seriez-vous prêt à aller chez un hôte que vous ne connaissez pas ?", t: "one", o: INCONNU, autre: 1, req: 1 },
        { id: "euros", l: "Pouvez-vous légèrement participer financièrement ?", aide: "Il s'agit seulement de soutenir la charge d'une personne supplémentaire.", t: "one", o: EUROS, req: 1 }
      ] },
      { titre: "Votre pratique", aide: "Aucune réponse ne sera jugée.", f: [
        { id: "types", l: "Quel type de rencontre recherchez-vous ?", t: "many", o: [...TYPES, ["tous", "Tout me convient"]], req: 1 },
        { id: "obs", l: "Votre niveau d'observance du Shabbat", t: "one", o: o("repas:Le plus important pour moi reste les repas et moments communautaires|essaie:J'essaie de faire davantage Shabbat mais ne suis pas encore shomer/et|souple:Je suis shomer/et Shabbat, sans être regardant/e sur la pratique de l'hôte si je peux pratiquer sur place|strict:Je suis shomer/et Shabbat et souhaite conserver l'observance complète chez l'hôte"), autre: 1, req: 1 },
        { id: "obsdiff", l: "Accepteriez-vous de faire Shabbat avec des personnes n'ayant pas le même niveau d'observance ?", t: "one", o: o("oui:Oui|cond:Oui, sous certaines conditions|non:Non"), autre: 1, req: 1 },
        { id: "cacher", l: "Votre niveau de cacherout", t: "one", o: CACHER, autre: 1, req: 1 },
        { id: "certif", l: "Des certifications rabbiniques que vous exigez ?", aide: "Laissez vide si aucune.", t: "text" }
      ] },
      referent,
      { titre: "Quelques mots", f: [
        { id: "desc", l: "Vos Shabbat, vos coutumes, vos règles", aide: montre, t: "long" },
        { id: "syna", l: "Votre synagogue, et si vous souhaitez rejoindre l'hôte à l'office pour marcher ensemble", aide: "Transmis à l'autre personne seulement après votre accord mutuel.", t: "long" },
        { id: "recevoir", l: "Si vous habitez seul(e), pourriez-vous accueillir ?", t: "one", o: o("non:Non, je veux seulement être invité(e)|guide:Oui, avec des personnes qui pourront mener le Kiddoush, les chants...|ensemble:Oui, on apprendra ensemble|ailleurs:Oui, sans famille hôte, mais pas chez moi"), autre: 1 },
        { id: "infos", l: "Autres informations importantes", aide: "Lu uniquement par l'organisation.", t: "long" }
      ] }
    ]
  };
  var MOMENTS = [["ven", "Vendredi soir"], ["nuit", "Nuit sur place"], ["sam", "Samedi midi"], ["apm", "Après-midi jusqu'à la Havdalah"]];
  var nomMoments = (m) => MOMENTS.filter((x) => m.includes(x[0])).map((x) => x[1]).join(", ");
  var champs = (role) => FORMS[role].flatMap((s) => s.f);
  var libelle = (role, id, d) => {
    const f = champs(role).find((x) => x.id === id);
    if (!f || d[id] == null) return "";
    const un = (v) => v === "autre" ? d[id + "_autre"] || "Autre" : (f.o.find((x) => x[0] === v) || [, v])[1];
    return f.t === "one" ? un(d[id]) : f.t === "many" ? d[id].map(un).join(" ; ") : String(d[id]);
  };
  var Refus = class extends Error {
    constructor(msg, status = 400) {
      super(msg);
      this.status = status;
    }
  };
  var non = (m, s) => {
    throw new Refus(m, s);
  };
  function erreurs(fields, d) {
    const e = {};
    for (const f of fields) {
      const v = d[f.id], vide = v == null || v === "" || Array.isArray(v) && !v.length;
      if (vide) {
        if (f.req) e[f.id] = "Réponse nécessaire.";
        continue;
      }
      if (f.t === "email" && !/^\S+@\S+\.\S+$/.test(v)) e[f.id] = "Adresse e-mail incomplète.";
      if (f.t === "tel" && String(v).replace(/\D/g, "").length < 9) e[f.id] = "Numéro incomplet.";
      if (f.t === "cp" && !/^\d{5}$/.test(v)) e[f.id] = "Cinq chiffres attendus.";
      if (f.t === "num" && !(Number.isInteger(+v) && +v >= f.min && +v <= f.max)) e[f.id] = `Un nombre entre ${f.min} et ${f.max}.`;
      if ((v === "autre" || Array.isArray(v) && v.includes("autre")) && !String(d[f.id + "_autre"] || "").trim()) e[f.id] = "Précisez votre réponse « Autre ».";
    }
    return e;
  }
  function nettoyer(role, brut) {
    if (!FORMS[role]) non("Rôle inconnu.");
    const d = {}, s = (v, n) => typeof v === "string" ? v.trim().slice(0, n) : "";
    for (const f of champs(role)) {
      const v = brut?.[f.id], ok = (x) => (f.o || []).some((y) => y[0] === x) || f.autre && x === "autre";
      if (f.t === "one") {
        if (ok(v)) d[f.id] = v;
      } else if (f.t === "many") d[f.id] = Array.isArray(v) ? [...new Set(v.filter(ok))] : [];
      else if (f.t === "num") {
        if (v !== "" && v != null) d[f.id] = Number(v);
      } else d[f.id] = s(v, f.t === "long" ? 2e3 : 200);
      if (f.autre && (d[f.id] === "autre" || d[f.id]?.includes?.("autre"))) d[f.id + "_autre"] = s(brut[f.id + "_autre"], 300);
    }
    const e = erreurs(champs(role), d), k = Object.keys(e)[0];
    if (d.email) d.email = d.email.toLowerCase();
    if (k) non(`${champs(role).find((f) => f.id === k).l} : ${e[k]}`);
    return d;
  }
  function vendredis(depuis, n = 10) {
    const d = /* @__PURE__ */ new Date(depuis + "T12:00:00Z");
    d.setUTCDate(d.getUTCDate() + (5 - d.getUTCDay() + 7) % 7);
    return Array.from({ length: n }, () => {
      const x = d.toISOString().slice(0, 10);
      d.setUTCDate(d.getUTCDate() + 7);
      return x;
    });
  }
  var ACTIVES = ["attente", "confirmee"];
  var active = (p) => ACTIVES.includes(p.etat);
  var commun = (a2, b) => a2.some((x) => b.includes(x));
  var placesLibres = (h, date, moments, props) => {
    const n = h.dates[date]?.n ?? 0;
    return n - Math.max(0, ...moments.map((m) => props.filter((p) => active(p) && p.hote === h.id && p.date === date && p.moments.includes(m)).reduce((s, p) => s + p.nb, 0)));
  };
  var OBS = ["repas", "essaie", "souple", "strict"];
  var NIVEAUX_OK = { non: null, alim: ["alim", "sepcert", "mehadrin"], sep: ["sep", "sepcert", "mehadrin"], sepcert: ["sepcert", "mehadrin"], mehadrin: ["mehadrin"], vege: ["vege", "vegan"], vegan: ["vegan"] };
  function evaluer(h, g, date, props) {
    const a2 = h.d, b = g.d, r = [];
    const add = (k, s, t, bloque) => r.push({ k, s, t, bloque: !!bloque });
    const prises = props.filter((p) => active(p) && p.invite === g.id && p.date === date).flatMap((p) => p.moments);
    const moments = (h.dates[date]?.m || []).filter((m) => (g.dates[date]?.m || []).includes(m) && !prises.includes(m));
    if (moments.length === 1 && moments[0] === "nuit") moments.pop();
    moments.length ? add("Moment", "ok", nomMoments(moments)) : add("Moment", "non", "Aucun moment commun à cette date", 1);
    const libres = placesLibres(h, date, moments, props);
    libres >= b.nb ? add("Places", "ok", `${libres} libre(s) pour ${b.nb}`) : add("Places", "non", `${Math.max(0, libres)} libre(s) pour ${b.nb}`, 1);
    const pied = b.trajet?.[0] === "p", dep = (x) => x.cp.slice(0, 2);
    if (a2.cp === b.cp) add("Trajet", "ok", `Même code postal (${a2.cp})`);
    else if (dep(a2) === dep(b)) add("Trajet", "voir", `${b.commune} vers ${a2.commune} : ${libelle("invite", "trajet", b)}`);
    else if (["75", "92", "93", "94"].includes(dep(a2)) && ["75", "92", "93", "94"].includes(dep(b))) add("Trajet", "voir", `${b.commune} vers ${a2.commune} : ${libelle("invite", "trajet", b)}`);
    else add("Trajet", "non", `${b.commune} (${b.cp}) et ${a2.commune} (${a2.cp})${pied ? ", trajet à pied demandé" : ""}`);
    const ok = NIVEAUX_OK[b.cacher], lh = libelle("hote", "cacher", a2), lg = libelle("invite", "cacher", b);
    if (ok === null) add("Cacherout", "ok", `Hôte : ${lh}`);
    else if (!ok || a2.cacher === "autre") add("Cacherout", "voir", `Hôte : ${lh}. Invité : ${lg}`);
    else if (ok.includes(a2.cacher)) add("Cacherout", b.certif ? "voir" : "ok", b.certif ? `Certification exigée : ${b.certif}` : `Hôte : ${lh}`);
    else if (["vege", "vegan"].includes(b.cacher)) add("Cacherout", a2.qui.includes("regime") ? "ok" : "voir", a2.qui.includes("regime") ? "L'hôte accepte les régimes particuliers" : `Invité : ${lg}`);
    else if (["vege", "vegan"].includes(a2.cacher)) add("Cacherout", "voir", `Hôte : ${lh}. Invité : ${lg}`);
    else add("Cacherout", "non", `Hôte : ${lh}. Invité : ${lg}`);
    const i = OBS.indexOf(a2.obs), j = OBS.indexOf(b.obs);
    if (i < 0 || j < 0) add("Observance", "voir", "Réponse libre à lire");
    else if (b.obsdiff === "non" && i > 1 !== j > 1) add("Observance", "non", "L'invité refuse un niveau d'observance différent");
    else if (b.obs === "strict" && i < 2) add("Observance", "non", "L'invité demande une observance complète chez l'hôte");
    else if (b.obs === "strict" && a2.obs === "souple") add("Observance", "voir", "L'hôte peut recevoir des invités non pratiquants à la même table");
    else if (a2.obs === "strict" && j < 2) add("Observance", "voir", "L'hôte demande l'observance complète chez lui");
    else if (b.obs === "souple" && i < 2) add("Observance", "voir", "L'invité doit pouvoir pratiquer sur place");
    else if (b.obsdiff === "cond" && i !== j) add("Observance", "voir", "L'invité pose des conditions");
    else add("Observance", "ok", "Réponses concordantes");
    const connus = props.some((p) => p.etat === "confirmee" && p.hote === h.id && p.invite === g.id && p.date < date);
    if (connus) add("Rencontre", "ok", "Se sont déjà rencontrés");
    else {
      const refus = [[a2, "L'hôte"], [b, "L'invité"]].filter(([x]) => x.inconnu === "non" || x.freq === "connus").map((x) => x[1]);
      const cond = [[a2, "L'hôte"], [b, "L'invité"]].filter(([x]) => !["oui", "non"].includes(x.inconnu)).map(([x, n]) => `${n} : ${libelle(x === a2 ? "hote" : "invite", "inconnu", x).toLowerCase()}`);
      if (refus.length) add("Rencontre", "non", `${refus.join(" et ")} ne veut que des personnes déjà connues`);
      else cond.length ? add("Rencontre", "voir", cond.join(". ")) : add("Rencontre", "ok", "Prêts à se rencontrer");
    }
    if (a2.age === b.age) add("Âge", "ok", libelle("hote", "age", a2));
    else {
      const strict = [[a2, "L'hôte"], [b, "L'invité"]].filter(([x]) => x.agepref === "oui").map((x) => x[1]);
      if (strict.length) add("Âge", "non", `${strict.join(" et ")} ne souhaite que sa tranche d'âge`);
      else a2.agepref === "non" && b.agepref === "non" ? add("Âge", "ok", "Aucune exigence") : add("Âge", "voir", `Hôte ${libelle("hote", "age", a2)}, invité ${libelle("invite", "age", b)}`);
    }
    const genre = ["homme", "femme"].includes(b.etes), veut = a2.qui.filter((x) => ["homme", "femme", "tous"].includes(x));
    if (b.etes === "enfants" || b.avec === "enfants") a2.qui.includes("enfants") ? add("Invités", "ok", "Enfants acceptés") : add("Invités", "voir", "L'hôte n'a pas coché « avec enfants »");
    else if (genre && veut.length && !veut.includes("tous") && !veut.includes(b.etes)) add("Invités", "non", `L'hôte accueille : ${libelle("hote", "qui", a2)}`);
    else if (genre && veut.length || b.etes === "couple" && a2.qui.includes("couple")) add("Invités", "ok", "Profil accepté");
    else add("Invités", "voir", `L'hôte accueille : ${libelle("hote", "qui", a2)}`);
    const C = { seul: "seul", couple: "couple", famille: "enfants" }[a2.compo], pref = b.qui.filter((x) => ["seul", "couple", "enfants"].includes(x));
    const regime = b.qui.filter((x) => ["vege", "vegan"].includes(x));
    if (regime.length && !commun(regime, [a2.cacher])) add("Hôte", "voir", `L'invité préfère : ${libelle("invite", "qui", b)}`);
    else if (pref.length && !pref.includes(C)) add("Hôte", "voir", `L'invité préfère : ${libelle("invite", "qui", b)}`);
    else if (commun(b.qui, ["homme", "femme", "autre"]) && !b.qui.includes("tous")) add("Hôte", "voir", `L'invité préfère : ${libelle("invite", "qui", b)}. Le formulaire hôte ne demande pas le genre`);
    else add("Hôte", "ok", libelle("hote", "compo", a2));
    const coutume = (t) => t.filter((x) => x === "ashk" || x === "seph");
    if (b.types.includes("tous")) add("Ambiance", "ok", "Tout convient à l'invité");
    else if (coutume(a2.types).length && coutume(b.types).length && !commun(coutume(a2.types), coutume(b.types))) add("Ambiance", "voir", "Coutumes ashkénazes et séfarades différentes");
    else commun(a2.types, b.types) ? add("Ambiance", "ok", "Type de rencontre commun") : add("Ambiance", "voir", `L'invité cherche : ${libelle("invite", "types", b)}`);
    b.taille.includes("tous") || commun(a2.taille, b.taille) ? add("Table", "ok", libelle("hote", "taille", a2)) : add("Table", "voir", `Hôte : ${libelle("hote", "taille", a2)}. Invité : ${libelle("invite", "taille", b)}`);
    a2.euros === "0" || +b.euros >= +a2.euros ? add("Participation", "ok", a2.euros === "0" ? "Aucune demandée" : `${a2.euros} €`) : add("Participation", "voir", a2.euros === "autre" ? `Hôte : ${a2.euros_autre}` : `${a2.euros} € demandés, ${b.euros} € possibles`);
    const nb = (s) => r.filter((x) => x.s === s).length;
    return { criteres: r, moments, ok: nb("ok"), voir: nb("voir"), non: nb("non"), bloque: r.some((x) => x.bloque) };
  }
  var prenom = (n) => n.split(/\s+/)[0];
  var VUE = { hote: ["age", "compo", "taille", "types", "obs", "cacher", "euros", "desc", "ambiance"], invite: ["age", "etes", "avec", "types", "obs", "cacher", "certif", "euros", "desc"] };
  var COURT = { age: "Âge", compo: "Reçoit en tant que", etes: "Profil", avec: "Vient", taille: "Table", types: "Rencontre", obs: "Shabbat", cacher: "Cacherout", certif: "Certifications", euros: "Participation", desc: "En quelques mots", ambiance: "Ambiance" };
  function vueAutre(p, complet) {
    if (!p) return null;
    return {
      role: p.role,
      prenom: prenom(p.d.nom),
      commune: p.d.commune,
      lignes: VUE[p.role].map((k) => [COURT[k], libelle(p.role, k, p.d)]).filter((x) => x[1]),
      ...complet && { nom: p.d.nom, email: p.d.email, tel: p.d.tel, syna: p.d.syna || "" }
    };
  }
  var vueProp = (db, p, moi) => {
    const cote = p.hote === moi ? "hote" : "invite", lui = cote === "hote" ? "invite" : "hote";
    return { id: p.id, date: p.date, moments: p.moments, nb: p.nb, etat: p.etat, cote, maReponse: p.rep[cote], autre: vueAutre(db.get("people", p[lui]), p.etat === "confirmee") };
  };
  var MDP_MIN = 12;
  var mdpValide = (m) => typeof m === "string" && m.length >= MDP_MIN && m.length <= 200 ? m : non(`Mot de passe : ${MDP_MIN} caractères au minimum.`);
  var parEmail = (db, e) => db.list("people").find((p) => p.d.email === e);
  var PUBLIQUES = {
    inscrire(db, _, { role, d, accord, majeur, mdp }, ctx) {
      if (accord !== true) non("Votre accord explicite est nécessaire.");
      if (majeur !== true) non("Le réseau est réservé aux personnes majeures.");
      mdpValide(mdp);
      const net = nettoyer(role, d);
      if (parEmail(db, net.email) || ctx.estOrga(net.email)) non("Inscription impossible avec cette adresse. Connectez-vous ou contactez l'organisation.");
      const p = { id: ctx.id(), role, d: net, dates: {}, statut: "nouveau", note: "", verif: { ref: null, piece: null }, mdp: ctx.chiffrer(mdp), cree: ctx.jour, accord: ctx.jour };
      db.put("people", p);
      ctx.notifier("orga", "Une nouvelle inscription attend votre confirmation.");
      return { qui: { role: "membre", id: p.id } };
    },
    connecter(db, _, { email, mdp }, ctx) {
      const e = String(email || "").trim().toLowerCase(), m = String(mdp || "").slice(0, 200);
      if (ctx.estOrga(e, m)) return { qui: { role: "orga" } };
      const p = parEmail(db, e);
      return ctx.verifier(m, p?.mdp) ? { qui: { role: "membre", id: p.id } } : non("Adresse ou mot de passe incorrect.", 401);
    }
  };
  var clore = (db, id, motif, ctx) => db.list("props").filter((p) => active(p) && (p.hote === id || p.invite === id)).forEach((p) => {
    db.put("props", { ...p, etat: "annulee", motif });
    ctx.notifier(p.hote === id ? p.invite : p.hote, "Une rencontre a été annulée.");
  });
  var MEMBRE = {
    moi: (db, p) => ({ role: p.role, d: p.d, dates: p.dates, statut: p.statut, piece: p.verif.piece, provisoire: !!p.provisoire, props: db.list("props").filter((x) => x[p.role] === p.id).sort((a2, b) => a2.date < b.date ? -1 : 1).map((x) => vueProp(db, x, p.id)) }),
    modifier(db, p, { d }, ctx) {
      const net = { ...nettoyer(p.role, d), email: p.d.email };
      const q = { ...p, d: net };
      if (["ref_nom", "ref_role", "ref_lieu", "ref_contact"].some((k) => net[k] !== p.d[k])) {
        q.verif = { ...p.verif, ref: null };
        if (p.statut === "valide") q.statut = "nouveau";
        ctx.notifier("orga", "Un référent a changé et doit être vérifié.");
      }
      db.put("people", q);
      return {};
    },
    motdepasse(db, p, { ancien, mdp }, ctx) {
      if (!ctx.verifier(String(ancien || ""), p.mdp)) non("Mot de passe actuel incorrect.");
      db.put("people", { ...p, mdp: ctx.chiffrer(mdpValide(mdp)), provisoire: false });
      return { revoquer: p.id, qui: { role: "membre", id: p.id } };
    },
    // Pièce d'identité : une image JPEG, uniquement si elle a été demandée, effacée dès la décision.
    deposer(db, p, { b64 }, ctx) {
      if (!["demandee", "recue"].includes(p.verif.piece)) non("Aucune pièce d'identité n'est demandée.");
      if (typeof b64 !== "string" || !b64.startsWith("/9j/") || b64.length > 25e5 || !/^[A-Za-z0-9+/]+=*$/.test(b64)) non("Image JPEG de 1,8 Mo au plus attendue.");
      db.put("pieces", { id: p.id, b64, jour: ctx.jour });
      db.put("people", { ...p, verif: { ...p.verif, piece: "recue" } });
      ctx.notifier("orga", "Une pièce attend votre vérification.");
      return {};
    },
    dates(db, p, { date, m, n }, ctx) {
      if (!vendredis(ctx.jour).includes(date)) non("Date hors calendrier.");
      const ms = MOMENTS.map((x) => x[0]).filter((x) => Array.isArray(m) && m.includes(x)), dates = { ...p.dates };
      if (ms.length) {
        dates[date] = { m: ms };
        if (p.role === "hote") {
          if (!(Number.isInteger(n) && n >= 1 && n <= 20)) non("Entre 1 et 20 places.");
          dates[date].n = n;
        }
      } else delete dates[date];
      db.put("people", { ...p, dates });
      return {};
    },
    repondre(db, p, { id, oui, motif }, ctx) {
      const x = db.get("props", id);
      if (!x || x[p.role] !== p.id) non("Proposition introuvable.", 404);
      if (x.etat !== "attente") non("Cette proposition n'attend plus de réponse.");
      if (x.date < ctx.jour) non("Ce Shabbat est passé.");
      const rep = { ...x.rep, [p.role]: !!oui };
      db.put("props", { ...x, rep, etat: !oui ? "declinee" : rep.hote && rep.invite ? "confirmee" : "attente", motif: oui ? x.motif : String(motif || "").slice(0, 500) });
      const lui = x[p.role === "hote" ? "invite" : "hote"];
      if (!oui) {
        ctx.notifier("orga", "Une proposition a été déclinée.");
        ctx.notifier(lui, "Une proposition n'a pas abouti.");
      } else if (rep.hote && rep.invite) {
        ctx.notifier(lui, "Votre rencontre est confirmée. Les coordonnées sont disponibles.");
        ctx.notifier("orga", "Une rencontre est confirmée.");
      }
      return {};
    },
    annuler(db, p, { id, motif }, ctx) {
      const x = db.get("props", id);
      if (!x || x[p.role] !== p.id) non("Proposition introuvable.", 404);
      if (!active(x)) non("Déjà close.");
      db.put("props", { ...x, etat: "annulee", motif: String(motif || "").slice(0, 500) });
      ctx.notifier(x[p.role === "hote" ? "invite" : "hote"], "Une rencontre a été annulée.");
      ctx.notifier("orga", "Une rencontre a été annulée.");
      return {};
    },
    exporter: (db, p) => {
      const { mdp, ...reste } = p;
      return { ...reste, propositions: MEMBRE.moi(db, p).props };
    },
    supprimer(db, p, _, ctx) {
      clore(db, p.id, "Compte supprimé", ctx);
      db.del("pieces", p.id);
      db.del("people", p.id);
      return { sorti: true };
    }
  };
  var manque = (p) => p.verif.ref !== "ok" ? "Le référent n'a pas encore donné un avis favorable." : ["demandee", "recue"].includes(p.verif.piece) ? "La pièce d'identité n'est pas encore vérifiée." : "";
  var ORGA = {
    tout: (db) => ({ people: db.list("people").map(({ mdp, ...p }) => p), props: db.list("props") }),
    referent(db, _, { id, avis }, ctx) {
      const p = db.get("people", id) || non("Profil introuvable.", 404);
      if (!["ok", "non", null].includes(avis)) non("Avis inconnu.");
      db.put("people", { ...p, verif: { ...p.verif, ref: avis, refLe: avis && ctx.jour } });
      return {};
    },
    piece(db, _, { id, decision }, ctx) {
      const p = db.get("people", id) || non("Profil introuvable.", 404);
      if (!["demandee", "ok", null].includes(decision)) non("Décision inconnue.");
      if (decision === "ok" && p.verif.piece !== "recue") non("Aucune pièce reçue.");
      db.del("pieces", id);
      db.put("people", { ...p, verif: { ...p.verif, piece: decision, pieceLe: decision && ctx.jour } });
      if (decision === "demandee") ctx.notifier(id, "Une vérification vous est demandée dans votre espace.");
      return {};
    },
    voirpiece: (db, _, { id }) => ({ b64: (db.get("pieces", id) || non("Aucune pièce.", 404)).b64 }),
    statut(db, _, { id, statut }, ctx) {
      const p = db.get("people", id) || non("Profil introuvable.", 404);
      if (!["nouveau", "valide", "suspendu"].includes(statut)) non("Statut inconnu.");
      if (statut === "valide") {
        const m = manque(p);
        if (m) non(m);
        ctx.notifier(id, "Votre inscription est confirmée. Indiquez vos dates.");
      } else clore(db, id, "Profil suspendu", ctx);
      db.put("people", { ...p, statut });
      return {};
    },
    noter(db, _, { id, note }) {
      const p = db.get("people", id) || non("Profil introuvable.", 404);
      db.put("people", { ...p, note: String(note || "").slice(0, 2e3) });
      return {};
    },
    proposer(db, _, { hote, invite, date, force }, ctx) {
      const h = db.get("people", hote), g = db.get("people", invite);
      if (h?.role !== "hote" || g?.role !== "invite") non("Profil introuvable.", 404);
      if (h.statut !== "valide" || g.statut !== "valide") non("Les deux profils doivent être validés.");
      if (!vendredis(ctx.jour).includes(date)) non("Date hors calendrier.");
      const e = evaluer(h, g, date, db.list("props"));
      if (e.bloque) non("Moment ou nombre de places incompatible.");
      if (e.non && !force) non("Des critères sont incompatibles.");
      db.put("props", { id: ctx.id(), hote, invite, date, moments: e.moments, nb: g.d.nb, etat: "attente", rep: { hote: null, invite: null }, motif: "", cree: ctx.jour });
      [hote, invite].forEach((i) => ctx.notifier(i, "Une proposition vous attend."));
      return {};
    },
    retirer(db, _, { id }, ctx) {
      const x = db.get("props", id) || non("Proposition introuvable.", 404);
      if (!active(x)) non("Déjà close.");
      db.put("props", { ...x, etat: "annulee", motif: "Retirée par l'organisation" });
      [x.hote, x.invite].forEach((i) => ctx.notifier(i, "Une proposition a été retirée."));
      return {};
    },
    recoder(db, _, { id, mdp }, ctx) {
      const p = db.get("people", id) || non("Profil introuvable.", 404);
      db.put("people", { ...p, mdp: ctx.chiffrer(mdpValide(mdp)), provisoire: true });
      return { revoquer: id };
    },
    effacer(db, _, { id }, ctx) {
      if (!db.get("people", id)) non("Profil introuvable.", 404);
      clore(db, id, "Compte supprimé", ctx);
      db.del("pieces", id);
      db.del("people", id);
      return { revoquer: id };
    }
  };
  var a = (t, k) => Object.prototype.hasOwnProperty.call(t, k) && t[k];
  function agir(db, qui, action, args, ctx) {
    args = args && typeof args === "object" ? args : {};
    if (a(PUBLIQUES, action)) return PUBLIQUES[action](db, null, args, ctx);
    if (a(MEMBRE, action)) {
      const p = qui?.role === "membre" && db.get("people", qui.id);
      return p ? MEMBRE[action](db, p, args, ctx) : non("Connexion nécessaire.", 401);
    }
    if (a(ORGA, action)) return qui?.role === "orga" ? ORGA[action](db, null, args, ctx) : non("Réservé à l'organisation.", 403);
    non("Action inconnue.", 404);
  }

  // gas/source.js
  var PROPS = () => PropertiesService.getScriptProperties();
  var hex = (b) => b.map((x) => ((x + 256) % 256).toString(16).padStart(2, "0")).join("");
  var b64u = (b) => Utilities.base64EncodeWebSafe(typeof b === "string" ? Utilities.newBlob(b).getBytes() : Array.from(b, (x) => x > 127 ? x - 256 : x)).replace(/=+$/, "");
  var sha = (s) => hex(Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, s));
  var hasard = () => sha(Utilities.getUuid() + Utilities.getUuid() + Utilities.getUuid());
  var TABLES = ["people", "props", "pieces", "sessions", "abonnements", "notifs"];
  function ouvrirBase() {
    const classeur = SpreadsheetApp.getActiveSpreadsheet(), cache = {};
    const feuille = (t) => classeur.getSheetByName(t);
    const lignes = (t) => cache[t] = cache[t] || feuille(t).getDataRange().getValues().map((r) => [String(r[0]), String(r[1])]);
    const rang = (t, id) => lignes(t).findIndex((r) => r[0] === id);
    return {
      get(t, id) {
        const i = typeof id === "string" && id ? rang(t, id) : -1;
        return i < 0 ? void 0 : JSON.parse(lignes(t)[i][1]);
      },
      list: (t) => lignes(t).filter((r) => r[0]).map((r) => JSON.parse(r[1])),
      put(t, d) {
        const l = [d.id, JSON.stringify(d)], i = rang(t, d.id), L = lignes(t);
        if (l[1].length > 49e3) throw new Refus("Réponses trop longues.");
        if (i >= 0) {
          feuille(t).getRange(i + 1, 1, 1, 2).setValues([l]);
          L[i] = l;
        } else {
          const n = L.length === 1 && !L[0][0] ? 0 : L.length;
          feuille(t).getRange(n + 1, 1, 1, 2).setNumberFormat("@").setValues([l]);
          L[n] = l;
        }
      },
      del(t, id) {
        const i = rang(t, id);
        if (i < 0) return;
        if (lignes(t).length === 1) {
          feuille(t).getRange(1, 1, 1, 2).clearContent();
          lignes(t)[0] = ["", ""];
        } else {
          feuille(t).deleteRow(i + 1);
          lignes(t).splice(i, 1);
        }
      }
    };
  }
  var avecPieces = (db) => ({
    ...db,
    get(t, id) {
      const x = db.get(t, id);
      if (t !== "pieces" || !x) return x;
      const r = UrlFetchApp.fetch(`https://www.googleapis.com/drive/v3/files/${x.fichier}?alt=media`, { headers: { Authorization: "Bearer " + ScriptApp.getOAuthToken() } });
      return { ...x, b64: Utilities.base64Encode(r.getContent()) };
    },
    put(t, d) {
      if (t !== "pieces") return db.put(t, d);
      this.del("pieces", d.id);
      const f = Drive.Files.create({ name: d.id + ".jpg", parents: [PROPS().getProperty("DOSSIER")] }, Utilities.newBlob(Utilities.base64Decode(d.b64), "image/jpeg", d.id + ".jpg"));
      db.put(t, { id: d.id, fichier: f.id, jour: d.jour });
    },
    del(t, id) {
      if (t === "pieces") {
        const x = db.get(t, id);
        if (x) Drive.Files.remove(x.fichier);
      }
      db.del(t, id);
    }
  });
  var empreinte = (m, sel) => hex(Utilities.computeHmacSha256Signature(sel + "|" + m, PROPS().getProperty("POIVRE")));
  var chiffrer = (m) => {
    const sel = hasard().slice(0, 32);
    return sel + ":" + empreinte(m, sel);
  };
  var egal = (a2, b) => {
    let d = a2.length ^ b.length;
    for (let i = 0; i < a2.length; i++) d |= a2.charCodeAt(i) ^ b.charCodeAt(i % b.length);
    return d === 0;
  };
  var verifier = (m, s) => {
    const [sel, h] = (s || "x:" + "0".repeat(64)).split(":");
    return egal(empreinte(m, sel), h) && !!s;
  };
  var estOrga = (e, m) => {
    const p = PROPS().getProperties();
    return !!p.ORGA_EMAIL && e === p.ORGA_EMAIL && (m === void 0 || verifier(m, p.ORGA_MDP));
  };
  function pendantShabbat(t) {
    const [j, h, m] = Utilities.formatDate(t, "Europe/Paris", "u:H:m").split(":").map(Number), n = h * 60 + m;
    return j === 5 && n >= 900 || j === 6 && n < 1410;
  }
  function dureeDeVie(t) {
    let h = 0;
    while (h < 12 && !pendantShabbat(new Date(+t + (h + 1) * 18e5))) h++;
    return h * 1800;
  }
  var SERVICES = /^https:\/\/(fcm\.googleapis\.com|updates\.push\.services\.mozilla\.com|web\.push\.apple\.com|[\w-]+\.push\.apple\.com|[\w.-]+\.notify\.windows\.com)\/[\w\-.~:/?#@!$&'()*+,;=%]+$/;
  function jeton(origine) {
    const c = CacheService.getScriptCache(), k = "jwt:" + origine, deja = c.get(k);
    if (deja) return deja;
    const p = PROPS().getProperties(), s = p.CONTACT || "";
    const corps = b64u(JSON.stringify({ typ: "JWT", alg: "ES256" })) + "." + b64u(JSON.stringify({ aud: origine, exp: Math.floor(Date.now() / 1e3) + 12 * 3600, sub: s.includes("@") ? "mailto:" + s : "https://" + (p.DOMAINE || "shabbat.ayeka.net") }));
    const octets = Uint8Array.from(Utilities.newBlob(corps).getBytes(), (x) => (x + 256) % 256), cle = Uint8Array.from(p.VAPID_PRIVEE.match(/../g), (x) => parseInt(x, 16));
    const j = corps + "." + b64u(p256.sign(octets, cle, { prehash: true, format: "compact" }));
    c.put(k, j, 6 * 3600);
    return j;
  }
  function envoyer() {
    const t = /* @__PURE__ */ new Date();
    if (pendantShabbat(t)) return;
    const v = LockService.getScriptLock();
    v.waitLock(2e4);
    let cibles;
    try {
      const db = ouvrirBase(), N = db.list("notifs"), S = db.list("abonnements");
      N.filter((n) => n.le && n.le < +t - 864e5).forEach((n) => db.del("notifs", n.id));
      const A = N.filter((n) => !n.le);
      if (!A.length) return;
      A.forEach((n) => db.put("notifs", { ...n, le: +t }));
      cibles = S.filter((s) => A.some((n) => n.qui === s.qui));
    } finally {
      SpreadsheetApp.flush();
      v.releaseLock();
    }
    const ttl = String(dureeDeVie(t)), cle = PROPS().getProperty("VAPID_PUBLIQUE"), perdus = [];
    for (const s of cibles) try {
      const r = UrlFetchApp.fetch(s.url, { method: "post", payload: "", headers: { TTL: ttl, Authorization: `vapid t=${jeton(s.url.match(/^https:\/\/[^/]+/)[0])}, k=${cle}` }, muteHttpExceptions: true }), c = r.getResponseCode();
      if (c === 404 || c === 410) perdus.push(s.id);
      else if (c >= 300) console.error("push " + c);
    } catch (e) {
      console.error("push " + e.message);
    }
    if (perdus.length) {
      v.waitLock(2e4);
      try {
        const db = ouvrirBase();
        perdus.forEach((i) => db.del("abonnements", i));
      } finally {
        SpreadsheetApp.flush();
        v.releaseLock();
      }
    }
  }
  var freiner = (k, max, sec) => {
    const c = CacheService.getScriptCache(), n = +(c.get(k) || 0) + 1;
    c.put(k, String(n), sec);
    if (n > max) throw new Refus("Trop d'essais. Réessayez plus tard.", 429);
  };
  var oter = (db, t, f) => db.list(t).filter(f).forEach((x) => db.del(t, x.id));
  function traiter(action, args, brut) {
    const p = PROPS().getProperties(), db = avecPieces(ouvrirBase()), h = brut ? sha(brut) : "", s = h && db.get("sessions", h), qui = s && s.fin > Date.now() ? s.qui : null, moi = qui && (qui.id || "orga");
    const connu = () => moi || (() => {
      throw new Refus("Connexion nécessaire.", 401);
    })();
    const ouvrir = (q) => {
      oter(db, "sessions", (x) => x.fin <= Date.now());
      const t = hasard();
      db.put("sessions", { id: sha(t), qui: q, fin: Date.now() + (q.role === "orga" ? 7 : 30) * 864e5 });
      return { jeton: t, qui: q.role };
    };
    if (action === "etat") return { qui: qui ? qui.role : null, responsable: p.RESPONSABLE || "", contact: p.CONTACT || "", organisateur: p.ORGANISATEUR || "l'organisation", cle: p.VAPID_PUBLIQUE };
    if (action === "sortir") {
      if (h) db.del("sessions", h);
      return {};
    }
    if (action === "notifs") return { textes: db.list("notifs").filter((n) => n.qui === connu() && n.le > Date.now() - 6e5).map((n) => n.texte) };
    if (action === "abonner") {
      const a2 = args.abo;
      connu();
      if (typeof a2?.endpoint !== "string" || a2.endpoint.length > 1e3 || !SERVICES.test(a2.endpoint)) throw new Refus("Service de notification non reconnu.");
      if (db.list("abonnements").filter((x) => x.qui === moi).length >= 10) oter(db, "abonnements", (x) => x.qui === moi);
      db.put("abonnements", { id: sha(a2.endpoint), url: a2.endpoint, qui: moi });
      return {};
    }
    if (action === "desabonner") {
      connu();
      const i = sha(String(args.url));
      if (db.get("abonnements", i)?.qui === moi) db.del("abonnements", i);
      return {};
    }
    if (action === "installer") {
      freiner("installer", 10, 3600);
      if (!p.CODE_INSTALLATION || !egal(String(args.code || "").trim(), p.CODE_INSTALLATION)) throw new Refus("Code inconnu ou déjà utilisé.", 401);
      const e = String(args.email || "").trim().toLowerCase(), m = String(args.mdp || "");
      if (!/^\S+@\S+\.\S+$/.test(e) || m.length < 40) throw new Refus("Adresse et mot de passe nécessaires.");
      if (db.list("people").some((x) => x.d.email === e)) throw new Refus("Cette adresse est déjà celle d'un membre.");
      PROPS().setProperties({ ORGA_EMAIL: e, ORGA_MDP: chiffrer(m) });
      PROPS().deleteProperty("CODE_INSTALLATION");
      oter(db, "sessions", (x) => x.qui.role === "orga");
      return ouvrir({ role: "orga" });
    }
    if (action === "connecter") freiner("c:" + sha(String(args.email || "").trim().toLowerCase()), 20, 900);
    if (action === "inscrire") {
      freiner("inscrire", 40, 3600);
      if (!p.RESPONSABLE || !p.CONTACT || !p.ORGA_EMAIL) throw new Refus("Les inscriptions ne sont pas encore ouvertes.");
    }
    const ctx = {
      jour: Utilities.formatDate(/* @__PURE__ */ new Date(), "Europe/Paris", "yyyy-MM-dd"),
      id: () => Utilities.getUuid(),
      chiffrer,
      verifier,
      estOrga,
      notifier: (q, texte) => db.put("notifs", { id: Utilities.getUuid(), qui: q, texte, le: null })
    };
    const { qui: nouveau, revoquer, sorti, ...r } = agir(db, qui, action, args, ctx);
    if (revoquer) oter(db, "sessions", (x) => x.qui.id === revoquer);
    if (sorti || action === "effacer") {
      const i = sorti ? qui.id : args.id;
      for (const t of ["abonnements", "notifs"]) oter(db, t, (x) => x.qui === i);
      oter(db, "sessions", (x) => x.qui.id === i);
    }
    return nouveau ? { ...r, ...ouvrir(nouveau) } : r;
  }
  function doPost(e) {
    let rep, change = false;
    try {
      let q;
      try {
        q = JSON.parse(e.postData.contents);
      } catch (x) {
        throw new Refus("JSON attendu.");
      }
      const v = LockService.getScriptLock();
      if (!v.tryLock(2e4)) throw new Refus("Serveur occupé. Réessayez.", 503);
      try {
        rep = traiter(String(q.action), q.args && typeof q.args === "object" ? q.args : {}, typeof q.jeton === "string" ? q.jeton : "");
      } finally {
        SpreadsheetApp.flush();
        v.releaseLock();
      }
      change = !["etat", "moi", "tout", "notifs", "connecter", "sortir", "voirpiece", "dates", "noter", "exporter"].includes(q.action);
    } catch (x) {
      if (!(x instanceof Refus)) console.error(x.stack || String(x));
      rep = { erreur: x instanceof Refus ? x.message : "Erreur interne.", status: x instanceof Refus ? x.status : 500 };
    }
    if (change) try {
      envoyer();
    } catch (x) {
      console.error(x.stack || String(x));
    }
    return ContentService.createTextOutput(JSON.stringify(rep)).setMimeType(ContentService.MimeType.JSON);
  }
  var doGet = () => ContentService.createTextOutput("Serveur Shabbat Ensemble");
  function tache() {
    const v = LockService.getScriptLock();
    v.waitLock(2e4);
    try {
      const base = ouvrirBase(), db = avecPieces(base);
      for (const x of base.list("pieces")) if (Date.parse(x.jour) < Date.now() - 30 * 864e5) {
        db.del("pieces", x.id);
        const q = base.get("people", x.id);
        if (q) base.put("people", { ...q, verif: { ...q.verif, piece: "demandee" } });
      }
    } finally {
      SpreadsheetApp.flush();
      v.releaseLock();
    }
    envoyer();
  }
  function preparer() {
    const c = SpreadsheetApp.getActiveSpreadsheet(), p = PROPS();
    for (const t of TABLES) if (!c.getSheetByName(t)) c.insertSheet(t);
    if (!p.getProperty("POIVRE")) p.setProperty("POIVRE", hasard());
    if (!p.getProperty("VAPID_PRIVEE")) {
      let k;
      do
        k = hasard();
      while (!p256.utils.isValidSecretKey(Uint8Array.from(k.match(/../g), (x) => parseInt(x, 16))));
      p.setProperties({ VAPID_PRIVEE: k, VAPID_PUBLIQUE: b64u(p256.getPublicKey(Uint8Array.from(k.match(/../g), (x) => parseInt(x, 16)), false)) });
    }
    if (!p.getProperty("DOSSIER")) p.setProperty("DOSSIER", Drive.Files.create({ name: "Shabbat Ensemble, pièces à vérifier", mimeType: "application/vnd.google-apps.folder" }).id);
    if (!ScriptApp.getProjectTriggers().some((t) => t.getHandlerFunction() === "tache")) ScriptApp.newTrigger("tache").timeBased().everyMinutes(15).create();
    if (!p.getProperty("ORGA_EMAIL")) nouveauCode();
    const m = ["RESPONSABLE", "CONTACT"].filter((k) => !p.getProperty(k));
    if (m.length) console.log("Propriétés du script à remplir : " + m.join(", "));
  }
  function nouveauCode() {
    const k = hasard().slice(0, 32);
    PROPS().setProperty("CODE_INSTALLATION", k);
    console.log("Code d'installation, à saisir sur la page #installation : " + k);
  }
  return __toCommonJS(source_exports);
})();
function doGet(e) { return SE.doGet(e); }
function doPost(e) { return SE.doPost(e); }
function tache(e) { return SE.tache(e); }
function preparer(e) { return SE.preparer(e); }
function nouveauCode(e) { return SE.nouveauCode(e); }
