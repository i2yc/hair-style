// AI 换发型 · Hairstyle Try-On · 100% Local In-Browser AI (v2)
// Models (Apache-2.0):
// 1) MediaPipe Face Landmarker (478 3D landmarks) -> models/face_landmarker.task (~3.6 MB)
// 2) MediaPipe Selfie Multiclass 256x256 Segmenter (bg, hair, body-skin, face-skin, clothes) -> models/selfie_multiclass_256x256.tflite (~15.6 MB)

const MP_VERSION = "0.10.22-rc.20250304";
const MP_ESM = "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@" + MP_VERSION + "/vision_bundle.mjs";
const MP_WASM = "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@" + MP_VERSION + "/wasm";
const FACE_MODEL = "models/face_landmarker.task";
const SEG_MODEL = "models/selfie_multiclass_256x256.tflite";
const ORT_VERSION = "1.21.0";
const ORT_ESM = "https://cdn.jsdelivr.net/npm/onnxruntime-web@" + ORT_VERSION + "/dist/ort.wasm.min.mjs";
const ORT_DIST = "https://cdn.jsdelivr.net/npm/onnxruntime-web@" + ORT_VERSION + "/dist/";
const MIGAN_MODEL = "models/migan_pipeline_v2.onnx";
const MIGAN_SIZE = 512;
const MAX_SIDE = 960;

// Standard MediaPipe 36-point face oval contour (clockwise starting at top forehead 10)
const FACE_OVAL = [
  10, 338, 297, 332, 284, 251, 389, 356, 454, 323, 361, 288,
  397, 365, 379, 378, 400, 377, 152, 148, 176, 149, 150, 136,
  172, 58, 132, 93, 234, 127, 162, 21, 54, 103, 67, 109
];
// Upper eyebrow contour (left temple -> left brow -> nose bridge -> right brow -> right temple)
const BROW_LINE = [127, 162, 21, 70, 63, 105, 66, 107, 9, 336, 296, 334, 293, 300, 251, 389, 356];
const LOWER_FACE_OVAL = [
  454, 323, 361, 288, 397, 365, 379, 378, 400, 377, 152,
  148, 176, 149, 150, 136, 172, 58, 132, 93, 234
];

