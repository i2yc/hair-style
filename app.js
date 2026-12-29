// AI 换发型 — generative version (frontend)
// Face detection + hair segmentation run locally (MediaPipe, Apache-2.0).
// The photo is sent to our backend, which calls an image-editing model (Qwen-Image-Edit, Apache-2.0).
// After the result returns, the original face is composited back with landmark alignment,
// and pixels outside the hair region are restored from the original photo.

const MP_VERSION = "0.10.22-rc.20250304";
const MP_ESM = "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@" + MP_VERSION + "/vision_bundle.mjs";
const MP_WASM = "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@" + MP_VERSION + "/wasm";
const FACE_MODEL = "models/face_landmarker.task";
const SEG_MODEL = "models/selfie_multiclass_256x256.tflite";
const MAX_SIDE = 1024;
const REQUEST_TIMEOUT_MS = 150000;

const FACE_OVAL = [
  10, 338, 297, 332, 284, 251, 389, 356, 454, 323, 361, 288,
  397, 365, 379, 378, 400, 377, 152, 148, 176, 149, 150, 136,
  172, 58, 132, 93, 234, 127, 162, 21, 54, 103, 67, 109
];
const BROW_LINE = [127, 162, 21, 70, 63, 105, 66, 107, 9, 336, 296, 334, 293, 300, 251, 389, 356];
const LOWER_FACE_OVAL = [
  454, 323, 361, 288, 397, 365, 379, 378, 400, 377, 152,
  148, 176, 149, 150, 136, 172, 58, 132, 93, 234
];
const ALIGN_IDX = [33, 133, 362, 263, 1, 4, 61, 291, 199, 152, 234, 454];

const I18N = {
  zh: {
    title: "AI 换发型",
    subtitle: "上传人像照片，AI 生成新发型，保留原五官和脸型",
    langBtn: "English",
    camera: "拍照",
    photo: "从相册选照片",
    privacy: "照片会发送到 Cloudflare Workers AI 生成新发型，本应用不会保存照片。Cloudflare 将该模型标注为零数据保留。",
    tips: "建议：正面清晰人像、光线均匀、头部完整，效果最自然。",
    accessLabel: "访问码（如有）",
    accessPlaceholder: "输入访问码",
    modelIdle: "首次使用需下载约 20 MB 本地人脸识别模型",
    modelReady: "本地人脸识别模型已就绪",
    modelErr: "模型加载失败，请检查网络后重试",
    loadingModels: "正在加载本地人脸识别模型（首次约 20 MB）…",
    analyzing: "正在识别人脸与头发区域…",
    generating: "AI 正在生成新发型，大约需要 10–40 秒…",
    compositing: "正在还原原五官并合成…",
    noFaceTitle: "未检测到人脸",
    noFaceText: "照片里没有找到清晰的人脸。请换一张正面、光线充足、面部无遮挡的单人照片再试。",
    badImgTitle: "无法读取照片",
    badImgText: "这张文件不是有效的图片格式，请重新选择照片。",
    retryCamera: "重新拍照",
    retryPhoto: "重选照片",
    backHome: "返回首页",
    originalTag: "原图",
    holdCompare: "按住对比原图",
    showOrig: "看原图",
    showNew: "看效果图",
    chooseStyle: "选择发型",
    catAll: "全部",
    catWomen: "女士",
    catMen: "男士",
    chooseColor: "发色",
    colorAutoNote: "保持原发色",
    colorCustomNote: "自定义发色",
    savePhoto: "保存效果图",
    newPhoto: "换一张照片",
    saveHint: "iPhone 用户点击保存后，可在分享菜单选择「存储图像」或长按图片保存。",
    pickStyleHint: "点选一个发型开始 AI 生成",
    errNetwork: "网络连接失败，请检查网络后重试。",
    errTimeout: "生成超时了，请稍后重试。",
    errRate: "这一小时的生成次数已用完，请稍后再试。",
    errDaily: "今天的生成次数已达上限，请明天再试。",
    errCode: "访问码不正确，请重新输入。",
    errServer: "生成服务暂时不可用，请稍后重试。",
    errConfig: "生成服务尚未配置，暂时无法生成。",
    errAlign: "生成结果里没有找到可对齐的人脸，已保留上一张效果。请换个发型或照片再试。",
    errLarge: "照片太大，请换一张较小的照片。",
    genFailed: "生成失败"
  },
  en: {
    title: "AI Hairstyle Try-On",
    subtitle: "Upload a portrait and let AI generate a new hairstyle while keeping your face",
    langBtn: "中文",
    camera: "Take Photo",
    photo: "Choose from Library",
    privacy: "Your photo is sent to Cloudflare Workers AI to generate the new hairstyle. This app does not store it. Cloudflare lists this model as zero data retention.",
    tips: "Best results: clear front-facing portrait with good lighting and full head visible.",
    accessLabel: "Access code (if you have one)",
    accessPlaceholder: "Enter access code",
    modelIdle: "First use downloads ~20 MB of local face models",
    modelReady: "Local face models ready",
    modelErr: "Failed to load face models. Check network and retry.",
    loadingModels: "Loading local face models (~20 MB first time)…",
    analyzing: "Detecting face and hair region…",
    generating: "AI is generating the new hairstyle, usually 10–40 seconds…",
    compositing: "Restoring your original face and blending…",
    noFaceTitle: "No Face Detected",
    noFaceText: "We couldn't find a clear face in this photo. Please try a well-lit, front-facing portrait.",
    badImgTitle: "Could Not Read Photo",
    badImgText: "This file isn't a supported image. Please choose another photo.",
    retryCamera: "Take Photo Again",
    retryPhoto: "Choose Another Photo",
    backHome: "Back to Home",
    originalTag: "Original",
    holdCompare: "Hold to Compare",
    showOrig: "Original",
    showNew: "Result",
    chooseStyle: "Choose Hairstyle",
    catAll: "All",
    catWomen: "Women",
    catMen: "Men",
    chooseColor: "Hair Color",
    colorAutoNote: "Keeps your hair color",
    colorCustomNote: "Custom color",
    savePhoto: "Save Result",
    newPhoto: "New Photo",
    saveHint: "On iPhone, tap Save and choose 'Save Image' from the share sheet.",
    pickStyleHint: "Tap a hairstyle to start AI generation",
    errNetwork: "Network error. Check your connection and try again.",
    errTimeout: "Generation timed out. Please try again later.",
    errRate: "You've reached this hour's generation limit. Please try again later.",
    errDaily: "Today's generation limit has been reached. Please try again tomorrow.",
    errCode: "That access code isn't right. Please try again.",
    errServer: "The generation service is unavailable right now. Please try again later.",
    errConfig: "The generation service isn't configured yet.",
    errAlign: "Couldn't find an alignable face in the result, so the previous image was kept. Try another style or photo.",
    errLarge: "This photo is too large. Please choose a smaller one.",
    genFailed: "Generation failed"
  }
};

