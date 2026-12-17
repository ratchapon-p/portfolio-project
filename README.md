# Portfolio + CV

เว็บสร้าง portfolio กรอกข้อมูลครั้งเดียว ใช้ทั้งหน้าเว็บและ CV (export เป็น PDF) สมาชิกแต่ละคนมีข้อมูลของตัวเอง

Stack: Nuxt 4, TypeScript, Nuxt UI, MongoDB (Mongoose), nuxt-auth-utils, Zod

## เริ่มใช้งาน

ต้องมี Node.js `^22.22.3`, `^24.15.0` หรือ `26` ขึ้นไป (เช็กด้วย `node -v`)

1. เปิดไฟล์ `.env` แล้วใส่ `ADMIN_EMAIL` และ `ADMIN_PASSWORD` ที่จะใช้เข้าระบบ
   (ถ้าไม่มีไฟล์ ให้คัดลอกจาก `.env.example`)
2. ติดตั้งและรัน

   ```bash
   npm install
   npm run dev
   ```

3. เปิด http://localhost:3000/login เข้าด้วยรหัสผ่านเจ้าของระบบ หรือ Google (ตั้งค่าตามหัวข้อถัดไป)

ถ้าขึ้นว่าเชื่อมต่อ MongoDB ไม่ได้ ให้เข้า MongoDB Atlas > Network Access แล้วเพิ่ม IP ของเครื่อง

## Google login

1. เข้า https://console.cloud.google.com สร้าง project แล้วตั้งค่า Google Auth Platform (OAuth consent screen)
   ประเภท External ถ้ายังอยู่สถานะ Testing ต้องเพิ่มอีเมลคนทดสอบใน Test users
2. สร้าง OAuth client ประเภท **Web application** ใส่ Authorized redirect URIs
   - `http://localhost:3000/auth/google`
   - `https://portfolio.ratchaponpa.dev/auth/google`
3. ใส่ค่าใน `.env` (บน server ใช้ไฟล์ `.env` ของ server) ห้าม commit

   ```
   NUXT_OAUTH_GOOGLE_CLIENT_ID=
   NUXT_OAUTH_GOOGLE_CLIENT_SECRET=
   ALLOW_SIGNUP=false
   ```

- `ALLOW_SIGNUP=true` เปิดให้คนอื่นสมัครได้ ค่าอื่นหรือไม่ตั้ง จะเข้าได้เฉพาะเจ้าของระบบกับสมาชิกที่มีอยู่แล้ว
- เจ้าของระบบคือบัญชีที่อีเมลตรงกับ `ADMIN_EMAIL` ให้ตั้งเป็นอีเมล Google ของตัวเอง
  ข้อมูลจากเวอร์ชันก่อนที่ยังไม่มีเจ้าของจะถูกยกให้บัญชีนี้ตอนเข้าระบบครั้งแรก

## ใส่ข้อมูลตั้งต้น

```bash
npm run seed                 # เติมเฉพาะหมวดที่ยังว่าง
npm run seed -- --replace    # ลบข้อมูลเดิมของหมวดใน seed แล้วใส่ใหม่
```

ข้อมูลอยู่ใน `scripts/seed-data.local.json` มีข้อมูลส่วนตัว จึงอยู่ใน `.gitignore`
seed แตะเฉพาะข้อมูลของเจ้าของระบบ ไม่กระทบสมาชิกคนอื่น

## หน้าเว็บ

| หน้า | ใครเข้าได้ | ทำอะไร |
|---|---|---|
| `/` | ทุกคน | หน้าแนะนำบริการ |
| `/u/ชื่อ` | ทุกคน ถ้าเจ้าของเปิดไว้ | portfolio ของสมาชิก (ไม่แสดงเบอร์โทร) |
| `/restore` | บัญชีที่เพิ่งลบ | ยืนยันกู้คืนหลังเข้าด้วย Google |
| `/login` | ทุกคน | เข้าสู่ระบบ |
| `/privacy` | ทุกคน | นโยบายความเป็นส่วนตัว |
| `/admin` | สมาชิก | เวอร์ชันและอัปเดต, เพิ่ม แก้ ลบ เรียงลำดับ, สำรองข้อมูล, เลือกรูปแบบ, นำเข้าจาก CV, อัปโหลดรูป, ถังขยะ, เปิดหรือปิดหน้า portfolio, เปลี่ยนชื่อลิงก์, ดาวน์โหลดข้อมูล, ลบบัญชี |
| `/cv` | สมาชิก | ดูตัวอย่าง CV ของตัวเอง แล้วดาวน์โหลด PDF หรือพิมพ์จาก browser |

