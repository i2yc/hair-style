# AI 换发型 · AI Hairstyle Try-On

Mobile-first bilingual (Simplified Chinese / English) web app for trying on different hairstyles locally in the browser while preserving the person's exact facial features and face shape.

Live URL: https://i2yc.github.io/hair-style/

## Hairstyles (7 Styles + Original)
- **Women's / Longer**: Classic Bob (齐耳波波头), Long Straight (飘逸长直发), Soft Waves (浪漫大波浪), Airy Bangs (空气刘海), Natural Curls (复古自然卷)
- **Men's / Short**: Classic Side-Part (经典偏分), Short Crop (清爽短碎发)

## How It Works (100% Local, Private)
- **Face Landmarks**: MediaPipe Face Landmarker (`face_landmarker.task`, ~3.6 MB, Apache-2.0) detects 478 facial landmarks to align hairstyles to skull center, head width, height, and roll angle, while keeping eyes, eyebrows, nose, mouth, cheeks, and jawline as untouched original pixels.
- **Hair & Face Segmentation**: MediaPipe Selfie Multiclass 256×256 (`selfie_multiclass_256x256.tflite`, ~15.6 MB, Apache-2.0) locates original hair and face skin to sample natural hair color and build accurate removal masks.
- **Neural Inpainting**: MI-GAN (`migan_pipeline_v2.onnx`, ~26.7 MB, MIT License) via `onnxruntime-web` (single-threaded WASM for iPhone Safari compatibility) fills erased original-hair regions with plausible background/skin texture, backed by a class-aware pull-push color consistency guard and fallback.

© 2026 Judy Builds Apps