const $ = (id) => document.getElementById(id);
const els = {
  langBtn: $("langBtn"), title: $("title"), subtitle: $("subtitle"),
  home: $("home"), loading: $("loading"), error: $("error"), studio: $("studio"),
  btnCamera: $("btnCamera"), btnPhoto: $("btnPhoto"),
  inputCamera: $("inputCamera"), inputPhoto: $("inputPhoto"),
  modelStatus: $("modelStatus"), modelStatusText: $("modelStatusText"),
  loadingCanvas: $("loadingCanvas"), loadingText: $("loadingText"), progressBar: $("progressBar"),
  errorTitle: $("errorTitle"), errorText: $("errorText"),
  btnErrCamera: $("btnErrCamera"), btnErrPhoto: $("btnErrPhoto"), btnErrHome: $("btnErrHome"),
  resultCanvas: $("resultCanvas"), compareBadge: $("compareBadge"), styleBadge: $("styleBadge"),
  btnCompare: $("btnCompare"), btnToggleOrig: $("btnToggleOrig"),
  filterPills: $("filterPills"), styleGrid: $("styleGrid"),
  colorRow: $("colorRow"), colorNote: $("colorNote"),
  btnSave: $("btnSave"), btnNewPhoto: $("btnNewPhoto"),
  genOverlay: $("genOverlay"), genOverlayText: $("genOverlayText"),
  studioNotice: $("studioNotice"), accessCode: $("accessCode")
};

let lang = "zh";
let faceLandmarker = null;
let imageSegmenter = null;
let modelsPromise = null;
let requestSeq = 0;

const state = {
  w: 0, h: 0,
  origCanvas: null,
  uploadBlob: null,
  lm: null,
  hairMask: null,
  faceSkinMask: null,
  bgMask: null,
  activeCat: "all",
  activeStyleId: "original",
  activeColorId: "match",
  showingOrig: false,
  holdingOrig: false,
  busy: false,
  cache: new Map(),
  current: null
};

function t(key) { return (I18N[lang] && I18N[lang][key]) || I18N.zh[key] || key; }