const I18N = {
  zh: {
    title: "AI 换发型",
    subtitle: "上传人像照片，保留原五官和脸型，试试不同新发型",
    langBtn: "English",
    camera: "拍照",
    photo: "从相册选照片",
    privacy: "所有识别与合成都在手机本地完成，照片不会上传到任何服务器。",
    tips: "建议：正面清晰人像、光线均匀、头部完整，效果最自然。",
    modelIdle: "首次使用需下载约 46 MB 本地 AI 模型（含补全模型）",
    modelReady: "本地 AI 模型已就绪",
    modelErr: "模型加载失败，请检查网络后重试",
    loadingModels: "正在加载本地 AI 模型（首次约 46 MB）…",
    analyzing: "正在识别人脸五官与头发区域…",
    inpainting: "正在清理原发型并准备换发…",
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
    fineTune: "微调",
    scaleLabel: "大小",
    offsetYLabel: "上下位置",
    offsetXLabel: "左右位置",
    resetTune: "恢复默认位置",
    chooseStyle: "选择发型",
    catAll: "全部",
    catWomen: "女士",
    catMen: "男士",
    chooseColor: "发色",
    colorAutoNote: "已自动匹配原发色",
    colorCustomNote: "自定义发色",
    savePhoto: "保存效果图",
    newPhoto: "换一张照片",
    saveHint: "iPhone 用户点击保存后，可在分享菜单选择「存储图像」或长按图片保存。",
    savedOk: "已准备好保存"
  },
  en: {
    title: "AI Hairstyle Try-On",
    subtitle: "Upload a portrait to try new hairstyles while keeping your exact face",
    langBtn: "中文",
    camera: "Take Photo",
    photo: "Choose from Library",
    privacy: "All face & hair AI runs locally on your device. Photos are never uploaded.",
    tips: "Best results: clear front-facing portrait with good lighting and full head visible.",
    modelIdle: "First use downloads ~46 MB of local AI models",
    modelReady: "Local AI models ready",
    modelErr: "Failed to load AI models. Check network and retry.",
    loadingModels: "Loading local AI models (~46 MB first time)…",
    analyzing: "Detecting face landmarks & hair region…",
    inpainting: "Clearing original hair for try-on…",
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
    fineTune: "Adjust",
    scaleLabel: "Size",
    offsetYLabel: "Vertical",
    offsetXLabel: "Horizontal",
    resetTune: "Reset position",
    chooseStyle: "Choose Hairstyle",
    catAll: "All",
    catWomen: "Women",
    catMen: "Men",
    chooseColor: "Hair Color",
    colorAutoNote: "Matched to your hair",
    colorCustomNote: "Custom color",
    savePhoto: "Save Result",
    newPhoto: "New Photo",
    saveHint: "On iPhone, tap Save and choose 'Save Image' from the share sheet.",
    savedOk: "Saved"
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
  btnCompare: $("btnCompare"), btnToggleOrig: $("btnToggleOrig"), btnTuneToggle: $("btnTuneToggle"),
  tunePanel: $("tunePanel"),
  sliderScale: $("sliderScale"), sliderOffsetY: $("sliderOffsetY"), sliderOffsetX: $("sliderOffsetX"),
  valScale: $("valScale"), valOffsetY: $("valOffsetY"), valOffsetX: $("valOffsetX"),
  btnResetTune: $("btnResetTune"),
  filterPills: $("filterPills"), styleGrid: $("styleGrid"),
  colorRow: $("colorRow"), colorNote: $("colorNote"),
  btnSave: $("btnSave"), btnNewPhoto: $("btnNewPhoto")
};

let lang = "zh";
let faceLandmarker = null;
let imageSegmenter = null;
let ortModule = null;
let miganSession = null;
let modelsPromise = null;

let state = {
  w: 0, h: 0,
  origCanvas: null,
  cleanBaseCanvas: null,
  faceRestoreNormal: null,
  faceRestoreBangs: null,
  geom: null,
  detectedHairRgb: [58, 44, 36],
  activeCat: "all",
  activeStyleId: "bob",
  activeColorId: "match",
  showingOrig: false,
  holdingOrig: false,
  tune: { scale: 1.0, offsetY: 0, offsetX: 0 }
};

const rawHairImgCache = new Map();
const tintedHairCache = new Map();

function t(key) { return (I18N[lang] && I18N[lang][key]) || I18N.zh[key] || key; }

function applyLang() {
  document.documentElement.lang = lang === "zh" ? "zh-CN" : "en";
  els.title.textContent = t("title");
  els.subtitle.textContent = t("subtitle");
  els.langBtn.textContent = t("langBtn");
  document.querySelectorAll("[data-t]").forEach((el) => {
    const k = el.getAttribute("data-t");
    if (I18N[lang][k]) el.textContent = I18N[lang][k];
  });
  if (faceLandmarker && imageSegmenter) {
    els.modelStatus.classList.add("ready");
    els.modelStatusText.textContent = t("modelReady");
  }
  renderStyleGrid();
  renderColorRow();
  updateBadges();
}

function showSection(name) {
  ["home", "loading", "error", "studio"].forEach((s) => {
    els[s].classList.toggle("hidden", s !== name);
  });
}

function setProgress(pct, msg) {
  els.progressBar.style.width = Math.max(0, Math.min(100, pct)) + "%";
  if (msg) els.loadingText.textContent = msg;
}

async function ensureModels() {
  if (faceLandmarker && imageSegmenter) return;
  if (modelsPromise) return modelsPromise;
  modelsPromise = (async () => {
    setProgress(12, t("loadingModels"));
    const vision = await import(MP_ESM);
    const { FilesetResolver, FaceLandmarker, ImageSegmenter } = vision;
    setProgress(30, t("loadingModels"));
    const fileset = await FilesetResolver.forVisionTasks(MP_WASM);
    setProgress(50, t("loadingModels"));

    const createFL = async (delegate) => FaceLandmarker.createFromOptions(fileset, {
      baseOptions: { modelAssetPath: FACE_MODEL, delegate },
      runningMode: "IMAGE",
      numFaces: 1,
      minFaceDetectionConfidence: 0.4,
      minFacePresenceConfidence: 0.4
    });

    try {
      faceLandmarker = await createFL("CPU");
    } catch (e) {
      faceLandmarker = await createFL("GPU");
    }
    setProgress(70, t("loadingModels"));

    imageSegmenter = await ImageSegmenter.createFromOptions(fileset, {
      baseOptions: { modelAssetPath: SEG_MODEL, delegate: "CPU" },
      runningMode: "IMAGE",
      outputCategoryMask: false,
      outputConfidenceMasks: true
    });

    setProgress(76, t("loadingModels"));
    // Load MI-GAN neural inpainting model (MIT license) via onnxruntime-web; non-fatal fallback if device is low-RAM
    try {
      ortModule = await import(ORT_ESM);
      ortModule.env.wasm.wasmPaths = ORT_DIST;
      ortModule.env.wasm.numThreads = 1;
      miganSession = await ortModule.InferenceSession.create(MIGAN_MODEL, { executionProviders: ["wasm"] });
    } catch (e) {
      console.warn("MI-GAN unavailable, falling back to pull-push inpainting:", e);
      miganSession = null;
    }

    els.modelStatus.classList.add("ready");
    els.modelStatus.classList.remove("error");
    els.modelStatusText.textContent = t("modelReady");
    setProgress(82);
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
      const v00 = rawArr[y0 * mw + x0], v10 = rawArr[y0 * mw + x1];
      const v01 = rawArr[y1 * mw + x0], v11 = rawArr[y1 * mw + x1];
      out[y * w + x] = v00 * (1 - fx) * (1 - fy) + v10 * fx * (1 - fy) + v01 * (1 - fx) * fy + v11 * fx * fy;
    }
  }
  return out;
}

function boxBlurFloat(src, w, h, radius) {
  if (radius < 1) return src;
  const tmp = new Float32Array(w * h);
  const dst = new Float32Array(w * h);
  const r = Math.round(radius);
  const diam = 2 * r + 1;
  for (let y = 0; y < h; y++) {
    const row = y * w;
    let sum = 0;
    for (let x = -r; x <= r; x++) sum += src[row + Math.max(0, Math.min(w - 1, x))];
    for (let x = 0; x < w; x++) {
      tmp[row + x] = sum / diam;
      const xOut = Math.max(0, x - r);
      const xIn = Math.min(w - 1, x + r + 1);
      sum += src[row + xIn] - src[row + xOut];
    }
  }
  for (let x = 0; x < w; x++) {
    let sum = 0;
    for (let y = -r; y <= r; y++) sum += tmp[Math.max(0, Math.min(h - 1, y)) * w + x];
    for (let y = 0; y < h; y++) {
      dst[y * w + x] = sum / diam;
      const yOut = Math.max(0, y - r);
      const yIn = Math.min(h - 1, y + r + 1);
      sum += tmp[yIn * w + x] - tmp[yOut * w + x];
    }
  }
  return dst;
}

function dilateFloat(src, w, h, radius) {
  if (radius < 1) return src;
  const r = Math.round(radius);
  const tmp = new Float32Array(w * h);
  const dst = new Float32Array(w * h);
  for (let y = 0; y < h; y++) {
    const row = y * w;
    for (let x = 0; x < w; x++) {
      let m = 0;
      const x0 = Math.max(0, x - r), x1 = Math.min(w - 1, x + r);
      for (let xx = x0; xx <= x1; xx++) { const v = src[row + xx]; if (v > m) m = v; }
      tmp[row + x] = m;
    }
  }
  for (let x = 0; x < w; x++) {
    for (let y = 0; y < h; y++) {
      let m = 0;
      const y0 = Math.max(0, y - r), y1 = Math.min(h - 1, y + r);
      for (let yy = y0; yy <= y1; yy++) { const v = tmp[yy * w + x]; if (v > m) m = v; }
      dst[y * w + x] = m;
    }
  }
  return dst;
}

function rasterizePolyMask(w, h, points, blurRadius) {
  const mc = document.createElement("canvas");
  mc.width = w; mc.height = h;
  const ctx = mc.getContext("2d", { willReadFrequently: true });
  ctx.fillStyle = "#000";
  ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = "#fff";
  ctx.beginPath();
  points.forEach((p, i) => i === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y));
  ctx.closePath();
  ctx.fill();
  const d = ctx.getImageData(0, 0, w, h).data;
  let mask = new Float32Array(w * h);
  for (let i = 0; i < w * h; i++) mask[i] = d[i * 4] / 255;
  if (blurRadius > 0) {
    mask = boxBlurFloat(mask, w, h, blurRadius);
    mask = boxBlurFloat(mask, w, h, blurRadius);
  }
  return mask;
}

