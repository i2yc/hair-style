# AI 换发型 · AI Hairstyle Try-On

Mobile-first bilingual (Simplified Chinese / English) web app for trying on different hairstyles locally in the browser while preserving the person's exact facial features and face shape.

Live URL: https://i2yc.github.io/hair-style/

## How It Works (100% Local, Private)
- **Face Landmarks**: MediaPipe Face Landmarker (`face_landmarker.task`, ~3.6 MB, Apache-2.0) detects 478 facial landmarks to align hairstyles to head width, height, and roll angle, and builds a protected face mask so eyes, eyebrows, nose, mouth, cheeks, and jawline remain original pixels.
- **Hair Segmentation**: MediaPipe Selfie Multiclass 256×256 (`selfie_multiclass_256x256.tflite`, ~15.6 MB, Apache-2.0) segments the original hair to sample the user's natural hair color and remove leftover original hair via multi-scale pull-push inpainting.
- **Hairstyle Assets**: 8 custom photorealistic RGBA hairstyle assets (Classic Bob, Long Straight, Soft Waves, Airy Bangs, High Ponytail, Natural Curls, Short Crop, Buzz Cut) with luminance-preserving recoloring.

© 2026 Judy Builds Apps