function applyLang() {
  document.documentElement.lang = lang === "zh" ? "zh-CN" : "en";
  document.querySelectorAll("[data-t]").forEach((el) => {
    el.textContent = t(el.getAttribute("data-t"));
  });
  document.querySelectorAll("[data-tp]").forEach((el) => {
    el.placeholder = t(el.getAttribute("data-tp"));
  });
  els.langBtn.textContent = t("langBtn");
  els.title.textContent = t("title");
  els.subtitle.textContent = t("subtitle");
  document.title = lang === "zh" ? "AI 换发型 · Hairstyle Try-On" : "AI Hairstyle Try-On · AI 换发型";
  if (state.origCanvas) { renderStyleGrid(); renderColorRow(); renderResult(); }
}

function showSection(name) {
  ["home", "loading", "error", "studio"].forEach((s) => els[s].classList.toggle("hidden", s !== name));
}

function setProgress(pct, msg) {
  els.progressBar.style.width = Math.max(0, Math.min(100, pct)) + "%";
  if (msg) els.loadingText.textContent = msg;
}

function apiBase() {
  const q = new URLSearchParams(location.search).get("api");
  if (q && /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(q)) return q;
  return (window.HAIR_GEN_CONFIG && window.HAIR_GEN_CONFIG.apiBase) || "";
}

async function ensureModels() {
  if (faceLandmarker && imageSegmenter) return;
  if (modelsPromise) return modelsPromise;
  modelsPromise = (async () => {
    setProgress(15, t("loadingModels"));
    const vision = await import(MP_ESM);
    const { FilesetResolver, FaceLandmarker, ImageSegmenter } = vision;
    setProgress(35, t("loadingModels"));
    const fileset = await FilesetResolver.forVisionTasks(MP_WASM);
    setProgress(55, t("loadingModels"));
    try {
      faceLandmarker = await FaceLandmarker.createFromOptions(fileset, {
        baseOptions: { modelAssetPath: FACE_MODEL, delegate: "CPU" },
        runningMode: "IMAGE", numFaces: 1,
        minFaceDetectionConfidence: 0.4, minFacePresenceConfidence: 0.4
      });
    } catch (e) {
      faceLandmarker = await FaceLandmarker.createFromOptions(fileset, {
        baseOptions: { modelAssetPath: FACE_MODEL, delegate: "GPU" },
        runningMode: "IMAGE", numFaces: 1
      });
    }
    setProgress(75, t("loadingModels"));
    imageSegmenter = await ImageSegmenter.createFromOptions(fileset, {
      baseOptions: { modelAssetPath: SEG_MODEL, delegate: "CPU" },
      runningMode: "IMAGE",
      outputCategoryMask: false,
      outputConfidenceMasks: true
    });
    els.modelStatus.classList.add("ready");
    els.modelStatus.classList.remove("error");
    els.modelStatusText.textContent = t("modelReady");
  })().catch((err) => {
    modelsPromise = null;
    els.modelStatus.classList.add("error");
    els.modelStatusText.textContent = t("modelErr");
    throw err;
  });
  return modelsPromise;
}

async function loadImageToCanvas(file) {
  let bmp = null;
  if (typeof createImageBitmap === "function") {
    try { bmp = await createImageBitmap(file, { imageOrientation: "from-image" }); } catch (_) {}
  }
  let srcW, srcH, src;
  if (bmp) {
    srcW = bmp.width; srcH = bmp.height; src = bmp;
  } else {
    const url = URL.createObjectURL(file);
    try {
      const img = await new Promise((resolve, reject) => {
        const im = new Image();
        im.onload = () => resolve(im);
        im.onerror = () => reject(new Error("decode failed"));
        im.src = url;
      });
      srcW = img.naturalWidth; srcH = img.naturalHeight; src = img;
    } finally {
      URL.revokeObjectURL(url);
    }
  }
  if (!srcW || !srcH) throw new Error("empty image");
  const scale = Math.min(1, MAX_SIDE / Math.max(srcW, srcH));
  const w = Math.max(64, Math.round(srcW * scale));
  const h = Math.max(64, Math.round(srcH * scale));
  const c = document.createElement("canvas");
  c.width = w; c.height = h;
  c.getContext("2d", { willReadFrequently: true }).drawImage(src, 0, 0, w, h);
  if (bmp && bmp.close) bmp.close();
  return c;
}

async function blobToCanvas(blob) {
  const bmp = await createImageBitmap(blob);
  const c = document.createElement("canvas");
  c.width = bmp.width; c.height = bmp.height;
  c.getContext("2d", { willReadFrequently: true }).drawImage(bmp, 0, 0);
  if (bmp.close) bmp.close();
  return c;
}