// Neural inpainting via MI-GAN (MIT license, 512x512 on-device WASM)
async function runMiganInpaint(origCanvas, origData, w, h, eraseMask) {
  if (!miganSession || !ortModule) return null;
  const S = MIGAN_SIZE;
  // Resize image to S x S
  const sc = document.createElement("canvas");
  sc.width = S; sc.height = S;
  const sctx = sc.getContext("2d", { willReadFrequently: true });
  sctx.drawImage(origCanvas, 0, 0, S, S);
  const sData = sctx.getImageData(0, 0, S, S).data;

  // Build CHW uint8 image [1, 3, S, S] and mask [1, 1, S, S] (255 = known, 0 = hole to inpaint)
  const imgBuf = new Uint8Array(3 * S * S);
  const maskBuf = new Uint8Array(S * S);
  const plane = S * S;
  for (let y = 0; y < S; y++) {
    const oy = Math.min(h - 1, Math.floor((y + 0.5) * h / S));
    for (let x = 0; x < S; x++) {
      const ox = Math.min(w - 1, Math.floor((x + 0.5) * w / S));
      const si = (y * S + x) * 4;
      const pi = y * S + x;
      imgBuf[pi] = sData[si];
      imgBuf[plane + pi] = sData[si + 1];
      imgBuf[2 * plane + pi] = sData[si + 2];
      // Threshold 0.25 so even soft wispy original hair halo is cleanly inpainted
      maskBuf[pi] = eraseMask[oy * w + ox] > 0.25 ? 0 : 255;
    }
  }

  const feeds = {
    image: new ortModule.Tensor("uint8", imgBuf, [1, 3, S, S]),
    mask: new ortModule.Tensor("uint8", maskBuf, [1, 1, S, S])
  };
  const out = await miganSession.run(feeds);
  const resData = out.result.data; // uint8 [1, 3, S, S]

  // Put S x S result into canvas and upscale smoothly back to (w, h)
  const rc = document.createElement("canvas");
  rc.width = S; rc.height = S;
  const rctx = rc.getContext("2d");
  const rImg = rctx.createImageData(S, S);
  const rd = rImg.data;
  for (let i = 0; i < plane; i++) {
    rd[i * 4] = resData[i];
    rd[i * 4 + 1] = resData[plane + i];
    rd[i * 4 + 2] = resData[2 * plane + i];
    rd[i * 4 + 3] = 255;
  }
  rctx.putImageData(rImg, 0, 0);

  const uc = document.createElement("canvas");
  uc.width = w; uc.height = h;
  const uctx = uc.getContext("2d", { willReadFrequently: true });
  uctx.drawImage(rc, 0, 0, w, h);
  const upData = uctx.getImageData(0, 0, w, h).data;

  // Composite MI-GAN pixels ONLY inside eraseMask so untouched original photo stays 100% razor sharp!
  const outPixels = new Uint8ClampedArray(origData.length);
  for (let i = 0; i < w * h; i++) {
    const m = eraseMask[i];
    outPixels[i * 4]     = Math.round(origData[i * 4]     * (1 - m) + upData[i * 4]     * m);
    outPixels[i * 4 + 1] = Math.round(origData[i * 4 + 1] * (1 - m) + upData[i * 4 + 1] * m);
    outPixels[i * 4 + 2] = Math.round(origData[i * 4 + 2] * (1 - m) + upData[i * 4 + 2] * m);
    outPixels[i * 4 + 3] = 255;
  }
  return outPixels;
}

