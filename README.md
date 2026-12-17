# Portfolio + CV

เว็บ portfolio ของตัวเอง กรอกข้อมูลครั้งเดียว ใช้ทั้งหน้าเว็บและ CV (export เป็น PDF)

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

3. เปิด http://localhost:3000/login แล้วเริ่มกรอกข้อมูล

ถ้าขึ้นว่าเชื่อมต่อ MongoDB ไม่ได้ ให้เข้า MongoDB Atlas > Network Access แล้วเพิ่ม IP ของเครื่อง

## ใส่ข้อมูลตั้งต้น

```bash
npm run seed                 # เติมเฉพาะหมวดที่ยังว่าง
npm run seed -- --replace    # ลบข้อมูลเดิมของหมวดใน seed แล้วใส่ใหม่
```

ข้อมูลอยู่ใน `scripts/seed-data.local.json` มีข้อมูลส่วนตัว จึงอยู่ใน `.gitignore`

## หน้าเว็บ

| หน้า | ใครเข้าได้ | ทำอะไร |
|---|---|---|
| `/` | ทุกคน | portfolio (ไม่แสดงเบอร์โทร) |
| `/login` | ทุกคน | เข้าสู่ระบบ |
| `/admin` | เจ้าของ | เพิ่ม แก้ ลบ เรียงลำดับ และสำรองข้อมูลเป็น JSON |
| `/cv` | เจ้าของ | ดูตัวอย่าง CV แล้วกด "บันทึกเป็น PDF" |

แต่ละรายการเลือกได้แยกกันว่าจะ "แสดงในหน้า portfolio" และ "ใส่ใน CV" ไหม

## โครงสร้าง

```
app/pages        หน้าเว็บ
app/components   ฟอร์ม admin และแบบ CV (CvDocument.vue)
server/api       API
server/utils     เชื่อมต่อ DB, models, ตรวจข้อมูล
shared/sections.ts   นิยามช่องข้อมูลทุกหมวด
```

อยากเพิ่มช่องกรอก ให้เพิ่มใน `shared/sections.ts` (ฟอร์ม การตรวจข้อมูล และ schema จะตามไปเอง)
แล้วค่อยแสดงผลใน `app/pages/index.vue` กับ `app/components/CvDocument.vue`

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
  -t localhost:5000/portfolio-project:1.0.2 -f Dockerfile . --load
docker save localhost:5000/portfolio-project:1.0.2 | gzip \
  | ssh -i $KEY ubuntu@SERVER_IP 'gunzip | sudo docker load'
ssh -i $KEY ubuntu@SERVER_IP 'mkdir -p ~/portfolio-project/deploy'
scp -i $KEY docker-compose.yml ubuntu@SERVER_IP:~/portfolio-project/
scp -i $KEY deploy/nginx.conf ubuntu@SERVER_IP:~/portfolio-project/deploy/
```

### 2. บน server

`.env` ต้องมี `CONNECTION_STRING`, `MONGODB_DB`, `ADMIN_EMAIL`, `ADMIN_PASSWORD`
และ `NUXT_APP_SECRET` (สร้างด้วย `openssl rand -base64 32`)

```bash
cd ~/portfolio-project
sudo docker push localhost:5000/portfolio-project:1.0.2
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

เปลี่ยนเลข tag ในคำสั่งข้อ 1 และใน `docker-compose.yml` ทำข้อ 1 ซ้ำ แล้วรันข้อ 2 (ไม่ต้องแตะ nginx)

- **MongoDB Atlas > Network Access:** ต้องมี IP ขาออกของ server
- ตัวกันเดารหัสผ่านเก็บสถานะในหน่วยความจำ ถ้ารันหลาย instance ควรเปลี่ยนไปใช้ที่เก็บกลาง