function upsampleMask(rawArr, mw, mh, w, h) {
  const out = new Float32Array(w * h);
  if (mw === w && mh === h) { out.set(rawArr); return out; }
  for (let y = 0; y < h; y++) {
    const sy = (y + 0.5) * (mh / h) - 0.5;
    const y0 = Math.max(0, Math.floor(sy)), y1 = Math.min(mh - 1, y0 + 1);
    const fy = Math.max(0, sy - y0);
    for (let x = 0; x < w; x++) {
      const sx = (x + 0.5) * (mw / w) - 0.5;
      const x0 = Math.max(0, Math.floor(sx)), x1 = Math.min(mw - 1, x0 + 1);
      const fx = Math.max(0, sx - x0);
      const i = y * mw;
      const v = rawArr[y0 * mw + x0] * (1 - fx) * (1 - fy) + rawArr[y0 * mw + x1] * fx * (1 - fy) +
                rawArr[y1 * mw + x0] * (1 - fx) * fy + rawArr[y1 * mw + x1] * fx * fy;
      out[y * w + x] = v;
    }
  }
  return out;
}

function boxBlurFloat(src, w, h, radius) {
  const r = Math.max(1, Math.round(radius));
  const diam = 2 * r + 1;
  const tmp = new Float32Array(w * h);
  const dst = new Float32Array(w * h);
  for (let y = 0; y < h; y++) {
    const row = y * w;
    let sum = 0;
    for (let x = -r; x <= r; x++) sum += src[row + Math.min(w - 1, Math.max(0, x))];
    for (let x = 0; x < w; x++) {
      tmp[row + x] = sum / diam;
      sum += src[row + Math.min(w - 1, x + r + 1)] - src[row + Math.max(0, x - r)];
    }
  }
  for (let x = 0; x < w; x++) {
    let sum = 0;
    for (let y = -r; y <= r; y++) sum += tmp[Math.min(h - 1, Math.max(0, y)) * w + x];
    for (let y = 0; y < h; y++) {
      dst[y * w + x] = sum / diam;
      sum += tmp[Math.min(h - 1, y + r + 1) * w + x] - tmp[Math.max(0, y - r) * w + x];
    }
  }
  return dst;
}

function dilateFloat(src, w, h, radius) {
  const r = Math.max(1, Math.round(radius));
  const tmp = new Float32Array(w * h);
  const dst = new Float32Array(w * h);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      let m = 0;
      for (let xx = Math.max(0, x - r); xx <= Math.min(w - 1, x + r); xx++) m = Math.max(m, src[y * w + xx]);
      tmp[y * w + x] = m;
    }
  }
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      let m = 0;
      for (let yy = Math.max(0, y - r); yy <= Math.min(h - 1, y + r); yy++) m = Math.max(m, tmp[yy * w + x]);
      dst[y * w + x] = m;
    }
  }
  return dst;
}

function erodeFloat(src, w, h, radius) {
  const inv = new Float32Array(src.length);
  for (let i = 0; i < src.length; i++) inv[i] = 1 - src[i];
  const d = dilateFloat(inv, w, h, radius);
  for (let i = 0; i < d.length; i++) d[i] = 1 - d[i];
  return d;
}

function rasterizePolyMask(w, h, points, blurRadius) {
  const mc = document.createElement("canvas");
  mc.width = w; mc.height = h;
  const ctx = mc.getContext("2d", { willReadFrequently: true });
  ctx.fillStyle = "#fff";
  ctx.beginPath();
  points.forEach((p, i) => (i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y)));
  ctx.closePath();
  ctx.fill();
  const d = ctx.getImageData(0, 0, w, h).data;
  const m = new Float32Array(w * h);
  for (let i = 0; i < w * h; i++) m[i] = d[i * 4 + 3] / 255;
  return blurRadius > 0 ? boxBlurFloat(m, w, h, blurRadius) : m;
}

function detectLandmarks(canvas) {
  const res = faceLandmarker.detect(canvas);
  if (!res || !res.faceLandmarks || !res.faceLandmarks.length) return null;
  const w = canvas.width, h = canvas.height;
  return res.faceLandmarks[0].map((p) => ({ x: p.x * w, y: p.y * h }));
}