// Class-aware Multi-scale Pull-Push Inpainting:
// Excludes face-skin pixels as background sources so skin NEVER bleeds outward onto the background
// around the head, and fills strictly inside the upper face oval with forehead skin color.
function inpaintClassAware(origData, w, h, eraseMask, faceSkinMask, strictFaceMask, foreheadSkinRgb) {
  const n = w * h;
  const levels = [];
  const l0 = {
    w, h,
    r: new Float32Array(n),
    g: new Float32Array(n),
    b: new Float32Array(n),
    a: new Float32Array(n)
  };
  for (let i = 0; i < n; i++) {
    // Only non-erased AND non-face-skin pixels act as background/clothes fill sources!
    const isKnownSource = (eraseMask[i] < 0.16) && (!faceSkinMask || faceSkinMask[i] < 0.35) && (!strictFaceMask || strictFaceMask[i] < 0.25);
    const k = isKnownSource ? 1.0 : 0.0;
    l0.r[i] = origData[i * 4] * k;
    l0.g[i] = origData[i * 4 + 1] * k;
    l0.b[i] = origData[i * 4 + 2] * k;
    l0.a[i] = k;
  }
  levels.push(l0);

  while (levels[levels.length - 1].w > 2 || levels[levels.length - 1].h > 2) {
    const prev = levels[levels.length - 1];
    const nw = Math.max(1, Math.ceil(prev.w / 2));
    const nh = Math.max(1, Math.ceil(prev.h / 2));
    const next = {
      w: nw, h: nh,
      r: new Float32Array(nw * nh),
      g: new Float32Array(nw * nh),
      b: new Float32Array(nw * nh),
      a: new Float32Array(nw * nh)
    };
    for (let y = 0; y < nh; y++) {
      const y0 = y * 2, y1 = Math.min(prev.h - 1, y0 + 1);
      for (let x = 0; x < nw; x++) {
        const x0 = x * 2, x1 = Math.min(prev.w - 1, x0 + 1);
        const i00 = y0 * prev.w + x0, i10 = y0 * prev.w + x1;
        const i01 = y1 * prev.w + x0, i11 = y1 * prev.w + x1;
        const a00 = prev.a[i00], a10 = prev.a[i10], a01 = prev.a[i01], a11 = prev.a[i11];
        const wa = a00 + a10 + a01 + a11;
        const idx = y * nw + x;
        if (wa > 1e-5) {
          next.r[idx] = (prev.r[i00] * a00 + prev.r[i10] * a10 + prev.r[i01] * a01 + prev.r[i11] * a11) / wa;
          next.g[idx] = (prev.g[i00] * a00 + prev.g[i10] * a10 + prev.g[i01] * a01 + prev.g[i11] * a11) / wa;
          next.b[idx] = (prev.b[i00] * a00 + prev.b[i10] * a10 + prev.b[i01] * a01 + prev.b[i11] * a11) / wa;
          next.a[idx] = Math.min(1.0, wa * 0.25);
        }
      }
    }
    levels.push(next);
  }

  for (let lv = levels.length - 2; lv >= 0; lv--) {
    const fine = levels[lv];
    const coarse = levels[lv + 1];
    for (let y = 0; y < fine.h; y++) {
      const cy = Math.min(coarse.h - 1, (y + 0.5) * (coarse.h / fine.h) - 0.5);
      const cy0 = Math.max(0, Math.floor(cy)), cy1 = Math.min(coarse.h - 1, cy0 + 1);
      const fy = Math.max(0, cy - cy0);
      for (let x = 0; x < fine.w; x++) {
        const idx = y * fine.w + x;
        if (fine.a[idx] >= 0.99) continue;
        const cx = Math.min(coarse.w - 1, (x + 0.5) * (coarse.w / fine.w) - 0.5);
        const cx0 = Math.max(0, Math.floor(cx)), cx1 = Math.min(coarse.w - 1, cx0 + 1);
        const fx = Math.max(0, cx - cx0);
        const c00 = cy0 * coarse.w + cx0, c10 = cy0 * coarse.w + cx1;
        const c01 = cy1 * coarse.w + cx0, c11 = cy1 * coarse.w + cx1;
        const w00 = (1 - fx) * (1 - fy), w10 = fx * (1 - fy), w01 = (1 - fx) * fy, w11 = fx * fy;
        const cr = coarse.r[c00] * w00 + coarse.r[c10] * w10 + coarse.r[c01] * w01 + coarse.r[c11] * w11;
        const cg = coarse.g[c00] * w00 + coarse.g[c10] * w10 + coarse.g[c01] * w01 + coarse.g[c11] * w11;
        const cb = coarse.b[c00] * w00 + coarse.b[c10] * w10 + coarse.b[c01] * w01 + coarse.b[c11] * w11;
        const fa = fine.a[idx];
        fine.r[idx] = fine.r[idx] * fa + (1 - fa) * cr;
        fine.g[idx] = fine.g[idx] * fa + (1 - fa) * cg;
        fine.b[idx] = fine.b[idx] * fa + (1 - fa) * cb;
        fine.a[idx] = 1.0;
      }
    }
  }

  const rBuf = l0.r, gBuf = l0.g, bBuf = l0.b;
  const rTmp = new Float32Array(n), gTmp = new Float32Array(n), bTmp = new Float32Array(n);
  for (let pass = 0; pass < 4; pass++) {
    for (let y = 1; y < h - 1; y++) {
      const row = y * w;
      for (let x = 1; x < w - 1; x++) {
        const i = row + x;
        if (eraseMask[i] < 0.08) {
          rTmp[i] = rBuf[i]; gTmp[i] = gBuf[i]; bTmp[i] = bBuf[i];
        } else {
          rTmp[i] = (rBuf[i - 1] + rBuf[i + 1] + rBuf[i - w] + rBuf[i + w]) * 0.25;
          gTmp[i] = (gBuf[i - 1] + gBuf[i + 1] + gBuf[i - w] + gBuf[i + w]) * 0.25;
          bTmp[i] = (bBuf[i - 1] + bBuf[i + 1] + bBuf[i - w] + bBuf[i + w]) * 0.25;
        }
      }
    }
    rBuf.set(rTmp); gBuf.set(gTmp); bBuf.set(bTmp);
  }

  const out = new Uint8ClampedArray(origData.length);
  for (let i = 0; i < n; i++) {
    const m = eraseMask[i];
    let ir = rBuf[i], ig = gBuf[i], ib = bBuf[i];
    // STRICTLY inside the true face oval only, blend erased forehead/bangs hair with forehead skin color!
    const fm = strictFaceMask ? strictFaceMask[i] : 0;
    if (fm > 0.15 && m > 0.08 && foreheadSkinRgb) {
      const sk = Math.min(0.95, fm);
      ir = ir * (1 - sk) + foreheadSkinRgb[0] * sk;
      ig = ig * (1 - sk) + foreheadSkinRgb[1] * sk;
      ib = ib * (1 - sk) + foreheadSkinRgb[2] * sk;
    }
    out[i * 4]     = Math.round(origData[i * 4]     * (1 - m) + ir * m);
    out[i * 4 + 1] = Math.round(origData[i * 4 + 1] * (1 - m) + ig * m);
    out[i * 4 + 2] = Math.round(origData[i * 4 + 2] * (1 - m) + ib * m);
    out[i * 4 + 3] = 255;
  }
  return out;
}