แต่ละรายการเลือกได้แยกกันว่าจะ "แสดงในหน้า portfolio" และ "ใส่ใน CV" ไหม

## โครงสร้าง

```
app/pages        หน้าเว็บ
app/components   ฟอร์ม admin
app/components/portfolio   รูปแบบหน้า portfolio
app/components/cv          รูปแบบ CV (สไตล์อยู่ที่ app/assets/css/cv.css)
server/api       API
server/utils     เชื่อมต่อ DB, models, ตรวจข้อมูล
shared/sections.ts   นิยามช่องข้อมูลทุกหมวด
shared/templates.ts  รายชื่อรูปแบบ portfolio และ CV
```

อยากเพิ่มช่องกรอก ให้เพิ่มใน `shared/sections.ts` (ฟอร์ม การตรวจข้อมูล และ schema จะตามไปเอง)
แล้วค่อยแสดงผลในทุกรูปแบบใน `app/components/portfolio` กับ `app/components/cv`

เพิ่มรูปแบบใหม่: เพิ่มชื่อใน `shared/templates.ts`, สร้าง component, ต่อเข้ากับหน้า `u/[username].vue` หรือ `cv.vue`
และวาดภาพโครงร่างใน `TemplateSketch.vue`

## ข้อมูลส่วนบุคคล

- ตั้ง `CONTROLLER_NAME` และ `CONTACT_EMAIL` ใน `.env` ค่าทั้งสองแสดงใน `/privacy`
  และถ้ายังว่าง server จริงจะไม่เปิดรับสมัคร แม้ตั้ง `ALLOW_SIGNUP=true`
- เนื้อหานโยบายอยู่ที่ `app/utils/privacy.ts` เมื่อเปลี่ยนสิ่งที่เก็บ ผู้ให้บริการ หรือที่ตั้ง server ต้องแก้ตาม
- นโยบายเขียนไว้ว่าเก็บ log 90 วัน nginx บน Ubuntu เก็บ 14 วันโดยปกติ ให้แก้ครั้งเดียวบน server:

  ```bash
  sudo sed -i 's/rotate 14/rotate 90/' /etc/logrotate.d/nginx
  grep rotate /etc/logrotate.d/nginx
  ```

- นโยบายเขียนไว้ว่าสำเนาสำรองที่มีข้อมูลผู้ใช้จะถูกลบใน 30 วัน ไฟล์สำรองฐานข้อมูลที่ทำเองต้องลบภายในเวลานั้น
  และถ้ากู้คืนจากไฟล์สำรอง ต้องลบบัญชีที่ผู้ใช้เคยลบไปแล้วอีกครั้ง

## การลบ (soft delete)

- การลบรายการ ลบบัญชี และการเอารูปออก แค่ติดเวลาลบ (`deletedAt`) ไว้ ลบถาวรหลัง 30 วัน (`shared/retention.ts`)
- งานลบถาวรทำเองตอน server เริ่มทำงาน (หลัง 30 วินาที) และทุก 6 ชั่วโมง
- ผู้ใช้ขอให้ลบถาวรทันที: ใน Atlas แก้ `deletedAt` ของบัญชีใน collection `users` เป็นวันที่เก่ากว่า 30 วัน
  รอบถัดไปจะลบทุกอย่างของบัญชีนั้น (หรือ `sudo docker compose restart` เพื่อให้ทำเลย)

## รูปที่อัปโหลด

เก็บใน collection `images` รูปละไม่เกิน 500 KB คนละไม่เกิน 30 รูป (`shared/images.ts`)
Atlas แบบฟรีมีพื้นที่ 512 MB รูปจะเป็นสิ่งที่กินพื้นที่มากที่สุด ควรดูการใช้พื้นที่เป็นระยะ

## PDF จาก server