function segmentMasks(canvas) {
  const w = canvas.width, h = canvas.height;
  const seg = imageSegmenter.segment(canvas);
  let hair = new Float32Array(w * h);
  let face = new Float32Array(w * h);
  let bg = new Float32Array(w * h);
  if (seg && seg.confidenceMasks && seg.confidenceMasks.length > 3) {
    const hm = seg.confidenceMasks[1], fm = seg.confidenceMasks[3], bm = seg.confidenceMasks[0];
    hair = upsampleMask(hm.getAsFloat32Array(), hm.width, hm.height, w, h);
    face = upsampleMask(fm.getAsFloat32Array(), fm.width, fm.height, w, h);
    bg = upsampleMask(bm.getAsFloat32Array(), bm.width, bm.height, w, h);
    seg.close();
  }
  return { hair, face, bg };
}

// Similarity transform (scale, rotation, translation) mapping source points to target points.
function similarityTransform(src, dst) {
  const n = src.length;
  let mx = 0, my = 0, ux = 0, uy = 0;
  for (let i = 0; i < n; i++) { mx += src[i].x; my += src[i].y; ux += dst[i].x; uy += dst[i].y; }
  mx /= n; my /= n; ux /= n; uy /= n;
  let a = 0, b = 0, varS = 0;
  for (let i = 0; i < n; i++) {
    const sx = src[i].x - mx, sy = src[i].y - my;
    const dx = dst[i].x - ux, dy = dst[i].y - uy;
    a += sx * dx + sy * dy;
    b += sx * dy - sy * dx;
    varS += sx * sx + sy * sy;
  }
  a /= varS; b /= varS;
  // x' = a*x - b*y + tx ; y' = b*x + a*y + ty
  const tx = ux - (a * mx - b * my);
  const ty = uy - (b * mx + a * my);
  let err = 0;
  for (let i = 0; i < n; i++) {
    const px = a * src[i].x - b * src[i].y + tx;
    const py = b * src[i].x + a * src[i].y + ty;
    err += Math.hypot(px - dst[i].x, py - dst[i].y);
  }
  return { a, b, tx, ty, scale: Math.hypot(a, b), rotDeg: Math.atan2(b, a) * 180 / Math.PI, meanErr: err / n };
}

function warpCanvas(srcCanvas, T, w, h) {
  const c = document.createElement("canvas");
  c.width = w; c.height = h;
  const ctx = c.getContext("2d", { willReadFrequently: true });
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = "high";
  // canvas transform: x' = A x + C y + E, y' = B x + D y + F
  ctx.setTransform(T.a, T.b, -T.b, T.a, T.tx, T.ty);
  ctx.drawImage(srcCanvas, 0, 0);
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  return c;
}

function maskToCanvas(mask, w, h) {
  const c = document.createElement("canvas");
  c.width = w; c.height = h;
  const ctx = c.getContext("2d");
  const img = ctx.createImageData(w, h);
  for (let i = 0; i < w * h; i++) {
    const v = Math.round(Math.max(0, Math.min(1, mask[i])) * 255);
    img.data[i * 4] = v; img.data[i * 4 + 1] = v; img.data[i * 4 + 2] = v; img.data[i * 4 + 3] = 255;
  }
  ctx.putImageData(img, 0, 0);
  return c;
}

function canvasToGray(canvas) {
  const w = canvas.width, h = canvas.height;
  const d = canvas.getContext("2d", { willReadFrequently: true }).getImageData(0, 0, w, h).data;
  const m = new Float32Array(w * h);
  for (let i = 0; i < w * h; i++) m[i] = d[i * 4] / 255;
  return m;
}

function detectHairColor(data, hairMask, n) {
  const samples = [];
  const step = Math.max(1, Math.floor(n / 15000));
  for (let i = 0; i < n; i += step) {
    if (hairMask[i] > 0.6) {
      const r = data[i * 4], g = data[i * 4 + 1], b = data[i * 4 + 2];
      samples.push([0.299 * r + 0.587 * g + 0.114 * b, r, g, b]);
    }
  }
  if (!samples.length) return [58, 44, 36];
  samples.sort((p, q) => p[0] - q[0]);
  const lo = Math.floor(samples.length * 0.2), hi = Math.max(lo + 1, Math.floor(samples.length * 0.55));
  let r = 0, g = 0, b = 0;
  for (let i = lo; i < hi; i++) { r += samples[i][1]; g += samples[i][2]; b += samples[i][3]; }
  const c = hi - lo;
  return [Math.round(r / c), Math.round(g / c), Math.round(b / c)];
}