// Sample user's natural hair color from high-confidence hair pixels (20th-55th percentile luminance)
// so highlights and background bleed don't wash out dark or salt-and-pepper hair!
function detectHairColor(origData, hairMask, n) {
  const samples = [];
  const step = Math.max(1, Math.floor(n / 15000));
  for (let i = 0; i < n; i += step) {
    if (hairMask[i] > 0.78) {
      const r = origData[i * 4], g = origData[i * 4 + 1], b = origData[i * 4 + 2];
      const l = 0.299 * r + 0.587 * g + 0.114 * b;
      samples.push({ r, g, b, l });
    }
  }
  if (samples.length < 25) {
    // Fallback to lower threshold if user has very short hair
    for (let i = 0; i < n; i += step) {
      if (hairMask[i] > 0.55) {
        const r = origData[i * 4], g = origData[i * 4 + 1], b = origData[i * 4 + 2];
        const l = 0.299 * r + 0.587 * g + 0.114 * b;
        samples.push({ r, g, b, l });
      }
    }
  }
  if (samples.length < 15) return [52, 38, 30];
  samples.sort((a, b) => a.l - b.l);
  const lo = Math.floor(samples.length * 0.20);
  const hi = Math.max(lo + 1, Math.floor(samples.length * 0.55));
  let sr = 0, sg = 0, sb = 0;
  for (let i = lo; i < hi; i++) { sr += samples[i].r; sg += samples[i].g; sb += samples[i].b; }
  const cnt = hi - lo;
  return [Math.round(sr / cnt), Math.round(sg / cnt), Math.round(sb / cnt)];
}

function detectForeheadSkin(origData, w, h, lm) {
  const fx = lm[10].x * w;
  const fy = (lm[10].y * 0.35 + lm[9].y * 0.65) * h;
  const rad = Math.max(6, Math.round(Math.hypot((lm[454].x - lm[234].x) * w, (lm[454].y - lm[234].y) * h) * 0.08));
  const rs = [], gs = [], bs = [];
  for (let y = Math.max(0, Math.round(fy - rad)); y < Math.min(h, Math.round(fy + rad)); y++) {
    for (let x = Math.max(0, Math.round(fx - rad)); x < Math.min(w, Math.round(fx + rad)); x++) {
      const i = (y * w + x) * 4;
      rs.push(origData[i]); gs.push(origData[i + 1]); bs.push(origData[i + 2]);
    }
  }
  if (!rs.length) return [210, 175, 152];
  rs.sort((a, b) => a - b); gs.sort((a, b) => a - b); bs.sort((a, b) => a - b);
  const mid = rs.length >> 1;
  return [rs[mid], gs[mid], bs[mid]];
}

function buildFaceRestoreCanvas(origCanvas, maskFloat) {
  const w = origCanvas.width, h = origCanvas.height;
  const c = document.createElement("canvas");
  c.width = w; c.height = h;
  const ctx = c.getContext("2d");
  const srcData = origCanvas.getContext("2d").getImageData(0, 0, w, h);
  const out = ctx.createImageData(w, h);
  const sd = srcData.data, od = out.data;
  for (let i = 0; i < w * h; i++) {
    od[i * 4]     = sd[i * 4];
    od[i * 4 + 1] = sd[i * 4 + 1];
    od[i * 4 + 2] = sd[i * 4 + 2];
    od[i * 4 + 3] = Math.round(Math.max(0, Math.min(1, maskFloat[i])) * 255);
  }
  ctx.putImageData(out, 0, 0);
  return c;
}

function loadHairImg(style) {
  if (rawHairImgCache.has(style.id)) return Promise.resolve(rawHairImgCache.get(style.id));
  return new Promise((resolve, reject) => {
    const im = new Image();
    im.crossOrigin = "anonymous";
    im.onload = () => { rawHairImgCache.set(style.id, im); resolve(im); };
    im.onerror = () => reject(new Error("hair asset load failed: " + style.src));
    im.src = style.src;
  });
}

// High-contrast, luminance-preserving recoloring:
// Clamps rel strictly to [0.10, 1.48] so edge/hairline pixels NEVER glow white,
// and boosts strand shadow/highlight depth so dark, brown, blonde, and gray hair all look rich & textured!
function getTintedHairCanvas(style, img, targetRgb) {
  const key = style.id + "|" + targetRgb.join(",");
  if (tintedHairCache.has(key)) return tintedHairCache.get(key);

  const w = img.naturalWidth || 640, h = img.naturalHeight || 640;
  const c = document.createElement("canvas");
  c.width = w; c.height = h;
  const ctx = c.getContext("2d", { willReadFrequently: true });
  ctx.drawImage(img, 0, 0, w, h);
  const id = ctx.getImageData(0, 0, w, h);
  const d = id.data;

  const [mR, mG, mB] = style.meanRgb;
  const meanL = Math.max(0.18, 0.299 * mR + 0.587 * mG + 0.114 * mB);
  const [tR, tG, tB] = targetRgb;
  const tL = (0.299 * tR + 0.587 * tG + 0.114 * tB) / 255;

  // Higher contrast gamma keeps realistic dark roots/grooves between strands even for gray/light hair!
  const gamma = tL < 0.22 ? 1.25 : (tL > 0.55 ? 0.92 : 1.15);
  const specBoost = tL < 0.25 ? 36 : 22;

  for (let i = 0; i < d.length; i += 4) {
    const a = d[i + 3];
    if (a === 0) continue;
    const L = (0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2]) / 255;
    const rel = Math.max(0.10, Math.min(1.48, L / meanL));
    const shade = Math.pow(rel, gamma);
    const af = a / 255;
    const spec = (rel > 1.22 && af > 0.85) ? (rel - 1.22) * specBoost * af : 0;
    d[i]     = Math.max(0, Math.min(255, Math.round(tR * shade + spec)));
    d[i + 1] = Math.max(0, Math.min(255, Math.round(tG * shade + spec)));
    d[i + 2] = Math.max(0, Math.min(255, Math.round(tB * shade + spec)));
  }
  ctx.putImageData(id, 0, 0);
  if (tintedHairCache.size > 24) tintedHairCache.clear();
  tintedHairCache.set(key, c);
  return c;
}

function getActiveTargetRgb() {
  const col = window.HAIR_COLORS.find((c) => c.id === state.activeColorId);
  if (!col || !col.rgb) return state.detectedHairRgb;
  return col.rgb;
}