- server เปิดหน้า `/cv` ของผู้ใช้ด้วย Chrome แบบไม่มีหน้าจอ ทำทีละงาน รอได้อีก 5 งาน เกินนั้นให้ลองใหม่
- Chrome ตัวนั้นเรียกได้เฉพาะเว็บตัวเอง รูปที่ใส่เป็นลิงก์จากที่อื่นจึงไม่อยู่ใน PDF
- ตอน dev บน Mac ใช้ Google Chrome ที่ติดตั้งไว้ ถ้าอยู่ที่อื่นให้ตั้ง `CHROME_PATH`
  ถ้าไม่มี Chrome ปุ่มดาวน์โหลดจะหายไป เหลือปุ่มพิมพ์จาก browser
- ใน Docker ติดตั้ง Chromium ให้แล้ว image จึงใหญ่ขึ้นหลายร้อย MB

## ภาษาและ theme

- ปุ่ม EN / ไทย สลับภาษาของเว็บ (ครั้งแรกเลือกตามภาษาของ browser)
- ช่องที่มี "(ภาษาไทย)" ในหน้า admin ใช้ตอนแสดงภาษาไทย ถ้าเว้นว่างจะใช้ข้อความจากช่องหลัก
- ปุ่มพระอาทิตย์ / พระจันทร์ สลับ light / dark (ค่าเริ่มต้นตามเครื่อง) กระดาษ CV เป็นสีขาวเสมอ

## Deploy บน Ubuntu (AWS)

```
https://portfolio.ratchaponpa.dev  →  nginx บน server (80/443)  →  127.0.0.1:3000  →  portfolio
```

nginx ตัวเดียวอยู่หน้าทุกโปรเจกต์ โปรเจกต์ใหม่ใช้พอร์ตในเครื่องของตัวเอง แล้วเพิ่มไฟล์ site หนึ่งไฟล์

### 1. build บน Mac แล้วส่ง image กับไฟล์ตั้งค่าขึ้น server

```bash
KEY=~/.ssh/your-key.pem
docker buildx build --platform linux/amd64 --provenance=false \
  -t localhost:5000/portfolio-project:1.0.3 -f Dockerfile . --load
docker save localhost:5000/portfolio-project:1.0.3 | gzip \
  | ssh -i $KEY ubuntu@SERVER_IP 'gunzip | sudo docker load'
ssh -i $KEY ubuntu@SERVER_IP 'mkdir -p ~/portfolio-project/deploy'
scp -i $KEY docker-compose.yml ubuntu@SERVER_IP:~/portfolio-project/
scp -i $KEY deploy/nginx.conf ubuntu@SERVER_IP:~/portfolio-project/deploy/
```

### 2. บน server

`.env` ต้องมี `CONNECTION_STRING`, `MONGODB_DB`, `ADMIN_EMAIL`, `ADMIN_PASSWORD`
`NUXT_APP_SECRET` (สร้างด้วย `openssl rand -base64 32`) และค่า Google login ตามหัวข้อด้านบน

```bash
cd ~/portfolio-project
sudo docker push localhost:5000/portfolio-project:1.0.3
sudo docker compose up -d
```

### 3. nginx และ HTTPS (ครั้งเดียว)

พอร์ต 80 และ 443 ต้องว่างและเปิดใน firewall ส่วน DNS เป็น record `A` แบบ DNS only

```bash
sudo apt update && sudo apt install -y nginx certbot python3-certbot-nginx
sudo cp ~/portfolio-project/deploy/nginx.conf /etc/nginx/sites-available/portfolio
sudo ln -s /etc/nginx/sites-available/portfolio /etc/nginx/sites-enabled/
sudo rm -f /etc/nginx/sites-enabled/default
sudo nginx -t && sudo systemctl reload nginx
sudo certbot --nginx -d portfolio.ratchaponpa.dev --redirect
sudo certbot renew --dry-run
```

certbot ต่ออายุให้อัตโนมัติ

### ออกเวอร์ชันใหม่

เพิ่มรายการใน `app/utils/changelog.ts` เปลี่ยน version ใน `package.json` และเลข tag ในคำสั่งข้อ 1 กับ `docker-compose.yml` ทำข้อ 1 ซ้ำ แล้วรันข้อ 2 (ไม่ต้องแตะ nginx)

- **MongoDB Atlas > Network Access:** ต้องมี IP ขาออกของ server
- ตัวกันเดารหัสผ่านเก็บสถานะในหน่วยความจำ ถ้ารันหลาย instance ควรเปลี่ยนไปใช้ที่เก็บกลาง