// Composite in the generated image's coordinates: keep the generated hair,
// clothing and background, and paste the original face back so identity stays.
function compositeGenerated(genCanvas, style) {
  const genLm = detectLandmarks(genCanvas);
  if (!genLm) return { error: "align" };
  const gw = genCanvas.width, gh = genCanvas.height;
  const T = similarityTransform(
    ALIGN_IDX.map((i) => state.lm[i]),
    ALIGN_IDX.map((i) => genLm[i])
  );
  const faceW = Math.hypot(genLm[454].x - genLm[234].x, genLm[454].y - genLm[234].y);
  if (!(T.scale > 0.2 && T.scale < 5) || T.meanErr > faceW * 0.08) return { error: "align" };

  const origWarped = warpCanvas(state.origCanvas, T, gw, gh);
  const genSeg = segmentMasks(genCanvas);
  const pt = (i) => genLm[i];
  const facePts = style.hasBangs ? [...BROW_LINE.map(pt), ...LOWER_FACE_OVAL.map(pt)] : FACE_OVAL.map(pt);
  let faceMask = rasterizePolyMask(gw, gh, facePts, 0);
  faceMask = erodeFloat(faceMask, gw, gh, Math.max(1, Math.round(faceW * 0.012)));
  faceMask = boxBlurFloat(faceMask, gw, gh, Math.max(2, Math.round(faceW * (style.hasBangs ? 0.012 : 0.022))));

  const origData = origWarped.getContext("2d", { willReadFrequently: true }).getImageData(0, 0, gw, gh).data;
  const genData = genCanvas.getContext("2d", { willReadFrequently: true }).getImageData(0, 0, gw, gh).data;
  const n = gw * gh;
  const out = new Uint8ClampedArray(genData.length);
  for (let i = 0; i < n; i++) {
    const j = i * 4;
    const genHairHere = Math.max(0, Math.min(1, (genSeg.hair[i] - 0.35) / 0.4));
    const faceKeep = faceMask[i] * (1 - genHairHere);
    for (let k = 0; k < 3; k++) {
      out[j + k] = Math.round(genData[j + k] * (1 - faceKeep) + origData[j + k] * faceKeep);
    }
    out[j + 3] = 255;
  }
  const c = document.createElement("canvas");
  c.width = gw;
  c.height = gh;
  c.getContext("2d").putImageData(new ImageData(out, gw, gh), 0, 0);
  return {
    canvas: c,
    debug: {
      scale: +T.scale.toFixed(3),
      rotDeg: +T.rotDeg.toFixed(2),
      alignErrPx: +T.meanErr.toFixed(2),
      mode: "face-on-generated"
    }
  };
}

class GenError extends Error {
  constructor(key) { super(key); this.key = key; }
}

async function requestGeneration(styleId, colorId) {
  const base = apiBase();
  if (!base) throw new GenError("errConfig");
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), REQUEST_TIMEOUT_MS);
  let res;
  try {
    const headers = { "Content-Type": state.uploadBlob.type || "image/jpeg", "X-Style": styleId, "X-Color": colorId };
    const code = (els.accessCode && els.accessCode.value.trim()) || "";
    if (code) headers["X-Access-Code"] = code;
    res = await fetch(base.replace(/\/$/, "") + "/generate", { method: "POST", headers, body: state.uploadBlob, signal: ctrl.signal });
  } catch (e) {
    throw new GenError(e && e.name === "AbortError" ? "errTimeout" : "errNetwork");
  } finally {
    clearTimeout(timer);
  }
  if (!res.ok) {
    let code = "";
    try { code = (await res.json()).error || ""; } catch (_) {}
    if (res.status === 429) throw new GenError(code === "daily_cap" ? "errDaily" : "errRate");
    if (res.status === 401) throw new GenError("errCode");
    if (res.status === 413) throw new GenError("errLarge");
    if (res.status === 503) throw new GenError("errConfig");
    throw new GenError("errServer");
  }
  return await res.blob();
}

function setBusy(on, msg) {
  state.busy = on;
  els.genOverlay.classList.toggle("hidden", !on);
  if (msg) els.genOverlayText.textContent = msg;
  els.btnSave.disabled = on;
}

function showNotice(msg) {
  els.studioNotice.textContent = msg || "";
  els.studioNotice.classList.toggle("hidden", !msg);
}