async function renderResult() {
  const canvas = els.resultCanvas;
  if (!state.origCanvas) return;
  canvas.width = state.w;
  canvas.height = state.h;
  const ctx = canvas.getContext("2d");

  const style = window.HAIRSTYLES.find((s) => s.id === state.activeStyleId);
  if (state.showingOrig || state.holdingOrig || !style || style.isOriginal) {
    ctx.drawImage(state.origCanvas, 0, 0);
    updateBadges();
    return;
  }

  const hairImg = await loadHairImg(style);
  const targetRgb = getActiveTargetRgb();
  const tinted = getTintedHairCanvas(style, hairImg, targetRgb);

  // 1. Clean hair-removed base image
  ctx.drawImage(state.cleanBaseCanvas, 0, 0);

  // 2. Fit hairstyle to the true skull width, center, and roll angle
  const g = state.geom;
  const WIG = tinted.width;
  const wigFaceW = style.faceWidth * WIG;
  const wigFaceH = (style.chinY - style.hairlineY) * WIG;

  const targetW = style.isTight ? g.skullW : g.headW;
  let scaleX = (targetW / wigFaceW) * state.tune.scale;
  let scaleY = (g.faceH / wigFaceH) * state.tune.scale;
  const ratio = scaleY / scaleX;
  if (ratio > 1.12) scaleY = scaleX * 1.12;
  if (ratio < 0.86) scaleY = scaleX * 0.86;

  // Tight short styles sit slightly snugger on the hairline
  const yNudge = style.isTight ? 0.032 : 0.018;
  const anchorX = g.anchorX + state.tune.offsetX * g.headW;
  const anchorY = g.anchorY + (yNudge + state.tune.offsetY) * g.faceH;

  ctx.save();
  ctx.translate(anchorX, anchorY);
  ctx.rotate(g.roll);
  ctx.scale(scaleX, scaleY);
  ctx.shadowColor = "rgba(18, 12, 10, 0.14)";
  ctx.shadowBlur = 6;
  ctx.shadowOffsetY = 2;
  ctx.drawImage(tinted, -style.cx * WIG, -style.hairlineY * WIG);
  ctx.restore();

  // 3. Restore 100% original untouched face pixels (softly feathered at upper forehead, crisp on features/jaw)
  const faceLayer = style.hasBangs ? state.faceRestoreBangs : state.faceRestoreNormal;
  if (faceLayer) {
    ctx.drawImage(faceLayer, 0, 0);
  }

  updateBadges();
  window.__hairStyleDebug = {
    w: state.w, h: state.h,
    style: style.id,
    color: state.activeColorId,
    targetRgb,
    detectedHairRgb: state.detectedHairRgb,
    rollDeg: +(g.roll * 180 / Math.PI).toFixed(1),
    headW: Math.round(g.headW),
    skullW: Math.round(g.skullW),
    faceH: Math.round(g.faceH)
  };
}

function updateBadges() {
  const style = window.HAIRSTYLES.find((s) => s.id === state.activeStyleId);
  const isOrig = state.showingOrig || state.holdingOrig || !style || style.isOriginal;
  els.compareBadge.classList.toggle("hidden", !state.holdingOrig && !state.showingOrig);
  els.styleBadge.textContent = isOrig ? t("originalTag") : (lang === "zh" ? style.zh : style.en);
  els.btnToggleOrig.classList.toggle("active", state.showingOrig);
  els.btnToggleOrig.querySelector("span").textContent = state.showingOrig ? t("showNew") : t("showOrig");
  els.colorNote.textContent = state.activeColorId === "match" ? t("colorAutoNote") : t("colorCustomNote");
}

