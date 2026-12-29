# AI 换发型 · AI Hairstyle Try-On

Mobile-first bilingual (Simplified Chinese / English) web app for trying AI-generated hairstyles while preserving the person's facial features and face shape.

Live URL: https://i2yc.github.io/hair-style/

## Hairstyles (7 Styles + Original)
- **Women's / Longer**: Classic Bob (齐耳波波头), Long Straight (飘逸长直发), Soft Waves (浪漫大波浪), Airy Bangs (空气刘海), Natural Curls (复古自然卷)
- **Men's / Short**: Classic Side-Part (经典偏分), Short Crop (清爽短碎发)

## How It Works
- The photo is sent to a Cloudflare Worker, which calls Cloudflare Workers AI FLUX.2 [klein] 4B. The app does not store photos. Cloudflare lists this model as zero data retention.
- The browser uses MediaPipe Face Landmarker and Selfie Multiclass segmentation to put the original face back onto the generated image.
- Only https://i2yc.github.io may call the Worker from the browser. Usage is capped per visitor and per day so the free daily Workers AI allowance is not exceeded.

© 2026 Judy Builds Apps
