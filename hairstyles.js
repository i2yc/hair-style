// Hairstyle list for the generative version. Each style maps to a prompt on the backend.
// Thumbnails are the existing style previews, used only as picker icons.
window.HAIRSTYLES = [
  { id: "original", cat: "all", zh: "保持原样", en: "Original", isOriginal: true },
  { id: "bob", cat: "women", zh: "齐耳波波头", en: "Classic Bob", thumb: "assets/thumbs/bob.png?v=4",
    prompt: "a classic chin-length bob haircut, straight and smooth, ending at the jawline" },
  { id: "long-straight", cat: "women", zh: "飘逸长直发", en: "Long Straight", thumb: "assets/thumbs/long-straight.png?v=4",
    prompt: "long straight hair falling past the shoulders, sleek and smooth" },
  { id: "wavy", cat: "women", zh: "浪漫大波浪", en: "Soft Waves", thumb: "assets/thumbs/wavy.png?v=4",
    prompt: "long soft wavy hair with loose romantic waves past the shoulders" },
  { id: "bangs", cat: "women", zh: "空气刘海", en: "Airy Bangs", thumb: "assets/thumbs/bangs.png?v=4", hasBangs: true,
    prompt: "shoulder-length hair with soft airy see-through bangs across the forehead" },
  { id: "curly", cat: "women", zh: "复古自然卷", en: "Natural Curls", thumb: "assets/thumbs/curly.png?v=4",
    prompt: "shoulder-length natural curly hair with defined bouncy curls" },
  { id: "side-part", cat: "men", zh: "经典偏分", en: "Classic Side-Part", thumb: "assets/thumbs/side-part.png?v=4",
    prompt: "a classic men's side-part haircut, short on the sides, neatly combed to one side" },
  { id: "short-crop", cat: "men", zh: "清爽短碎发", en: "Short Crop", thumb: "assets/thumbs/short-crop.png?v=4",
    prompt: "a short textured crop haircut, short on the sides and slightly longer on top" }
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
