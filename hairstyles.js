// Calibrated hairstyle definitions & color presets
// Each asset is a 640x640 RGBA PNG with calibrated face-oval anchors:
// cx: horizontal center of face opening (0..1)
// hairlineY: top of forehead (MediaPipe landmark 10)
// chinY: bottom of chin (MediaPipe landmark 152)
// faceWidth: cheekbone-to-cheekbone width (MediaPipe 234 <-> 454)
// hasBangs: if true, upper forehead allows hair bangs to drape above eyebrows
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
    src: "assets/hair/bob.png",
    thumb: "assets/thumbs/bob.png",
    cx: 0.515, hairlineY: 0.245, chinY: 0.735, faceWidth: 0.345,
    hasBangs: false,
    meanRgb: [0.3686, 0.3162, 0.2857]
  },
  {
    id: "long-straight",
    cat: "women",
    zh: "飘逸长直发",
    en: "Long Straight",
    src: "assets/hair/long-straight.png",
    thumb: "assets/thumbs/long-straight.png",
    cx: 0.503, hairlineY: 0.145, chinY: 0.435, faceWidth: 0.205,
    hasBangs: false,
    meanRgb: [0.4798, 0.4101, 0.3652]
  },
  {
    id: "wavy",
    cat: "women",
    zh: "浪漫大波浪",
    en: "Soft Waves",
    src: "assets/hair/wavy.png",
    thumb: "assets/thumbs/wavy.png",
    cx: 0.502, hairlineY: 0.130, chinY: 0.455, faceWidth: 0.220,
    hasBangs: false,
    meanRgb: [0.4186, 0.3511, 0.3031]
  },
  {
    id: "bangs",
    cat: "women",
    zh: "空气刘海",
    en: "Airy Bangs",
    src: "assets/hair/bangs.png",
    thumb: "assets/thumbs/bangs.png",
    cx: 0.508, hairlineY: 0.195, chinY: 0.575, faceWidth: 0.280,
    hasBangs: true,
    meanRgb: [0.4548, 0.3929, 0.3493]
  },
  {
    id: "ponytail",
    cat: "women",
    zh: "清爽高马尾",
    en: "High Ponytail",
    src: "assets/hair/ponytail.png",
    thumb: "assets/thumbs/ponytail.png",
    cx: 0.520, hairlineY: 0.245, chinY: 0.718, faceWidth: 0.345,
    hasBangs: false,
    meanRgb: [0.3953, 0.3145, 0.2547]
  },
  {
    id: "curly",
    cat: "women",
    zh: "复古自然卷",
    en: "Natural Curls",
    src: "assets/hair/curly.png",
    thumb: "assets/thumbs/curly.png",
    cx: 0.512, hairlineY: 0.230, chinY: 0.570, faceWidth: 0.245,
    hasBangs: false,
    meanRgb: [0.4153, 0.3438, 0.2923]
  },
  {
    id: "short-crop",
    cat: "men",
    zh: "清爽短碎发",
    en: "Short Crop",
    src: "assets/hair/short-crop.png",
    thumb: "assets/thumbs/short-crop.png",
    cx: 0.503, hairlineY: 0.345, chinY: 0.735, faceWidth: 0.348,
    hasBangs: false,
    meanRgb: [0.3439, 0.2909, 0.2509]
  },
  {
    id: "buzz-cut",
    cat: "men",
    zh: "干练寸头",
    en: "Buzz Cut",
    src: "assets/hair/buzz-cut.png",
    thumb: "assets/thumbs/buzz-cut.png",
    cx: 0.502, hairlineY: 0.445, chinY: 0.880, faceWidth: 0.460,
    hasBangs: false,
    meanRgb: [0.4474, 0.3874, 0.3318]
  }
];

window.HAIR_COLORS = [
  { id: "match",    zh: "原发色", en: "Match",    rgb: null },
  { id: "black",    zh: "自然黑", en: "Black",    rgb: [30, 28, 30] },
  { id: "darkbrown",zh: "深棕",   en: "Espresso", rgb: [64, 44, 34] },
  { id: "chestnut", zh: "栗色",   en: "Chestnut", rgb: [110, 68, 44] },
  { id: "caramel",  zh: "焦糖棕", en: "Caramel",  rgb: [152, 102, 62] },
  { id: "blonde",   zh: "蜂蜜金", en: "Blonde",   rgb: [198, 162, 104] },
  { id: "auburn",   zh: "酒红",   en: "Auburn",   rgb: [122, 46, 46] },
  { id: "silver",   zh: "银灰",   en: "Silver",   rgb: [172, 174, 180] }
];