async function selectStyle(styleId, colorId) {
  const style = window.HAIRSTYLES.find((s) => s.id === styleId);
  state.activeStyleId = styleId;
  state.activeColorId = colorId;
  state.showingOrig = false;
  showNotice("");
  renderStyleGrid();
  renderColorRow();

  if (!style || style.isOriginal) {
    state.current = null;
    renderResult();
    return;
  }
  const key = styleId + "|" + colorId;
  if (state.cache.has(key)) {
    state.current = state.cache.get(key);
    renderResult();
    return;
  }
  const seq = ++requestSeq;
  const previous = state.current;
  setBusy(true, t("generating"));
  renderResult();
  try {
    const blob = await requestGeneration(styleId, colorId);
    if (seq !== requestSeq) return;
    setBusy(true, t("compositing"));
    await new Promise((r) => setTimeout(r, 20));
    const genCanvas = await blobToCanvas(blob);
    const comp = compositeGenerated(genCanvas, style);
    if (comp.error) {
      state.current = previous;
      showNotice(t("errAlign"));
    } else {
      const entry = { canvas: comp.canvas, raw: genCanvas, styleId, colorId, debug: comp.debug };
      state.cache.set(key, entry);
      state.current = entry;
    }
  } catch (e) {
    if (seq !== requestSeq) return;
    state.current = previous;
    showNotice(t(e && e.key ? e.key : "errServer"));
  } finally {
    if (seq === requestSeq) {
      setBusy(false);
      renderResult();
    }
  }
}

async function handleFile(file) {
  if (!file) return;
  showSection("loading");
  setProgress(8, t("loadingModels"));
  let origCanvas;
  try {
    origCanvas = await loadImageToCanvas(file);
  } catch (err) {
    els.errorTitle.textContent = t("badImgTitle");
    els.errorText.textContent = t("badImgText");
    showSection("error");
    return;
  }
  els.loadingCanvas.width = origCanvas.width;
  els.loadingCanvas.height = origCanvas.height;
  els.loadingCanvas.getContext("2d").drawImage(origCanvas, 0, 0);
  try {
    await ensureModels();
  } catch (err) {
    els.errorTitle.textContent = t("modelErr");
    els.errorText.textContent = t("modelErr");
    showSection("error");
    return;
  }
  setProgress(86, t("analyzing"));
  await new Promise((r) => setTimeout(r, 30));

  const lm = detectLandmarks(origCanvas);
  if (!lm) {
    els.errorTitle.textContent = t("noFaceTitle");
    els.errorText.textContent = t("noFaceText");
    showSection("error");
    return;
  }
  const seg = segmentMasks(origCanvas);
  const data = origCanvas.getContext("2d", { willReadFrequently: true }).getImageData(0, 0, origCanvas.width, origCanvas.height).data;

  requestSeq++;
  state.w = origCanvas.width; state.h = origCanvas.height;
  state.origCanvas = origCanvas;
  state.uploadBlob = await new Promise((r) => origCanvas.toBlob(r, "image/jpeg", 0.9));
  state.lm = lm;
  state.hairMask = seg.hair;
  state.faceSkinMask = seg.face;
  state.bgMask = seg.bg;
  state.detectedHairRgb = detectHairColor(data, seg.hair, state.w * state.h);
  state.cache = new Map();
  state.current = null;
  state.activeStyleId = "original";
  state.activeColorId = "match";
  state.showingOrig = false;
  state.holdingOrig = false;
  showNotice("");
  setBusy(false);
  setProgress(100);
  renderStyleGrid();
  renderColorRow();
  showSection("studio");
  renderResult();
}

function renderResult() {
  const canvas = els.resultCanvas;
  if (!state.origCanvas) return;
  canvas.width = state.w;
  canvas.height = state.h;
  const ctx = canvas.getContext("2d");
  const showOrig = state.showingOrig || state.holdingOrig || !state.current;
  if (showOrig) ctx.drawImage(state.origCanvas, 0, 0);
  else ctx.drawImage(state.current.canvas, 0, 0);

  const style = window.HAIRSTYLES.find((s) => s.id === state.activeStyleId);
  const isOrig = showOrig || !style || style.isOriginal;
  els.compareBadge.classList.toggle("hidden", !state.holdingOrig && !state.showingOrig);
  els.styleBadge.textContent = isOrig ? t("originalTag") : (lang === "zh" ? style.zh : style.en);
  els.btnToggleOrig.querySelector("span").textContent = state.showingOrig ? t("showNew") : t("showOrig");
  els.colorNote.textContent = state.activeColorId === "match" ? t("colorAutoNote") : t("colorCustomNote");

  window.__hairGenDebug = {
    w: state.w, h: state.h,
    style: state.current ? state.current.styleId : "original",
    color: state.activeColorId,
    busy: state.busy,
    notice: els.studioNotice.classList.contains("hidden") ? "" : els.studioNotice.textContent,
    composite: state.current ? state.current.debug : null,
    uploadBytes: state.uploadBlob ? state.uploadBlob.size : 0
  };
}