function renderStyleGrid() {
  els.styleGrid.innerHTML = "";
  const list = window.HAIRSTYLES.filter((s) => state.activeCat === "all" || s.isOriginal || s.cat === state.activeCat);
  for (const s of list) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "style-item" + (s.id === state.activeStyleId ? " active" : "");
    btn.dataset.id = s.id;
    const thumbHtml = s.isOriginal
      ? '<span class="orig-ico" aria-hidden="true">✨</span>'
      : '<img src="' + s.thumb + '" alt="" loading="lazy">';
    btn.innerHTML = '<div class="style-thumb">' + thumbHtml + '</div><span class="style-name">' + (lang === "zh" ? s.zh : s.en) + '</span>';
    btn.addEventListener("click", () => {
      state.activeStyleId = s.id;
      state.showingOrig = false;
      renderStyleGrid();
      renderResult();
    });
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
    const rgb = c.rgb || state.detectedHairRgb;
    const bg = "rgb(" + rgb[0] + "," + rgb[1] + "," + rgb[2] + ")";
    btn.innerHTML =
      '<span class="swatch-dot" style="background:' + bg + '">' + (c.rgb ? "" : "🪄") + '</span>' +
      '<span class="swatch-label">' + (lang === "zh" ? c.zh : c.en) + '</span>';
    btn.addEventListener("click", () => {
      state.activeColorId = c.id;
      state.showingOrig = false;
      renderColorRow();
      renderResult();
    });
    els.colorRow.appendChild(btn);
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
    els.errorText.textContent = String(err && err.message || err);
    showSection("error");
    return;
  }

  setProgress(86, t("analyzing"));
  await new Promise((r) => setTimeout(r, 30));

  const w = origCanvas.width, h = origCanvas.height;
  const flRes = faceLandmarker.detect(origCanvas);
  if (!flRes || !flRes.faceLandmarks || flRes.faceLandmarks.length === 0) {
    els.errorTitle.textContent = t("noFaceTitle");
    els.errorText.textContent = t("noFaceText");
    showSection("error");
    return;
  }

  const lm = flRes.faceLandmarks[0];
  const pt = (idx) => ({ x: lm[idx].x * w, y: lm[idx].y * h });

  const pForehead = pt(10);
  const pChin = pt(152);
  const pLeftEdge = pt(234);
  const pRightEdge = pt(454);
  const pLeftTemple = pt(127);
  const pRightTemple = pt(356);
  const pLeftEye = { x: (lm[33].x + lm[133].x) * 0.5 * w, y: (lm[33].y + lm[133].y) * 0.5 * h };
  const pRightEye = { x: (lm[263].x + lm[362].x) * 0.5 * w, y: (lm[263].y + lm[362].y) * 0.5 * h };

  const roll = Math.atan2(pRightEye.y - pLeftEye.y, pRightEye.x - pLeftEye.x);
  const faceW = Math.hypot(pRightEdge.x - pLeftEdge.x, pRightEdge.y - pLeftEdge.y);
  const templeW = Math.hypot(pRightTemple.x - pLeftTemple.x, pRightTemple.y - pLeftTemple.y);
  const headW = Math.max(faceW, templeW * 1.03);
  const skullW = Math.max(faceW * 1.05, templeW * 1.08);
  const faceH = Math.hypot(pChin.x - pForehead.x, pChin.y - pForehead.y);

  // Center the wig horizontally on the skull (midpoint of temples/ears projected along head up-axis)
  // so slight head yaw never shifts the hair off-center!
  const skullMidX = (pLeftTemple.x + pRightTemple.x + pLeftEdge.x + pRightEdge.x) * 0.25;
  const skullMidY = (pLeftTemple.y + pRightTemple.y + pLeftEdge.y + pRightEdge.y) * 0.25;
  const upX = Math.sin(roll), upY = -Math.cos(roll);
  const foreheadUpDist = (pForehead.x - skullMidX) * upX + (pForehead.y - skullMidY) * upY;
  const axisForeheadX = skullMidX + upX * foreheadUpDist;
  const axisForeheadY = skullMidY + upY * foreheadUpDist;
  const anchorX = axisForeheadX * 0.65 + pForehead.x * 0.35;
  const anchorY = axisForeheadY * 0.65 + pForehead.y * 0.35;

  // Run Selfie Multiclass Segmenter (0=bg, 1=hair, 2=body-skin, 3=face-skin, 4=clothes, 5=others)
  const segRes = imageSegmenter.segment(origCanvas);
  let hairMask = new Float32Array(w * h);
  let faceSkinMask = new Float32Array(w * h);
  if (segRes && segRes.confidenceMasks && segRes.confidenceMasks.length > 3) {
    hairMask = upsampleMask(segRes.confidenceMasks[1].getAsFloat32Array(), segRes.confidenceMasks[1].width, segRes.confidenceMasks[1].height, w, h);
    faceSkinMask = upsampleMask(segRes.confidenceMasks[3].getAsFloat32Array(), segRes.confidenceMasks[3].width, segRes.confidenceMasks[3].height, w, h);
    segRes.close();
  }

  setProgress(93, t("inpainting"));
  await new Promise((r) => setTimeout(r, 20));

  const origData = origCanvas.getContext("2d", { willReadFrequently: true }).getImageData(0, 0, w, h).data;
  const detectedHairRgb = detectHairColor(origData, hairMask, w * h);
  const foreheadSkinRgb = detectForeheadSkin(origData, w, h, lm);

  const faceCenterX = (pLeftEdge.x + pRightEdge.x) * 0.5;
  const faceCenterY = (pForehead.y + pChin.y) * 0.5;

  // Strict face oval (used ONLY inside the face for forehead skin hint during inpainting)
  const strictFaceMask = rasterizePolyMask(w, h, FACE_OVAL.map(pt), Math.max(2, Math.round(faceW * 0.015)));

  // Soft hairline face restoration mask:
  // Pull upper forehead points down ~14% toward brows + softly feather so hair blends organically onto forehead skin!
  const topSet = new Set([10, 338, 297, 332, 67, 109, 103]);
  const normalOvalPts = FACE_OVAL.map((idx) => {
    const p = pt(idx);
    if (topSet.has(idx)) {
      return {
        x: p.x + (faceCenterX - p.x) * 0.05,
        y: p.y + (faceCenterY - p.y) * 0.14
      };
    }
    return p;
  });
  const blurSoft = Math.max(4, Math.round(faceW * 0.032));
  const blurTight = Math.max(2, Math.round(faceW * 0.016));
  const normalFaceMask = rasterizePolyMask(w, h, normalOvalPts, blurSoft);

  // Lower face (eyebrows downward) — ALWAYS 100% crisp untouched original pixels!
  const bangsPts = [...BROW_LINE.map(pt), ...LOWER_FACE_OVAL.map(pt)];
  const bangsFaceMask = rasterizePolyMask(w, h, bangsPts, blurTight);

  // Hair removal mask: dilated hair segmentation MINUS strict lower face (brows downward)
  const softHair = new Float32Array(w * h);
  for (let i = 0; i < w * h; i++) {
    softHair[i] = Math.max(0, Math.min(1, (hairMask[i] - 0.20) / 0.32));
  }
  const dilR = Math.max(4, Math.round(Math.max(w, h) * 0.009));
  let eraseMask = dilateFloat(softHair, w, h, dilR);
  eraseMask = boxBlurFloat(eraseMask, w, h, Math.max(2, Math.round(dilR * 0.65)));
  for (let i = 0; i < w * h; i++) {
    eraseMask[i] *= (1 - bangsFaceMask[i]);
  }

  // Always compute fast class-aware pull-push baseline (~20ms) as color-consistent prior,
  // then run MI-GAN (MIT) for sharp neural texture while suppressing any Places2 color hallucinations!
  const basePixels = inpaintClassAware(origData, w, h, eraseMask, faceSkinMask, strictFaceMask, foreheadSkinRgb);
  let cleanPixels = basePixels;
  try {
    const miganPixels = await runMiganInpaint(origCanvas, origData, w, h, eraseMask);
    if (miganPixels) {
      cleanPixels = new Uint8ClampedArray(origData.length);
      for (let i = 0; i < w * h; i++) {
        const m = eraseMask[i];
        const j = i * 4;
        if (m < 0.02) {
          cleanPixels[j] = origData[j]; cleanPixels[j + 1] = origData[j + 1]; cleanPixels[j + 2] = origData[j + 2]; cleanPixels[j + 3] = 255;
          continue;
        }
        const mr = miganPixels[j], mg = miganPixels[j + 1], mb = miganPixels[j + 2];
        const br = basePixels[j],  bg = basePixels[j + 1],  bb = basePixels[j + 2];
        // Suppress random Places2 chroma hallucinations (e.g., sudden bright blue/red objects) where MI-GAN diverges wildly from surrounding color
        const diff = (Math.abs(mr - br) + Math.abs(mg - bg) + Math.abs(mb - bb)) / 3;
        const trust = diff < 34 ? 1.0 : Math.max(0.0, 1.0 - (diff - 34) / 38);
        cleanPixels[j]     = Math.round(br * (1 - trust) + mr * trust);
        cleanPixels[j + 1] = Math.round(bg * (1 - trust) + mg * trust);
        cleanPixels[j + 2] = Math.round(bb * (1 - trust) + mb * trust);
        cleanPixels[j + 3] = 255;
      }
    }
  } catch (e) {
    console.warn("MI-GAN run failed, using fallback:", e);
  }
  const cleanBaseCanvas = document.createElement("canvas");
  cleanBaseCanvas.width = w; cleanBaseCanvas.height = h;
  cleanBaseCanvas.getContext("2d").putImageData(new ImageData(cleanPixels, w, h), 0, 0);

  // Combine crisp lower face (eyes/brows/nose/mouth/jaw) with softly feathered upper forehead,
  // excluding any old hair/bangs pixels above the eyebrows so old hair is never painted back!
  const finalNormalFaceMask = new Float32Array(w * h);
  for (let i = 0; i < w * h; i++) {
    const upperHair = eraseMask[i] * (1 - bangsFaceMask[i]);
    const upper = normalFaceMask[i] * (1 - upperHair);
    finalNormalFaceMask[i] = Math.max(bangsFaceMask[i], upper);
  }

  state.w = w; state.h = h;
  state.origCanvas = origCanvas;
  state.cleanBaseCanvas = cleanBaseCanvas;
  state.faceRestoreNormal = buildFaceRestoreCanvas(origCanvas, finalNormalFaceMask);
  state.faceRestoreBangs = buildFaceRestoreCanvas(origCanvas, bangsFaceMask);
  state.geom = { anchorX, anchorY, headW, skullW, faceH, roll };
  state.detectedHairRgb = detectedHairRgb;
  state.activeColorId = "match";
  state.activeStyleId = "bob";
  state.showingOrig = false;
  state.holdingOrig = false;
  state.tune = { scale: 1.0, offsetY: 0, offsetX: 0 };
  syncSliders();

  setProgress(100);
  renderStyleGrid();
  renderColorRow();
  showSection("studio");
  await renderResult();
}

