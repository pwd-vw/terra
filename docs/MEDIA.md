# TERRA Media Pipeline — Cloudflare R2

Bucket: **terra-media** (APAC region)  
Public URL: `https://media.bs4u-tech.com/{track}/{slug}/filename.webp`

---

## Path Structure

```
terra-media/
  rust/
    ep01-setup/          ← /blog/rust/ep01-setup
    ep02-dht11/
    ep03-wifi/
    ep04-http-server/
  rpi/
    ep01-.../
  log/
    cloudflare-workers-vue3-iot-dashboard/
    ...
```

Rule: `{track}/{episode-slug}/` ต้องตรงกับ URL ของ blog post ที่ใช้ภาพนั้น

---

## Workflow

```
ถ่ายภาพ → Google Drive (archive/RAW)
              ↓ คัดเลือก
         resize + WebP 80%
              ↓
      upload → terra-media R2
              ↓
  อ้างอิงใน posts.ts content
  https://media.bs4u-tech.com/...
```

---

## Upload Script

```bash
./docs/upload-media.sh <track> <slug> <image-file> [output-name]
```

**ตัวอย่าง:**

```bash
# ภาพ wiring diagram ของ EP01
./docs/upload-media.sh rust ep01-setup ~/Desktop/esp32-wiring.jpg wiring

# ภาพ serial monitor output ของ EP02
./docs/upload-media.sh rust ep02-dht11 ~/Desktop/serial-output.png serial-output

# ภาพ farm zone ของ log post
./docs/upload-media.sh log cloudflare-workers-vue3-iot-dashboard ~/Desktop/deploy.png deploy-screenshot
```

**ผลลัพธ์:** `https://media.bs4u-tech.com/rust/ep01-setup/wiring.webp`

Script ใช้ (ลำดับความสำคัญ):
1. `cwebp` → `brew install webp` (ดีที่สุด quality control)
2. `ffmpeg` → `brew install ffmpeg` (รองรับหลาย format)
3. `sips` → built-in macOS (fallback ไม่มี quality flag)

---

## อ้างอิงภาพในบทความ

ใน `posts.ts` ใช้ Markdown image syntax ใน `content` field:

```markdown
![ESP32-S3 wiring diagram](https://media.bs4u-tech.com/rust/ep01-setup/wiring.webp)
```

**หมายเหตุ:** ต้องเพิ่ม Markdown image renderer ใน `PostView.vue` → `renderMarkdown()`:

```typescript
// เพิ่มใน renderMarkdown() หลัง heading rules:
.replace(/!\[([^\]]*)\]\(([^)]+)\)/g,
  '<img src="$2" alt="$1" class="post-img" loading="lazy" />')
```

---

## ตั้ง Custom Domain (ทำครั้งเดียว — ต้องทำใน Cloudflare Dashboard)

1. ไปที่ Cloudflare Dashboard → R2 → bucket **terra-media**
2. Settings → Custom Domains → Add Domain
3. ใส่ `media.bs4u-tech.com`
4. Cloudflare จะสร้าง DNS CNAME ให้อัตโนมัติ (domain ต้องอยู่ใน Cloudflare)

ก่อนตั้ง custom domain ใช้ URL ชั่วคราวได้ผ่าน `wrangler r2 bucket dev-url`:

```bash
npx wrangler r2 bucket dev-url terra-media --enable
```

---

## เพิ่ม Binding ใน Worker (ถ้าต้องการให้ Worker อ่าน R2 โดยตรง)

ใน `wrangler.jsonc` เพิ่ม:

```json
"r2_buckets": [
  { "bucket_name": "terra-media", "binding": "MEDIA" }
]
```

ตอนนี้ยังไม่จำเป็น — ภาพเสิร์ฟผ่าน custom domain โดยตรง ไม่ผ่าน Worker