function renderStyleGrid() {
  els.styleGrid.innerHTML = "";
  const list = window.HAIRSTYLES.filter((s) => state.activeCat === "all" || s.isOriginal || s.cat === state.activeCat);
  for (const s of list) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "style-item" + (s.id === state.activeStyleId ? " active" : "");
    btn.dataset.id = s.id;
    const thumbHtml = s.isOriginal ? '<span class="orig-ico" aria-hidden="true">✨</span>' : '<img src="' + s.thumb + '" alt="" loading="lazy">';
    btn.innerHTML = '<div class="style-thumb">' + thumbHtml + '</div><span class="style-name">' + (lang === "zh" ? s.zh : s.en) + '</span>';
    btn.addEventListener("click", () => { if (!state.busy) selectStyle(s.id, state.activeColorId); });
    els.styleGrid.appendChild(btn);
  }
}

function renderColorRow() {
  els.colorRow.innerHTML = "";
  for (const c of window.HAIR_COLORS) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "swatch-btn" + (c.id === state.activeColorId ? " active" : "");
    btn.dataset.color = c.id;
    const rgb = c.rgb || state.detectedHairRgb || [58, 44, 36];
    btn.innerHTML = '<span class="swatch-dot" style="background:rgb(' + rgb.join(",") + ')">' + (c.rgb ? "" : "🪄") + '</span>' +
      '<span class="swatch-label">' + (lang === "zh" ? c.zh : c.en) + '</span>';
    btn.addEventListener("click", () => {
      if (state.busy) return;
      if (state.activeStyleId === "original") {
        state.activeColorId = c.id;
        renderColorRow();
        renderResult();
      } else {
        selectStyle(state.activeStyleId, c.id);
      }
    });
    els.colorRow.appendChild(btn);
  }
}

async function saveResultPhoto() {
  const canvas = els.resultCanvas;
  const blob = await new Promise((r) => canvas.toBlob(r, "image/png"));
  if (!blob) return;
  const filename = "hairstyle-" + (state.current ? state.current.styleId : "original") + ".png";
  if (navigator.canShare && navigator.share) {
    try {
      const f = new File([blob], filename, { type: "image/png" });
      if (navigator.canShare({ files: [f] })) {
        await navigator.share({ files: [f], title: t("title") });
        return;
      }
    } catch (e) {
      if (e && e.name === "AbortError") return;
    }
  }
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
}

els.langBtn.addEventListener("click", () => { lang = lang === "zh" ? "en" : "zh"; applyLang(); });
const triggerInput = (inp) => { inp.value = ""; inp.click(); };
els.btnCamera.addEventListener("click", () => triggerInput(els.inputCamera));
els.btnPhoto.addEventListener("click", () => triggerInput(els.inputPhoto));
els.btnErrCamera.addEventListener("click", () => triggerInput(els.inputCamera));
els.btnErrPhoto.addEventListener("click", () => triggerInput(els.inputPhoto));
els.btnErrHome.addEventListener("click", () => showSection("home"));
els.btnNewPhoto.addEventListener("click", () => { requestSeq++; setBusy(false); showSection("home"); });
els.inputCamera.addEventListener("change", (e) => handleFile(e.target.files[0]));
els.inputPhoto.addEventListener("change", (e) => handleFile(e.target.files[0]));

const startHold = (e) => { e.preventDefault(); state.holdingOrig = true; renderResult(); };
const endHold = () => { if (state.holdingOrig) { state.holdingOrig = false; renderResult(); } };
els.btnCompare.addEventListener("pointerdown", startHold);
els.btnCompare.addEventListener("pointerup", endHold);
els.btnCompare.addEventListener("pointercancel", endHold);
els.btnCompare.addEventListener("pointerleave", endHold);
els.btnToggleOrig.addEventListener("click", () => { state.showingOrig = !state.showingOrig; renderResult(); });

els.filterPills.addEventListener("click", (e) => {
  const btn = e.target.closest(".pill");
  if (!btn) return;
  state.activeCat = btn.dataset.cat;
  els.filterPills.querySelectorAll(".pill").forEach((p) => p.classList.toggle("active", p === btn));
  renderStyleGrid();
});
els.btnSave.addEventListener("click", saveResultPhoto);

try {
  const saved = sessionStorage.getItem("hairAccessCode");
  if (saved && els.accessCode) els.accessCode.value = saved;
} catch (_) {}
if (els.accessCode) {
  els.accessCode.addEventListener("input", () => {
    try { sessionStorage.setItem("hairAccessCode", els.accessCode.value.trim()); } catch (_) {}
  });
}

applyLang();
window.__hairGenState = state;
