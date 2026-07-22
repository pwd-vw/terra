export interface Product {
  name: string
  url: string
}

export interface Post {
  slug: string
  track?: 'kit' | 'model' | 'field'
  title: string
  titleTh: string
  date: string
  phase: string
  sprint: string
  difficulty: 1 | 2 | 3 | 4
  tags: string[]
  excerpt: string
  coverImage?: string
  seoTitle?: string
  seoDescription?: string
  products: Product[]
  content: string
}

export const posts: Post[] = [
  {
    slug: 'cloudflare-workers-vue3-iot-dashboard',
    title: 'Setting Up Cloudflare Workers + Vue 3 for an IoT Dashboard',
    titleTh: 'ตั้งค่า Cloudflare Workers + Vue 3 สำหรับ IoT Dashboard',
    date: '2026-04-21',
    phase: 'Phase 0',
    sprint: 'P0',
    difficulty: 2,
    tags: ['Cloudflare', 'Vue 3', 'Vite', 'TypeScript', 'IoT'],
    excerpt:
      'วิธี scaffold โปรเจกต์ Cloudflare Workers + Vue 3 + Vite ด้วย @cloudflare/vite-plugin เพื่อสร้าง IoT dashboard ที่ deploy บน Edge network',
    products: [
      { name: 'Cloudflare Workers', url: 'https://pwdvisionworks.com/shop/' },
    ],
    content: `## บทนำ

TERRA เริ่มต้นจาก Phase 0 — ก่อนที่จะมี ESP32 หรือ sensor ตัวแรก เราต้องการ project infrastructure ที่พร้อมรองรับการ build อย่างเป็นระบบ
และเราต้องการจัดทำบันทึกการเรียนรู้ทั้งหมดในรูปแบบของ blog post ที่ละเอียดและเข้าใจง่ายสำหรับผู้ที่สนใจทำ IoT ด้วยอุปกรณ์ราคาประหยัดและเทคโนโลยีที่เข้าถึงได้ง่าย
เข้ามาร่วมเดินทางไปด้วยกันกับเรา และร่วมลุ้นกันว่าโปรเจกต์นี้จะพัฒนาไปในทิศทางไหนบ้าง!

ในบทความแรกนี้เราจะพูดถึงการตั้งค่า Cloudflare Workers ร่วมกับ Vue 3 และ Vite เพื่อสร้าง IoT dashboard ที่สามารถ deploy ได้อย่างรวดเร็วและมีประสิทธิภาพบน Edge network ของ Cloudflare

## Tech Stack ที่เราเลือกใช้ในโปรเจกต์นี้ประกอบด้วย:
- **Cloudflare Workers** เป็น backend API
- **Vue 3 + Vite** เป็น frontend SPA
- **@cloudflare/vite-plugin** เชื่อมทั้งสองเข้าด้วยกัน
- Deploy ผ่าน \`wrangler deploy\`

## Why Cloudflare Workers?

เราต้องการสร้าง IoT dashboard ที่ต้องรับข้อมูล sensor data จาก RPi5 และส่งคำสั่ง command กลับเพื่อควบคุมการทำงานของอุปกรณ์ต่างๆ เช่น ปั๊มน้ำและวาล์ว เป็นต้น
เราประเมินตัวเลือกต่างๆ แล้วพบว่า Cloudflare Workers เหมาะสมที่สุดสำหรับ use case นี้ ทั้งในแง่ของ latency, scalability, และ cost ที่เราสามารถเริ่มต้นได้ฟรีในระดับที่เพียงพอสำหรับโปรเจกต์นี้:
| Feature | Workers | Traditional Server |
|---------|---------|-------------------|
| Latency | Edge (< 50ms global) | Single region |
| Cost | Free up to 100K req/day | Fixed monthly |
| Scale | Auto | Manual |
| D1 Database | Built-in SQLite | External |

เพื่อน ๆ คิดว่า Cloudflare Workers เป็นตัวเลือกที่ดีสำหรับโปรเจกต์นี้ไหม? หรือมีทางเลือกอื่นที่น่าสนใจ? มาแลกเปลี่ยนความคิดเห็นกันได้ที่ facebook.com/pwdvisionworks ได้เลยครับผม!

## Project Structure

\`\`\`
terra/
├── wrangler.jsonc        # CF Workers config
├── vite.config.ts        # Vite + cloudflare() plugin
├── src/
│   ├── index.ts          # Worker entry — API routes
│   └── vue/
│       ├── main.ts       # Vue app entry
│       ├── App.vue       # Router root
│       ├── router/       # Vue Router
│       └── views/        # Page components
\`\`\`

## Key Configuration

\`\`\`jsonc
// wrangler.jsonc
{
  "name": "terra",
  "main": "src/index.ts",
  "assets": {
    "html_handling": "single-page-application",
    "binding": "ASSETS"
  }
}
\`\`\`

\`\`\`ts
// src/index.ts — Worker
interface Env { ASSETS: Fetcher }

export default {
  async fetch(request, env) {
    const url = new URL(request.url)
    if (url.pathname.startsWith('/api/')) {
      return handleAPI(request, url)
    }
    return env.ASSETS.fetch(request)
  }
} satisfies ExportedHandler<Env>
\`\`\`

## Deploy

\`\`\`bash
npm run build    # vite build
wrangler deploy  # push to Cloudflare
\`\`\`

ดู source code ทั้งหมดได้ที่ GitHub (เร็วๆ นี้)`,
  },

  {
    slug: 'esp32-capacitive-soil-moisture-sensor',
    title: 'ESP32 Capacitive Soil Moisture Sensor — ทดสอบ NODE-S',
    titleTh: 'ทดสอบเซ็นเซอร์วัดความชื้นดิน Capacitive ด้วย ESP32',
    date: '2026-04-20',
    phase: 'Phase 1',
    sprint: 'S2 (Plan)',
    difficulty: 2,
    tags: ['ESP32', 'Soil Sensor', 'MQTT', 'Arduino', 'IoT Hardware'],
    excerpt:
      'เปรียบเทียบ resistive vs capacitive soil sensor, calibrate ค่า ADC → %, และ publish ผ่าน MQTT ทุก 5 นาทีพร้อม deep sleep',
    products: [
      { name: 'ESP32-S3 Development Board', url: 'https://pwdvisionworks.com/shop/esp32-s3-devboard' },
      { name: 'Capacitive Soil Moisture Sensor v1.2', url: 'https://pwdvisionworks.com/shop/capacitive-soil-sensor' },
      { name: 'DS18B20 Soil Temperature Probe', url: 'https://pwdvisionworks.com/shop/ds18b20-probe' },
      { name: 'Solar Panel 5V 1W + TP4056 Module', url: 'https://pwdvisionworks.com/shop/solar-charging-kit' },
    ],
    content: `## ทำไมถึงเลือก Capacitive แทน Resistive?
ทำไมต้อง Capacitive? (บทเรียนจากความผิดพลาด)
ในการเลือกเซนเซอร์วัดความชื้นดิน พี่อยากให้เราลองเปรียบเทียบระหว่างสองแบบนี้ครับ:
Resistive sensor (2 probe โลหะ) คือ sensor ถูกที่สุด แต่มีปัญหา:
- **Corrosion** — probe สึกกร่อนภายใน 2-4 สัปดาห์ในดินชื้น
- **Electrolysis** — กระแสไฟฟ้าทำให้ดินเป็นพิษ
- **Inaccurate** — ค่าเปลี่ยนตาม salinity ของดิน

**Capacitive sensor** แก้ปัญหาทั้งหมด — วัดค่า dielectric constant ของดิน ไม่มี exposed metal contact

Resistive Sensor: เปรียบเสมือนการเอา "เหล็กเปลือย" ไปปักดิน ความชื้นจะทำหน้าที่นำไฟฟ้า แต่มันมีศัตรูตัวฉกาจคือ Corrosion (การกัดกร่อน) เหมือนเราเอาตะปูไปแช่น้ำครับ ไม่เกินเดือนหนึ่ง ขาเซนเซอร์จะผุจนค่าเพี้ยน แถมยังปล่อยสารตะกั่วหรือโลหะหนักลงไปในดินด้วย (Electrolysis)

Capacitive Sensor: เปรียบเสมือนเรา "สวมชุดกันฝน" ให้เซนเซอร์ ตัววงจรไฟฟ้าจะถูกเคลือบหรือซ่อนอยู่ใต้ชั้นฉนวน มันจะวัดค่าความจุไฟฟ้า (Dielectric Constant) โดยที่ตัวโลหะไม่สัมผัสกับดินโดยตรง

Logic Reasoning: ในโปรเจกต์ Terra เราต้องการความยั่งยืน (Sustainability) ดังนั้นการเลือกใช้ Capacitive Sensor จึงเป็นคำตอบที่ดีกว่ามาก เพราะมันไม่สึกกร่อน และให้ค่าที่เสถียรในระยะยาวครับ

## Wiring — NODE-S
การต่อวงจร NODE-S (Wiring)
การต่อใช้งานกับ ESP32-S3 นั้นเรียบง่ายแต่ต้องระวังเรื่อง Pin ที่เลือกใช้ครับ เราเลือก GPIO36 เพราะเป็นขา ADC ที่มีความละเอียดสูง เหมาะกับการวัดแรงดันไฟฟ้าที่เปลี่ยนไปตามความชื้น
\`\`\`
ESP32-S3 (สมองหลัก)      Capacitive Sensor (สัมผัสความชื้น)
3.3V    ───→   VCC  (ไฟเลี้ยง)
GND     ───→   GND  (กราวด์)
GPIO36  ←───   AOUT (Analog)

ESP32-S3       DS18B20  (วัดอุณหภูมิ)
3.3V    ───→   VCC
GND     ───→   GND
GPIO4   ←───   DATA (+ 4.7kΩ pullup ดึงไฟขึ้น to 3.3V)
\`\`\`

## Calibration
Calibration: สอนให้บอร์ดรู้จัก "ดิน" ของเรา
เซนเซอร์แต่ละตัวจากโรงงานมักให้ค่าไม่เท่ากันครับ พี่แนะนำว่าก่อนเอาไปปักจริง เราต้องทำ 2-point calibration ก่อน เหมือนการตั้งค่า 0 (แห้งสนิท) และ 100 (เปียกโชก) เพื่อให้ข้อมูลที่ส่งเข้าระบบ Terra Analytics ของเราแม่นยำที่สุด
ADC ค่า raw → moisture % ต้องทำ 2-point calibration:

\`\`\`cpp
// Measure these values for YOUR sensor + soil type
// ทดลองหาค่า ADC จากเครื่องจริงของคุณเอง
const int DRY_VALUE  = 3200;  // ค่าตอนวางไว้ในอากาศแห้ง (0%)
const int WET_VALUE  = 1400;  // ค่าตอนจุ่มในน้ำหรือดินที่แฉะมาก (100%)

// ใช้ฟังก์ชัน map เพื่อแปลงค่าเลขหลักพัน ให้กลายเป็นเปอร์เซ็นต์ที่อ่านง่าย
int moisture_pct = map(adc_raw, DRY_VALUE, WET_VALUE, 0, 100);

// ป้องกันกรณีค่าหลุดช่วง (เช่น แห้งกว่าแห้งสนิท)
moisture_pct = constrain(moisture_pct, 0, 100);
\`\`\`

## MQTT Publish Schema
MQTT Schema: ภาษาที่คุยกับระบบ Cloud
เพื่อให้ข้อมูลจาก NODE-S สามารถนำไปทำ Graph หรือคำนวณใน Node-RED ต่อได้ เราต้องจัดโครงสร้างข้อมูลให้เป็นระเบียบในรูปแบบ JSON ครับ
\`\`\`json
// Topic: farm/soil/node_s_01/data
{
  "moisture_pct": 67.3, // ความชื้นในดิน (%)
  "temp_c": 28.5, // อุณหภูมิดิน (°C)
  "ec_us": 0, // Electrical conductivity (µS/cm)
  "node_id": "NODE-S-01", // รหัสระบุตัวตนของบอร์ด
  "battery_v": 3.9        // แรงดันแบตเตอรี่ (ไว้เช็คว่าใกล้หมดหรือยัง)
  "timestamp": "2026-04-25T08:00:00Z"
}
\`\`\`

## Deep Sleep — ประหยัด Battery
Deep Sleep: เคล็ดลับการอยู่รอดเป็นเดือน
ถ้าระบบของเราทำงานตลอดเวลา แบตเตอรี่จะหมดภายในไม่กี่วันครับ เทคนิคของพวกเราคือการใช้ "Deep Sleep" เปรียบเสมือนให้ ESP32 "หลับลึก" เกือบตลอดเวลา แล้วตั้งนาฬิกาปลุกให้ตื่นขึ้นมาทำงานแค่ 2 วินาที (อ่านค่า -> ส่ง Wi-Fi -> นอนต่อ)
\`\`\`cpp
void loop() {
  readSensors();     // ตื่นมาอ่านค่า
  publishMQTT();     // รายงานตัวผ่าน Wi-Fi
  
  // สั่งให้นอนหลับเป็นเวลา 5 นาที (หน่วยเป็น Microseconds)
  esp_sleep_enable_timer_wakeup(5 * 60 * 1000000ULL); 
  
  Serial.println("Going to sleep...");
  esp_deep_sleep_start();
}
\`\`\`
ผลลัพธ์ที่ได้: จากปกติที่บอร์ดกินไฟ 180mA (ตอนส่ง Wi-Fi) จะลดเหลือเพียง < 10µA ตอนนอน ซึ่งน้อยกว่ากระแสไฟที่ถ่านคายประจุเองเสียอีก! ทำให้เราสามารถใช้โซลาร์เซลล์เล็ก ๆ เลี้ยงระบบได้ยาวนานครับ
Current draw: **180mA** awake → **< 10µA** deep sleep

ดู source code ทั้งหมดที่ GitHub (Sprint S2)
ในการทดลอง Sprint S2 นี้ เราได้วางรากฐานสำคัญของระบบเก็บข้อมูลดินแล้วครับ หากใครที่กำลังมองหาอุปกรณ์สำหรับประกอบ NODE-S สามารถเลือกดูชิ้นส่วนที่ทีมเราใช้งานจริงได้ที่ลิงก์ด้านล่างนี้เลย

ESP32-S3 Development Board: [ดูรายละเอียดสินค้า](https://pwdvisionworks.com/shop/esp32-s3-development-board)

Capacitive Soil Moisture Sensor v1.2: [ดูรายละเอียดสินค้า](https://pwdvisionworks.com/shop/capacitive-soil-moisture-sensor-v1-2)

Solar Charging Kit สำหรับ IoT: [ดูรายละเอียดสินค้า](https://pwdvisionworks.com/shop/solar-charging-kit-for-iot)

มาร่วมสร้างระบบวิจัยสภาพแวดล้อมที่แข็งแกร่งไปด้วยกันกับ Terra Project @ pwdvisionworks.com นะครับ! ใครมีคำถามหรือติดปัญหาตอน Calibrate พิมพ์ถามในกลุ่มโปรเจกต์ได้เลย!`,
  },

  {
    slug: 'raspberry-pi-mosquitto-mqtt-docker',
    title: 'Raspberry Pi 5 + Mosquitto MQTT Broker in Docker',
    titleTh: 'ติดตั้ง Mosquitto MQTT Broker บน Raspberry Pi 5 ด้วย Docker',
    date: '2026-04-21',
    phase: 'Phase 1',
    sprint: 'S1 (Plan)',
    difficulty: 2,
    tags: ['Raspberry Pi', 'MQTT', 'Docker', 'Mosquitto', 'Network'],
    excerpt:
      'Setup RPi5 เป็น IoT hub — Docker Compose ที่รัน Mosquitto + TimescaleDB + Node-RED พร้อม TLS และ authentication',
    products: [
      { name: 'Raspberry Pi 5 (8GB)', url: 'https://pwdvisionworks.com/shop/raspberry-pi-5-8gb' },
      { name: 'Samsung 860 EVO 500GB SSD', url: 'https://pwdvisionworks.com/shop/ssd-500gb' },
      { name: 'UPS HAT for RPi (18650 battery)', url: 'https://pwdvisionworks.com/shop/rpi-ups-hat' },
      { name: 'Waterproof Junction Box IP66', url: 'https://pwdvisionworks.com/shop/ip66-box' },
    ],
    content: `## Architecture Overview

## 🛠️ จากบอร์ดเล็กสู่หัวใจของระบบ: สถาปัตยกรรม Edge Hub

ในการทำฟาร์มอัจฉริยะหรือระบบ IoT ขนาดใหญ่ เราไม่สามารถพึ่งพา Cloud ได้ 100% เพราะหากอินเทอร์เน็ตตัด การควบคุมปั๊มน้ำหรือเซนเซอร์จะหยุดชะงักทันที นั่นคือเหตุผลที่เราเลือกใช้ **Raspberry Pi 5** มาทำหน้าที่เป็น **"Edge Hub"** หรือสมองส่วนหน้าที่คอยจัดการทุกอย่างภายในพื้นที่



ลองจินตนาการถึงการจราจรของข้อมูลครับ:
- **ESP32 Nodes:** คือพนักงานภาคสนามที่ส่งข้อมูลผ่าน WiFi
- **Mosquitto (MQTT):** คือบุรุษไปรษณีย์ที่คอยรับ-ส่งข้อความ
- **Node-RED:** คือผู้จัดการที่คอยตัดสินใจ (ถ้าดินแห้ง ให้สั่งเปิดปั๊ม)
- **TimescaleDB:** คือสมุดจดบันทึกสถิติที่มีประสิทธิภาพสูง
- **Cloudflared:** คืออุโมงค์ลับที่ช่วยให้เราแอบดูระบบจากนอกบ้านได้ปลอดภัยโดยไม่ต้อง Forward Port

\`\`\`
                    ┌─ Mosquitto (Broker กลาง)
ESP32 nodes ──WiFi──┤  RPi5 Docker Container
                    ├─ Node-RED (Logic & Dashboard)
                    ├─ TimescaleDB (ฐานข้อมูล Time-series)
                    └─ cloudflared (Tunnel สำหรับ Remote Access)
\`\`\`

## Docker Compose
🐳 จัดระเบียบระบบด้วย Docker Compose
ทำไมต้อง Docker? เพราะในอดีตการลง Database คู่กับ MQTT บน OS โดยตรงมักเจอปัญหา Library ตีกันครับ การใช้ Docker ทำให้เรา "ยกไปทั้งกล่อง" จะย้ายบอร์ดหรือ Backup ก็ทำได้ง่ายเพียงคำสั่งเดียว
\`\`\`yaml
version: '3.8'
services:
  # บุรุษไปรษณีย์ของเรา
  mosquitto:
    image: eclipse-mosquitto:2
    ports: ["1883:1883", "8883:8883"]
    volumes:
      - ./mosquitto/config:/mosquitto/config
      - ./mosquitto/data:/mosquitto/data

  # คลังข้อมูลที่ออกแบบมาเพื่อเก็บข้อมูลเซนเซอร์โดยเฉพาะ (Time-series)
  timescaledb:
    image: timescale/timescaledb:latest-pg15
    environment:
      POSTGRES_PASSWORD: \${DB_PASSWORD}
    volumes:
      - /opt/terra/db:/var/lib/postgresql/data

  # สมองกลที่เชื่อมต่อทุกบริการเข้าด้วยกัน
  nodered:
    image: nodered/node-red:3
    ports: ["1880:1880"]
    depends_on: [mosquitto, timescaledb] # ต้องรอให้ DB และ Broker พร้อมก่อนถึงจะทำงาน
\`\`\`

## Mosquitto Config + Authentication
🔒 ความปลอดภัยคือหัวใจ: Mosquitto & ACL
เราคงไม่อยากให้เพื่อนบ้านแอบส่งคำสั่งมาปิดน้ำในฟาร์มเราได้ ดังนั้นเราจึงต้องทำ "บัตรผ่านประตู" (Authentication) และ "สิทธิ์การเข้าถึง" (ACL)

ในไฟล์คอนฟิก เราจะปิดโหมด anonymous และใช้พอร์ต 8883 สำหรับการส่งข้อมูลที่เข้ารหัส (TLS) เพื่อป้องกันการดักฟังข้อมูลกลางอากาศ
\`\`\`conf
# /mosquitto/config/mosquitto.conf
listener 1883
allow_anonymous false
password_file /mosquitto/config/passwd
acl_file /mosquitto/config/acl

# เสริมเกราะป้องกันด้วย TLS
listener 8883
cafile /mosquitto/certs/ca.crt
certfile /mosquitto/certs/server.crt
keyfile /mosquitto/certs/server.key
\`\`\`

## ACL Rules
การจำกัดสิทธิ์ (ACL Rules)
เรากำหนดให้ ESP32 ส่งข้อมูล (Write) ได้เฉพาะใน Topic ที่เกี่ยวข้องกับเซนเซอร์ และอ่าน (Read) ได้เฉพาะคำสั่งเปิด-ปิดวาล์วเท่านั้น เป็นการป้องกันหากมีโหนดใดโหนดหนึ่งถูกเจาะ ระบบส่วนที่เหลือจะยังปลอดภัย
\`\`\`
# Only ESP32 nodes can publish sensor data
user esp32_nodes
topic write farm/soil/#
topic write farm/weather/#
topic write farm/+/heartbeat
topic read  farm/pump/main/cmd
topic read  farm/valve/+/cmd
\`\`\`

## Static IP Setup
📌 บ้านเลขที่คงที่ด้วย Static IP
เพื่อให้ทุกอุปกรณ์ในวงแลนรู้จักทางมาหา Hub ได้อย่างแม่นยำ เราต้องล็อค "บ้านเลขที่" (IP Address) ให้กับ Raspberry Pi ครับ ไม่เช่นนั้นหาก Router รีบูตแล้ว IP เปลี่ยน ทุกโหนดจะหา Server ไม่เจอทันที
\`\`\`bash
# /etc/dhcpcd.conf
interface eth0
static ip_address=192.168.10.10/24
static routers=192.168.10.1
static domain_name_servers=1.1.1.1
\`\`\`

นี่เป็นเพียงจุดเริ่มต้นของการสร้าง IoT Hub ที่แข็งแกร่งครับ หากใครต้องการดูขั้นตอนการติดตั้งแบบละเอียดทุกขั้นตอน รวมถึงการทดสอบระบบสำรองไฟ (UPS Failover) เมื่อไฟดับ สามารถตามไปอ่านต่อได้ที่ Sprint S1 สำหรับ full setup guide มาเรียนรู้และสร้างไปพร้อมกันครับ!`,
  },

  {
    slug: 'node-red-irrigation-automation',
    title: 'Node-RED Automation Flow สำหรับระบบรดน้ำอัจฉริยะ',
    titleTh: 'สร้าง Node-RED Flow ควบคุมการรดน้ำอัตโนมัติตาม Soil Moisture',
    date: '2026-05-15',
    phase: 'Phase 1',
    sprint: 'S4',
    difficulty: 3,
    tags: ['Node-RED', 'Automation', 'MQTT', 'IoT', 'Irrigation'],
    excerpt:
      'ออกแบบ Node-RED flows สำหรับ threshold-based irrigation: รับ soil moisture → ตัดสินใจ → สั่ง pump/valve — พร้อม safety timeout และ rain skip logic',
    products: [
      { name: 'Solenoid Valve 1/2" 12V DC', url: 'https://pwdvisionworks.com/shop/solenoid-valve-12v' },
      { name: 'SSR Relay 40A (Solid State)', url: 'https://pwdvisionworks.com/shop/ssr-relay-40a' },
      { name: 'Hall Effect Flow Sensor YF-S201', url: 'https://pwdvisionworks.com/shop/flow-sensor-yf-s201' },
      { name: '4-Channel Relay Module 5V', url: 'https://pwdvisionworks.com/shop/relay-module-4ch' },
    ],
    content: `## Flow Architecture
🧠 หัวใจของระบบ: การออกแบบ Flow Architecture
หาก Raspberry Pi คือร่างกาย Node-RED ก็คือ "ระบบประสาทส่วนกลาง" ครับ หน้าที่ของมันไม่ใช่แค่รับคำสั่ง แต่คือการตัดสินใจว่า "เมื่อไหร่ควรทำ และเมื่อไหร่ควรหยุด" ในบทเรียนนี้เราจะเจาะลึก Flow F03 — Threshold Irrigation ซึ่งเปรียบเสมือนปฏิกิริยารีเฟล็กซ์ของระบบ เมื่อดินส่งสัญญาณว่า "หิว" (ความชื้นต่ำ) ระบบจะสั่งงานทันที
ระบบมี 8 flows หลัก แต่ใน Tutorial นี้จะเน้น **Flow F03 — Threshold Irrigation**:

\`\`\`

[MQTT In: รับค่าความชื้นจากเซนเซอร์]
           ↓
[Function: validate + check threshold]
[Decision: ดินแห้งจริงไหม? เพิ่งรดไปหรือเปล่า?]
           ↓ moisture < 60% (ถ้าความชื้น < 60% และพ้นระยะพัก)
[Function: build pump command]
[Action: สร้างชุดคำสั่งเปิดวาล์วและปั๊ม]
           ↓
[MQTT Out: farm/pump/main/cmd]
           ↓
[MQTT Out: ส่งคำสั่งไปที่ Hardware ตามโซนต่างๆ]
           ↓ (เมื่อทำงานครบเวลา)
[Function: stop command]
[Stop: ส่งคำสั่งปิดเพื่อประหยัดน้ำและถนอมปั๊ม]
\`\`\`

## Decision Logic
Decision Logic: ทำไมต้องมีระยะพัก (Cooldown)?
ในการทดลองจริง เราพบปัญหาว่าถ้าเราสั่งรดน้ำทันทีที่ความชื้นต่ำกว่าเกณฑ์ พอน้ำเริ่มซึมลงดิน เซนเซอร์อาจจะยังไม่ทันปรับค่า ทำให้ระบบสั่งรดซ้ำๆ จนน้ำนอง (Oscillation)

เราจึงต้องใส่ "Cooldown" หรือระยะพักเหนื่อยให้ระบบ เหมือนคนเราที่กินน้ำเสร็จแล้วต้องรอให้หายกระหายก่อน ไม่ใช่เทน้ำใส่ปากตลอดเวลาครับ
\`\`\`javascript
// Function node: ตรวจสอบความเหมาะสมก่อนรดน้ำ
const data = msg.payload;
const THRESHOLD_LOW = 60;   // % — start irrigation — จุดที่ดินเริ่มหิวตัวสั่น
const COOLDOWN_MIN  = 30;   // ระยะพักเหนื่อย 30 นาที ป้องกันการรดซ้ำซ้อน prevent re-trigger

// Check cooldown ดึงเวลาที่รดน้ำครั้งล่าสุดออกมาดู
const lastTrigger = flow.get('lastTrigger_' + data.node_id) || 0;
const minutesSince = (Date.now() - lastTrigger) / 60000;

if (data.moisture_pct < THRESHOLD_LOW && minutesSince > COOLDOWN_MIN) {
    // บันทึกเวลาที่รดครั้งนี้ลงในหน่วยความจำ
    flow.set('lastTrigger_' + data.node_id, Date.now());
    
    msg.payload = {
        action: "on",
        duration_min: 20, // กำหนดเลยว่าจะรดกี่นาที
        source: "soil_threshold"
    };
    return msg;
}
return null; // ถ้ายังไม่เข้าเงื่อนไข ก็ไม่ต้องส่งคำสั่งไปไหนต่อ
\`\`\`

## Safety: Pump Timeout
Safety First: ระบบ Pump Timeout (Guardrail)
นักทดลองมือโปรต้องเผื่อกรณี "ระบบค้าง" หรือ "เน็ตหลุด" ครับ ลองจินตนาการว่าถ้า Node-RED ส่งคำสั่ง "เปิด" แล้วดันมีปัญหาทำให้ส่งคำสั่ง "ปิด" ไม่ได้... น้ำท่วมฟาร์มและปั๊มไหม้แน่นอน!

เราจึงสร้าง Guardrail G1.1 หรือ "ระบบตัดไฟอัตโนมัติ" ไว้ในระดับ Software ถ้าปั๊มรดน้ำนานเกินไป Watchdog จะเห่าและสั่งปิดทันที
GUARDRAIL G1.1 — ปั๊มต้องหยุดเองเสมอ:

\`\`\`javascript
// Every pump ON command MUST have duration_min ทุกคำสั่งเปิดปั๊ม "ต้อง" มีเวลาสิ้นสุดเสมอ
// ใช้ Watchdog timer เป็นแผนสำรอง (Safety Backup):
const watchdog = setTimeout(() => {
    node.send({ payload: { action: "off", source: "watchdog_timeout" }});
    node.warn("Watchdog triggered: ปั๊มทำงานนานเกินไป สั่งปิดเพื่อความปลอดภัย!");
}, maxRuntime * 60 * 1000);

context.set('watchdog', watchdog);
\`\`\`

## Rain Skip Logic
Rain Skip Logic: ทำงานอย่างฉลาด (Smart Savings)
ทำไมต้องรดน้ำให้เปลืองไฟ ในเมื่อฟ้ากำลังจะฝนตก? เราดึงข้อมูลจาก Weather API มาใช้ใน Flow F02 เพื่อตรวจสอบปริมาณฝนสะสมในช่วง 2 ชั่วโมงที่ผ่านมา ถ้าฝนตกหนักพอ ระบบจะสั่ง "ยกเลิก" การรดน้ำรอบนั้นทันที
\`\`\`javascript
// Flow F02: check before any scheduled irrigation
const rainMm = global.get('weather.rain_mm_2hr') || 0;
const RAIN_SKIP_MM = 5; // ถ้าฝนตกเกิน 5mm ถือว่าอิ่มแล้ว

if (rainMm > RAIN_SKIP_MM) {
    // Cancel irrigation + notify ยกเลิกการรดน้ำ และแจ้งเตือนเข้าระบบ Log
    return [null, { payload: { skip_reason: 'rain_detected', rain_mm: rainMm }}];
}
return [msg, null];
\`\`\`

## Export Flow JSON
Version Control สำหรับ Node-RED
ในฐานะนักพัฒนา เราจะไม่ยอมให้ Flow หายไปถ้า Container มีปัญหาครับ การ Backup Flow ออกมาเป็นไฟล์ JSON ทำให้เราสามารถทำ Version Control (Git) ได้เหมือนเขียนโค้ดปกติเลย
Node-RED flows export เป็น JSON และ commit ใน repo:

\`\`\`bash
# Backup flows
# คำสั่งดึง Flow จาก Docker ออกมาเก็บในโปรเจกต์
docker exec nodered cat /data/flows.json > flows/nodered_flows.json
\`\`\`

Terra Project เชื่อว่าความสนุกของการทำ IoT คือการได้เห็นระบบที่เรา "สอน" มันด้วย Logic ทำงานได้จริงในโลกภายนอก ใครที่อยากได้ Flow JSON แบบพร้อม Import ไปลองเล่นดูได้ที่ Sprint S4 สำหรับ full setup guide แล้วมาแชร์ผลลัพธ์กันในคลาสถัดไปนะครับ!`,
  },

  // ─── ESP32 + Rust Experiments Series ───────────────────────────────────────

  {
    slug: 'rust/ep01-setup',
    track: 'kit',
    title: 'EP1: ESP32-S3 + Rust — ตั้งแต่กล่องจนไฟกระพริบ',
    titleTh: 'ติดตั้ง Rust Toolchain + สร้างโปรเจกต์แรกบน ESP32-S3',
    date: '2025-06-01',
    phase: 'Experiments',
    sprint: 'ESP32 Series',
    difficulty: 2,
    tags: ['Rust', 'ESP32-S3', 'Embedded', 'espup', 'esp-idf-hal', 'macOS'],
    excerpt:
      'ทำไมถึงเลือก Rust สำหรับ ESP32-S3? ตั้งค่า Xtensa toolchain ด้วย espup, สร้างโปรเจกต์แรก, flash LED Blink และแก้ปัญหา 3 อย่างที่เจอจริง',
    products: [
      { name: 'ESP32-S3 Development Board', url: 'https://pwdvisionworks.com/shop/esp32-s3-devboard' },
    ],
    content: `## ทำไมถึงเลือก ESP32-S3 + Rust?

ESP32-S3 คือ Dual-core 240MHz, WiFi, BLE 5.0, PSRAM 8MB ในชิปตัวเดียว ราคาไม่กี่ร้อยบาท เปิดประตูสู่โปรเจกต์ IoT ได้ทั้งหมด

ส่วน Rust แก้ปัญหาที่ C มีมา 50 ปี — ถ้าโค้ด **compile ผ่าน** มันจะไม่มี memory leak, ไม่มี buffer overflow, ไม่มี null pointer crash บน hardware ที่ไม่มี OS คอยช่วย เรื่องนี้สำคัญมาก

## ความท้าทาย: Xtensa LX7 Architecture

ESP32-S3 ใช้ CPU ตระกูล **Xtensa LX7** ซึ่งไม่ใช่ ARM ไม่ใช่ RISC-V Rust compiler ทั่วไป (stable toolchain) ไม่มี backend สำหรับ Xtensa ต้องใช้ **Espressif's fork ของ Rust** ที่เพิ่ม Xtensa support โดยเฉพาะ จัดการผ่าน \`espup\`

## ตรวจสอบ Chip ด้วย esptool

\`\`\`bash
pip3 install esptool
python3 -m esptool --port /dev/cu.usbserial-10 chip_id
\`\`\`

ผลลัพธ์ที่ได้:

\`\`\`
Chip is ESP32-S3 (QFN56) (revision v0.2)
Features: WiFi, BLE, Embedded PSRAM 8MB (AP_3v3)
Crystal is 40MHz
MAC: ac:a7:04:e4:8d:a4
Detected flash size: 16MB
\`\`\`

| คุณสมบัติ | ค่า |
|---|---|
| CPU | Dual-core Xtensa LX7 สูงสุด 240 MHz |
| Flash | 16 MB, Quad SPI |
| PSRAM | 8 MB Embedded Octal SPI |
| WiFi | 802.11 b/g/n (2.4 GHz) |
| Bluetooth | BLE 5.0 |

## ติดตั้ง Rust Toolchain สำหรับ ESP32-S3

\`\`\`bash
# ติดตั้ง espup (ครั้งแรกเท่านั้น)
espup install --targets esp32s3

# ต้อง source ทุกครั้งที่เปิด terminal ใหม่
source ~/export-esp.sh
\`\`\`

\`espup\` จัดการ: Xtensa Rust compiler, GCC cross-compiler, LLVM/Clang สำหรับ ESP32 ทั้งหมดในคำสั่งเดียว

## โครงสร้างโปรเจกต์

\`\`\`
esp32s3-project/
├── .cargo/config.toml      ← target + flash runner
├── src/main.rs             ← โค้ด Rust หลัก
├── Cargo.toml              ← dependencies
├── build.rs                ← ESP-IDF auto-download
├── rust-toolchain.toml     ← ล็อค esp toolchain
└── sdkconfig.defaults      ← ESP-IDF config
\`\`\`

ไฟล์สำคัญ:

\`\`\`toml
# rust-toolchain.toml
[toolchain]
channel = "esp"
\`\`\`

\`\`\`toml
# .cargo/config.toml
[build]
target = "xtensa-esp32s3-espidf"

[target.xtensa-esp32s3-espidf]
linker = "ldproxy"
runner = "cargo-espflash flash --monitor --port /dev/cu.usbserial-10"

[unstable]
build-std = ["std", "panic_abort"]

[env]
ESP_IDF_VERSION = "v5.3"
\`\`\`

\`\`\`toml
# Cargo.toml
[dependencies]
log         = { version = "0.4", default-features = false }
esp-idf-svc = { version = "0.50", default-features = false }

[build-dependencies]
embuild = { version = "0.32", features = ["espidf"] }

[profile.release]
opt-level = 1  # ⚠️ ต้องใช้ 1 — แก้ Xtensa LLVM floating-point bug
\`\`\`

## LED Blink — "Hello World" ของ Embedded

\`\`\`rust
// src/main.rs
use esp_idf_svc::hal::delay::FreeRtos;
use esp_idf_svc::hal::gpio::PinDriver;
use esp_idf_svc::hal::prelude::*;
use esp_idf_svc::log::EspLogger;
use log::info;

fn main() {
    esp_idf_svc::sys::link_patches();
    EspLogger::initialize_default();

    let peripherals = Peripherals::take().unwrap();
    // GPIO2 = onboard LED (ปรับเป็น GPIO48 ถ้าบอร์ดคุณต่างออกไป)
    let mut led = PinDriver::output(peripherals.pins.gpio2).unwrap();

    info!("🦀 Rust is running on ESP32-S3!");

    let mut count: u32 = 0;
    loop {
        count += 1;
        led.set_high().unwrap();
        info!("[{count:>4}] LED ON  ▓▓▓");
        FreeRtos::delay_ms(500);

        led.set_low().unwrap();
        info!("[{count:>4}] LED OFF ░░░");
        FreeRtos::delay_ms(500);
    }
}
\`\`\`

## Build + Flash

\`\`\`bash
source ~/export-esp.sh
cargo build --release
cargo espflash flash --monitor --port /dev/cu.usbserial-10
\`\`\`

**⏳ Build แรกใช้เวลา 5–15 นาที** เพราะ embuild clone ESP-IDF v5.3 + compile ทั้งหมด ครั้งต่อไปเร็วขึ้นมาก

## ปัญหาที่เจอและวิธีแก้

**ปัญหาที่ 1 — embuild feature flag:**

\`\`\`toml
# ❌ ผิด
embuild = "0.32"
# ✅ ถูก
embuild = { version = "0.32", features = ["espidf"] }
\`\`\`

**ปัญหาที่ 2 — CMake Python dependency check ล้มเหลว (Python 3.9 + ruamel.yaml):**

\`\`\`bash
pip install "setuptools<80"
cp -r ruamel_yaml-0.19.1.dist-info ruamel.yaml-0.19.1.dist-info
\`\`\`

**ปัญหาที่ 3 — ldproxy หาย:**

\`\`\`bash
cargo install ldproxy
\`\`\`

สรุป: ปัญหาส่วนใหญ่มาจาก Python 3.9 + setuptools ใหม่ ไม่ใช่ Rust หรือ ESP32 เอง setup ครั้งนี้จะ cache ไว้ทั้งหมด — build ครั้งต่อไปเร็วและไม่มีปัญหาเหล่านี้อีก`,
  },

  {
    slug: 'rust/ep02-dht11',
    track: 'kit',
    title: 'EP2: ESP32-S3 + Rust — อ่านค่า DHT11 ด้วย Single-Wire Protocol',
    titleTh: 'เรียนรู้ struct, enum, impl, Result และ lifetime ผ่านโค้ดเซ็นเซอร์จริง',
    date: '2025-06-15',
    phase: 'Experiments',
    sprint: 'ESP32 Series',
    difficulty: 2,
    tags: ['Rust', 'ESP32-S3', 'DHT11', 'Sensor', 'Embedded', 'GPIO'],
    excerpt:
      'ต่อ DHT11 กับ ESP32-S3 อ่าน single-wire protocol, เขียน Rust driver ที่สอน struct, enum, impl, Result, lifetime ผ่านโค้ดจริง',
    products: [
      { name: 'ESP32-S3 Development Board', url: 'https://pwdvisionworks.com/shop/esp32-s3-devboard' },
      { name: 'DHT11 Temperature & Humidity Sensor', url: 'https://pwdvisionworks.com/shop/dht11-sensor' },
    ],
    content: `## DHT11 vs DHT22 — เลือกอะไรดี?

| | DHT11 (ที่ใช้) | DHT22 |
|---|---|---|
| อุณหภูมิ | 0–50 °C | −40–80 °C |
| ความชื้น | 20–90 %RH | 0–100 %RH |
| ความละเอียด | 1 °C / 1 % | 0.1 °C / 0.1 % |
| ราคา | ~30 บาท | ~80 บาท |

DHT11 เหมาะสำหรับเริ่มต้น — ข้อมูลเป็น integer เต็มๆ ไม่มีทศนิยม ทำให้หลีกเลี่ยง Xtensa LLVM floating-point bug ได้โดยอัตโนมัติ

## Single-Wire Protocol

DHT11 ส่งข้อมูล **40 bits** ผ่านสายเส้นเดียว:

\`\`\`
1. MCU ดึงสาย LOW 18ms → ปล่อย HIGH 40µs  (Start Signal)
2. DHT11 ตอบ LOW 80µs → HIGH 80µs           (Response Pulse)
3. ส่ง 40 bits:
   - HIGH 26µs = bit 0
   - HIGH 70µs = bit 1
   (เกณฑ์: HIGH > 40µs = 1)
\`\`\`

โครงสร้าง 40 bits:

| Byte | ข้อมูล | ตัวอย่าง |
|---|---|---|
| byte[0] | Humidity Integer | 65 = 65% |
| byte[1] | Humidity Decimal | 0 (เสมอ) |
| byte[2] | Temperature Integer | 28 = 28°C |
| byte[3] | Temperature Decimal | 0 (เสมอ) |
| byte[4] | Checksum | sum of byte[0..3] & 0xFF |

## การต่อวงจร

\`\`\`
DHT11 Pin → ESP32-S3
VCC  (1) → 3.3V
DATA (2) → GPIO4
NC   (3) → ไม่ต่อ
GND  (4) → GND

R1: 4.7kΩ ระหว่าง DATA และ 3.3V (pull-up)
\`\`\`

**⚠️ ต้องใช้ 3.3V เท่านั้น** — GPIO ของ ESP32-S3 ทนแรงดันสูงสุด 3.3V

## Rust Driver — dht11.rs

### struct DhtReading

\`\`\`rust
#[derive(Debug, Clone, Copy)]
pub struct DhtReading {
    pub temperature: f32,
    pub humidity:    f32,
}
\`\`\`

\`#[derive(Debug, Clone, Copy)]\` — compiler สร้าง implementation อัตโนมัติ: Debug ให้ print ด้วย \`{:?}\`, Copy ให้ส่งผ่าน function โดยไม่ต้อง move

### enum DhtError — แสดงความผิดพลาดแบบ Rust

\`\`\`rust
#[derive(Debug)]
pub enum DhtError {
    Timeout { step: &'static str },
    ChecksumMismatch { expected: u8, calculated: u8 },
}
\`\`\`

ต่างจาก C enum — Rust enum แต่ละ variant **พกข้อมูลมาด้วย** บอกได้ว่าค้างอยู่ขั้นตอนไหน ไม่ใช่แค่ "มี error"

### struct Dht11 + impl

\`\`\`rust
pub struct Dht11<'d> {
    pin: PinDriver<'d, AnyIOPin, InputOutput>,
}

impl<'d> Dht11<'d> {
    pub fn new(gpio_pin: AnyIOPin) -> Result<Self, EspError> {
        let mut pin = PinDriver::input_output_od(gpio_pin)?; // open-drain
        pin.set_pull(Pull::Up)?;  // internal pull-up
        pin.set_high()?;          // idle = HIGH
        Ok(Self { pin })
    }

    pub fn read(&mut self) -> Result<DhtReading, DhtError> {
        self.send_start()?;       // ? = return Err ทันทีถ้าล้มเหลว
        let raw_bytes = self.receive_bits()?;
        Self::decode(raw_bytes)
    }
}
\`\`\`

**\`'d\` lifetime** — บอก compiler ว่า Dht11 ต้องไม่อยู่นานกว่า peripheral ถ้า drop ก่อน sensor → compiler error ตอน compile ไม่ใช่ runtime

**\`?\` operator** — \`send_start()?\` คือ shorthand ของ:
\`\`\`rust
match self.send_start() {
    Ok(_)  => {}
    Err(e) => return Err(e),
}
\`\`\`

### decode() — ตรวจ checksum + แปลงค่า

\`\`\`rust
fn decode(data: [u8; 5]) -> Result<DhtReading, DhtError> {
    let sum = data[0].wrapping_add(data[1])
                     .wrapping_add(data[2])
                     .wrapping_add(data[3]);
    if sum != data[4] {
        return Err(DhtError::ChecksumMismatch {
            expected: data[4],
            calculated: sum,
        });
    }
    Ok(DhtReading {
        humidity:    data[0] as f32,
        temperature: data[2] as f32,
    })
}
\`\`\`

## main.rs — วน loop อ่านค่า

\`\`\`rust
fn main() {
    esp_idf_svc::sys::link_patches();
    EspLogger::initialize_default();

    let peripherals = Peripherals::take().unwrap();
    let mut sensor = Dht11::new(AnyIOPin::from(peripherals.pins.gpio4))
        .expect("DHT11 init failed");

    FreeRtos::delay_ms(1000); // รอ sensor stabilize

    let mut count = 0u32;
    loop {
        count += 1;
        match sensor.read() {
            Ok(r)  => info!("[{count:>4}] 🌡️ {}°C  💧 {}%", r.temperature, r.humidity),
            Err(e) => warn!("[{count:>4}] ❌ {e}"),
        }
        FreeRtos::delay_ms(1500); // DHT11 ต้องรออย่างน้อย 1 วินาที
    }
}
\`\`\`

## ผลลัพธ์บน Serial Monitor

\`\`\`
I (1340) esp32s3_project: ✅ DHT11 เริ่มต้นสำเร็จ บน GPIO4
I (2840) esp32s3_project: [   1]  🌡️  28°C   💧 65%   😐 ปกติ
I (4340) esp32s3_project: [   2]  🌡️  28°C   💧 65%   😐 ปกติ
\`\`\`

## Rust Concepts ที่ได้เรียนใน EP2

- **struct** — กำหนดชนิดข้อมูล (เหมือน class แต่ไม่มี inheritance)
- **enum with data** — variant พกข้อมูลมาด้วยได้
- **impl** — เพิ่ม methods ให้ struct/enum
- **Result<T, E>** — error handling ที่ compiler บังคับให้จัดการ
- **? operator** — propagate error แบบกระชับ
- **lifetime 'd** — ป้องกัน dangling reference ตอน compile`,
  },

  {
    slug: 'rust/ep03-wifi',
    track: 'kit',
    title: 'EP3: ESP32-S3 + Rust — เชื่อมต่อ WiFi และ 3 แนวทางใช้งาน',
    titleTh: 'เชื่อมต่อ WiFi, รับ IP, แก้ Stack Overflow และเปรียบเทียบ Web Server vs HTTP POST vs MQTT',
    date: '2025-07-01',
    phase: 'Experiments',
    sprint: 'ESP32 Series',
    difficulty: 3,
    tags: ['Rust', 'ESP32-S3', 'WiFi', 'MQTT', 'HTTP', 'Embedded', 'IoT'],
    excerpt:
      'ต่อ ESP32-S3 เข้า WiFi ด้วย Rust, เรียนรู้ RAII WiFi handle, แก้ Stack Overflow ด้วย sdkconfig, และเปรียบเทียบ 3 แนวทางส่งข้อมูลออก',
    products: [
      { name: 'ESP32-S3 Development Board', url: 'https://pwdvisionworks.com/shop/esp32-s3-devboard' },
    ],
    content: `## WiFi ทำงานอย่างไรบน ESP32-S3

ESP32-S3 มี WiFi chip ในตัว ใช้งานผ่าน ESP-IDF WiFi driver โหมดที่เราใช้คือ **Station (STA)** — ESP32 เป็น client เชื่อมต่อ router

\`\`\`
ESP32-S3  ──  Scan AP         (ค้นหา WiFi ชื่อที่กำหนด)
ESP32-S3  ──  Association      (ขอเข้าร่วม network)
Router    ──  Authentication   (ตรวจ WPA2 password)
Router    ──  DHCP Offer       (แจก IP: 192.168.1.167)
ESP32-S3  ──  Netif UP         (Network interface พร้อม ✅)
\`\`\`

| Mode | หน้าที่ | ใช้เมื่อ |
|---|---|---|
| STA (Station) | เป็น client เชื่อมต่อ AP | ใช้งานทั่วไป |
| AP (Access Point) | เป็น hotspot | Config mode ไม่มี router |
| APSTA (Both) | STA + AP พร้อมกัน | WiFi repeater, mesh |

## wifi.rs — WiFi Connection Module

\`\`\`rust
use esp_idf_svc::eventloop::EspSystemEventLoop;
use esp_idf_svc::hal::modem::Modem;
use esp_idf_svc::nvs::EspDefaultNvsPartition;
use esp_idf_svc::wifi::{AuthMethod, BlockingWifi, ClientConfiguration, Configuration, EspWifi};

pub struct WifiInfo {
    pub ip:      esp_idf_svc::ipv4::Ipv4Addr,
    pub gateway: esp_idf_svc::ipv4::Ipv4Addr,
}

pub fn connect(modem: Modem, ssid: &str, password: &str)
    -> Result<(BlockingWifi<EspWifi<'static>>, WifiInfo), EspError>
{
    let sys_loop = EspSystemEventLoop::take()?;
    let nvs = EspDefaultNvsPartition::take()?;
    let mut wifi = BlockingWifi::wrap(
        EspWifi::new(modem, sys_loop.clone(), Some(nvs))?,
        sys_loop,
    )?;

    let auth = if password.is_empty() { AuthMethod::None }
               else { AuthMethod::WPA2Personal };

    wifi.set_configuration(&Configuration::Client(ClientConfiguration {
        ssid:        ssid.try_into().expect("SSID ยาวเกิน 32 ตัวอักษร"),
        password:    password.try_into().expect("Password ยาวเกิน 64 ตัวอักษร"),
        auth_method: auth,
        ..Default::default()
    }))?;

    wifi.start()?;           // เปิด WiFi radio
    wifi.connect()?;         // ส่ง Association Request
    wifi.wait_netif_up()?;   // รอจนมี IP (DHCP สำเร็จ)

    let ip_info = wifi.wifi().sta_netif().get_ip_info()?;
    Ok((wifi, WifiInfo { ip: ip_info.ip, gateway: ip_info.subnet.gateway }))
}
\`\`\`

**\`EspSystemEventLoop::take()\`** คือ Singleton pattern — เรียกได้ครั้งเดียวตลอดโปรแกรม เหมือนกับ \`Peripherals::take()\`

**\`heapless::String<32>\`** — \`ssid.try_into()\` แปลง \`&str\` เป็น String ขนาดคงที่ใน stack ถ้ายาวเกิน 32 ตัว = \`Err\` ทันที

## main.rs — RAII WiFi Handle

\`\`\`rust
fn main() {
    esp_idf_svc::sys::link_patches();
    EspLogger::initialize_default();
    let peripherals = Peripherals::take().unwrap();

    // _wifi ต้องอยู่ใน scope ตลอด — ถ้า drop = disconnect (RAII)
    let (_wifi, wifi_info) = wifi::connect(
        peripherals.modem,
        "MyWiFi_SSID",
        "MyPassword",
    ).expect("WiFi failed");

    info!("🌐 IP: {}", wifi_info.ip);
    // ต่อไปใช้ sensor, server ฯลฯ ได้เลย
}
\`\`\`

**⚠️ ทำไม \`_wifi\` ต้องอยู่ใน scope?** Rust RAII: เมื่อ variable ออกจาก scope, \`drop()\` จะถูกเรียกอัตโนมัติ ซึ่งจะ disconnect WiFi ถ้าเปลี่ยนเป็น \`let (_, wifi_info)\` — WiFi จะ disconnect ทันที

## sdkconfig.defaults — แก้ Stack Overflow

\`\`\`
# ❌ Error: A stack overflow in task main
\`\`\`

WiFi driver ใช้ stack มากกว่า default ต้องเพิ่มขนาด main task:

\`\`\`
# sdkconfig.defaults
CONFIG_ESP_MAIN_TASK_STACK_SIZE=16384
\`\`\`

## ผลลัพธ์

\`\`\`
I (2041) esp32s3_project: 🔄 กำลังเชื่อมต่อ WiFi: MyWiFi_SSID
I (4521) esp32s3_project: ✅ WiFi เชื่อมต่อสำเร็จ!
I (4527) esp32s3_project: 🌐 IP: 192.168.1.167
I (4527) esp32s3_project: 📡 Gateway: 192.168.1.1
\`\`\`

## 3 แนวทางการใช้ WiFi

| แนวทาง | การทำงาน | เหมาะกับ |
|---|---|---|
| **Web Server** | ESP32 ฟัง HTTP request | Dashboard ส่วนตัว, config page |
| **HTTP POST** | ESP32 ส่งข้อมูลไป server | TERRA Cloud API ingestion |
| **MQTT** | Publish ผ่าน broker | IoT หลาย node, real-time |

สำหรับโปรเจกต์ TERRA เราเลือก **MQTT** เพราะ ESP32 node หลายตัวส่งข้อมูลไป Raspberry Pi broker แล้ว sync ขึ้น Cloudflare ต่อ`,
  },

  {
    slug: 'rust/ep04-http-server',
    track: 'kit',
    title: 'EP4: ESP32-S3 + Rust — HTTP Web Server + Dashboard',
    titleTh: 'สร้าง Web Server บน ESP32-S3, แชร์ข้อมูล Sensor ด้วย AtomicI32, แก้ 3 Bug จริง',
    date: '2025-07-15',
    phase: 'Experiments',
    sprint: 'ESP32 Series',
    difficulty: 3,
    tags: ['Rust', 'ESP32-S3', 'HTTP Server', 'AtomicI32', 'Concurrency', 'IoT'],
    excerpt:
      'ทำให้ ESP32-S3 เปิด Web Server + JSON API, แชร์ DHT11 sensor data ระหว่าง task ด้วย AtomicI32 (lock-free) และแก้ 3 bug จริงที่เจอ',
    products: [
      { name: 'ESP32-S3 Development Board', url: 'https://pwdvisionworks.com/shop/esp32-s3-devboard' },
      { name: 'DHT11 Temperature & Humidity Sensor', url: 'https://pwdvisionworks.com/shop/dht11-sensor' },
    ],
    content: `## Architecture ของ EP4

ความท้าทาย: **main loop** อ่าน DHT11 ทุก 1.5 วินาที และ **HTTP handler** รอรับ request จาก browser — ทั้งสองรันใน FreeRTOS task แยกกัน ต้องแชร์ข้อมูล temp/humi อย่างปลอดภัย

\`\`\`
Main Task (Core 0)
  GPIO4 → DHT11 → เขียน TEMP, HUMI ทุก 1.5s
            ↓
    Shared State
    static TEMP: AtomicI32
    static HUMI: AtomicI32
            ↑
HTTP Server Task
  รอรับ TCP → อ่าน TEMP, HUMI → ส่ง HTML
\`\`\`

ทั้งสอง task แชร์ข้อมูลผ่าน **AtomicI32** โดยไม่ต้อง Mutex (lock-free)

## http_server.rs — Shared State

\`\`\`rust
use core::sync::atomic::{AtomicI32, Ordering};

// static = อยู่ใน .data section ตลอดชีวิตโปรแกรม
// -999 = ค่าเริ่มต้น "ยังไม่มีข้อมูล"
pub static TEMP: AtomicI32 = AtomicI32::new(-999);
pub static HUMI: AtomicI32 = AtomicI32::new(-999);

// เรียกจาก main loop ทุก sensor read
pub fn update(temp: f32, humi: f32) {
    TEMP.store(temp as i32, Ordering::Relaxed);
    HUMI.store(humi as i32, Ordering::Relaxed);
}
\`\`\`

**AtomicI32** คือ CPU-level atomic operation ปลอดภัยสำหรับ multi-thread โดยไม่ต้อง lock — เร็วกว่า Mutex มากสำหรับ integer เดี่ยว

## HTTP Server + Routes

\`\`\`rust
pub fn start() -> Result<EspHttpServer<'static>, EspIOError> {
    let config = Configuration { stack_size: 10240, ..Default::default() };
    let mut server = EspHttpServer::new(&config)?;

    // Route GET /
    server.fn_handler("/", Method::Get, |req| {
        let temp = TEMP.load(Ordering::Relaxed);
        let humi = HUMI.load(Ordering::Relaxed);
        let html = html_page(temp, humi);
        write_response(&mut req.into_ok_response()?, html.as_bytes())
    })?;

    // Route GET /api → JSON
    server.fn_handler("/api", Method::Get, |req| {
        let temp = TEMP.load(Ordering::Relaxed);
        let humi = HUMI.load(Ordering::Relaxed);
        let json = format!("{{\"temp\":{temp},\"humi\":{humi}}}");
        write_response(&mut req.into_ok_response()?, json.as_bytes())
    })?;

    Ok(server) // ⚠️ server ต้อง keep ไว้ใน scope — drop = server หยุด (RAII)
}
\`\`\`

**write_response()** — เขียนแบบ loop เพราะ \`write()\` ไม่รับประกันว่าจะเขียนครบในครั้งเดียว:

\`\`\`rust
fn write_response<C: Connection<Error = EspIOError>>(
    resp: &mut Response<C>, data: &[u8]
) -> Result<(), EspIOError> {
    let mut written = 0;
    while written < data.len() {
        written += resp.write(&data[written..])?;
    }
    Ok(())
}
\`\`\`

## main.rs — รวม WiFi + Server + Sensor

\`\`\`rust
fn main() {
    esp_idf_svc::sys::link_patches();
    EspLogger::initialize_default();
    let peripherals = Peripherals::take().unwrap();

    let (_wifi, wifi_info) = wifi::connect(
        peripherals.modem, "MySSID", "MyPass"
    ).expect("WiFi failed");

    info!("🌐 IP: {} → http://{}:80", wifi_info.ip, wifi_info.ip);

    let _server = http_server::start().expect("Server failed");
    let mut sensor = Dht11::new(AnyIOPin::from(peripherals.pins.gpio4)).unwrap();

    loop {
        if let Ok(r) = sensor.read() {
            http_server::update(r.temperature, r.humidity);
            info!("🌡️ {}°C  💧 {}%", r.temperature, r.humidity);
        }
        FreeRtos::delay_ms(1500);
    }
}
\`\`\`

## 3 Bug ที่เจอและวิธีแก้

**Bug 1 — write_all() หาไม่พบ:**

\`\`\`
error[E0599]: no method named \`write_all\` found for struct \`Response\`
\`\`\`

\`EspHttpServer Response\` ไม่ได้ implement \`io::Write\` ต้องใช้ \`.write()\` แบบ loop แทน

**Bug 2 — Startup Crash (StoreProhibited):**

\`\`\`
Guru Meditation Error: Core 0 panic'ed (StoreProhibited)
\`\`\`

เกิดจาก LazyLock/lazy_static initialize ใน global scope ขณะ WiFi init ยังไม่เสร็จ แก้ด้วย AtomicI32 ที่ initialize ที่ compile time แทน

**Bug 3 — DHT11 Timeout จาก WiFi Interrupt:**

WiFi radio ปล่อย interrupt ที่รบกวน timing ของ single-wire protocol ของ DHT11 แก้ด้วยการ disable interrupt ชั่วคราวระหว่างอ่านค่า:

\`\`\`rust
fn send_start(&mut self) -> Result<(), DhtError> {
    // disable interrupt ระหว่าง timing-critical section
    unsafe { core::arch::asm!("RSIL {0}, 15", out(reg) _) };
    self.pin.set_low().ok();
    delay_us(18_000);          // 18ms start pulse
    self.pin.set_high().ok();
    delay_us(40);
    unsafe { core::arch::asm!("WSR.PS {0}", in(reg) 0u32) };
    Ok(())
}
\`\`\`

## ผลลัพธ์

\`\`\`
I (4527) esp32s3_project: 🌐 IP: 192.168.1.167 → http://192.168.1.167:80
I (4530) esp32s3_project: 🖥️ HTTP Server เริ่มแล้ว
I (6030) esp32s3_project: 🌡️ 28°C  💧 65%
I (7530) esp32s3_project: 🌡️ 28°C  💧 65%
\`\`\`

เปิด browser ที่ \`http://192.168.1.167/\` → เห็น dashboard อุณหภูมิ real-time
เปิด \`http://192.168.1.167/api\` → ได้ \`{"temp":28,"humi":65}\`

## สรุป Rust Concepts ที่ได้เรียนใน EP4

- **AtomicI32** — lock-free shared state ระหว่าง tasks
- **static variables** — initialize ที่ compile time ด้วย const fn
- **RAII** — server/wifi handle ต้องอยู่ใน scope หรือจะ shutdown อัตโนมัติ
- **Generic bounds** — \`C: Connection<Error = EspIOError>\`
- **inline assembly** — \`RSIL/WSR.PS\` สำหรับ control interrupt level บน Xtensa`,
  },
]

export function getPost(slug: string): Post | undefined {
  return posts.find(p => p.slug === slug)
}
