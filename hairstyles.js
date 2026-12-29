// Calibrated hairstyle definitions & color presets (v4 - 7 verified zero-fringe styles)
window.HAIRSTYLES = [
  {
    id: "original",
    cat: "all",
    zh: "保持原样",
    en: "Original",
    isOriginal: true
  },
  {
    id: "bob",
    cat: "women",
    zh: "齐耳波波头",
    en: "Classic Bob",
    src: "assets/hair/bob.png?v=4",
    thumb: "assets/thumbs/bob.png?v=4",
    cx: 0.515, hairlineY: 0.245, chinY: 0.735, faceWidth: 0.340,
    hasBangs: false,
    meanRgb: [0.3662, 0.3137, 0.2831]
  },
  {
    id: "long-straight",
    cat: "women",
    zh: "飘逸长直发",
    en: "Long Straight",
    src: "assets/hair/long-straight.png?v=4",
    thumb: "assets/thumbs/long-straight.png?v=4",
    cx: 0.503, hairlineY: 0.145, chinY: 0.435, faceWidth: 0.205,
    hasBangs: false,
    meanRgb: [0.4715, 0.4009, 0.3554]
  },
  {
    id: "wavy",
    cat: "women",
    zh: "浪漫大波浪",
    en: "Soft Waves",
    src: "assets/hair/wavy.png?v=4",
    thumb: "assets/thumbs/wavy.png?v=4",
    cx: 0.502, hairlineY: 0.130, chinY: 0.455, faceWidth: 0.218,
    hasBangs: false,
    meanRgb: [0.4108, 0.3426, 0.2941]
  },
  {
    id: "bangs",
    cat: "women",
    zh: "空气刘海",
    en: "Airy Bangs",
    src: "assets/hair/bangs.png?v=4",
    thumb: "assets/thumbs/bangs.png?v=4",
    cx: 0.508, hairlineY: 0.195, chinY: 0.575, faceWidth: 0.280,
    hasBangs: true,
    meanRgb: [0.4434, 0.3807, 0.3365]
  },
  {
    id: "curly",
    cat: "women",
    zh: "复古自然卷",
    en: "Natural Curls",
    src: "assets/hair/curly.png?v=4",
    thumb: "assets/thumbs/curly.png?v=4",
    cx: 0.512, hairlineY: 0.230, chinY: 0.570, faceWidth: 0.245,
    hasBangs: false,
    meanRgb: [0.4057, 0.3333, 0.2812]
  },
  {
    id: "side-part",
    cat: "men",
    zh: "经典偏分",
    en: "Classic Side-Part",
    src: "assets/hair/side-part.png?v=4",
    thumb: "assets/thumbs/side-part.png?v=4",
    cx: 0.502, hairlineY: 0.325, chinY: 0.895, faceWidth: 0.460,
    hasBangs: false,
    isTight: true,
    meanRgb: [0.3193, 0.2750, 0.2408]
  },
  {
    id: "short-crop",
    cat: "men",
    zh: "清爽短碎发",
    en: "Short Crop",
    src: "assets/hair/short-crop.png?v=4",
    thumb: "assets/thumbs/short-crop.png?v=4",
    cx: 0.502, hairlineY: 0.405, chinY: 0.905, faceWidth: 0.462,
    hasBangs: false,
    isTight: true,
    meanRgb: [0.3904, 0.3343, 0.2955]
  }
];

window.HAIR_COLORS = [
  { id: "match",     zh: "原发色", en: "Match",    rgb: null },
  { id: "black",     zh: "自然黑", en: "Black",    rgb: [28, 26, 28] },
  { id: "darkbrown", zh: "深棕",   en: "Espresso", rgb: [62, 42, 32] },
  { id: "chestnut",  zh: "栗色",   en: "Chestnut", rgb: [108, 66, 42] },
  { id: "caramel",   zh: "焦糖棕", en: "Caramel",  rgb: [150, 98, 58] },
  { id: "blonde",    zh: "蜂蜜金", en: "Blonde",   rgb: [196, 158, 98] },
  { id: "auburn",    zh: "酒红",   en: "Auburn",   rgb: [120, 44, 44] },
  { id: "silver",    zh: "银灰",   en: "Silver",   rgb: [158, 160, 168] }
];