function syncSliders() {
  els.sliderScale.value = state.tune.scale.toFixed(2);
  els.valScale.textContent = Math.round(state.tune.scale * 100) + "%";
  els.sliderOffsetY.value = state.tune.offsetY.toFixed(3);
  els.valOffsetY.textContent = Math.round(state.tune.offsetY * 100);
  els.sliderOffsetX.value = state.tune.offsetX.toFixed(3);
  els.valOffsetX.textContent = Math.round(state.tune.offsetX * 100);
}

async function saveResultPhoto() {
  const canvas = els.resultCanvas;
  const blob = await new Promise((r) => canvas.toBlob(r, "image/png"));
  if (!blob) return;
  const filename = "hairstyle-" + state.activeStyleId + ".png";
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

els.langBtn.addEventListener("click", () => {
  lang = lang === "zh" ? "en" : "zh";
  applyLang();
});

const triggerInput = (inp) => { inp.value = ""; inp.click(); };
els.btnCamera.addEventListener("click", () => triggerInput(els.inputCamera));
els.btnPhoto.addEventListener("click", () => triggerInput(els.inputPhoto));
els.btnErrCamera.addEventListener("click", () => triggerInput(els.inputCamera));
els.btnErrPhoto.addEventListener("click", () => triggerInput(els.inputPhoto));
els.btnErrHome.addEventListener("click", () => showSection("home"));
els.btnNewPhoto.addEventListener("click", () => showSection("home"));
els.inputCamera.addEventListener("change", (e) => handleFile(e.target.files[0]));
els.inputPhoto.addEventListener("change", (e) => handleFile(e.target.files[0]));

const startHold = (e) => { e.preventDefault(); state.holdingOrig = true; renderResult(); };
const endHold = () => { if (state.holdingOrig) { state.holdingOrig = false; renderResult(); } };
els.btnCompare.addEventListener("pointerdown", startHold);
els.btnCompare.addEventListener("pointerup", endHold);
els.btnCompare.addEventListener("pointercancel", endHold);
els.btnCompare.addEventListener("pointerleave", endHold);

els.btnToggleOrig.addEventListener("click", () => {
  state.showingOrig = !state.showingOrig;
  renderResult();
});

els.btnTuneToggle.addEventListener("click", () => {
  const hidden = els.tunePanel.classList.toggle("hidden");
  els.btnTuneToggle.classList.toggle("active", !hidden);
});

els.sliderScale.addEventListener("input", () => { state.tune.scale = parseFloat(els.sliderScale.value); syncSliders(); renderResult(); });
els.sliderOffsetY.addEventListener("input", () => { state.tune.offsetY = parseFloat(els.sliderOffsetY.value); syncSliders(); renderResult(); });
els.sliderOffsetX.addEventListener("input", () => { state.tune.offsetX = parseFloat(els.sliderOffsetX.value); syncSliders(); renderResult(); });
els.btnResetTune.addEventListener("click", () => { state.tune = { scale: 1.0, offsetY: 0, offsetX: 0 }; syncSliders(); renderResult(); });

els.filterPills.addEventListener("click", (e) => {
  const btn = e.target.closest(".pill");
  if (!btn) return;
  state.activeCat = btn.dataset.cat;
  els.filterPills.querySelectorAll(".pill").forEach((p) => p.classList.toggle("active", p === btn));
  renderStyleGrid();
});

els.btnSave.addEventListener("click", saveResultPhoto);
applyLang();
