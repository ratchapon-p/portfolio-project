import type { Lang } from '../../shared/sections'
import { TRASH_DAYS } from '../../shared/retention'

// เนื้อหานโยบายความเป็นส่วนตัว ต้องตรงกับสิ่งที่ระบบทำจริง
// เมื่อเปลี่ยนสิ่งที่เก็บ ผู้ให้บริการ ที่ตั้ง server หรือระยะเวลาเก็บ ให้แก้ที่นี่และเปลี่ยนวันที่
export const PRIVACY_UPDATED = '2026-12-17'
export const BACKUP_DAYS = 30
export const LOG_DAYS = 90

export interface PrivacySection {
  title: string
  text?: string[]
  items?: string[]
}

export const PRIVACY: Record<Lang, PrivacySection[]> = {
  th: [
    {
      title: 'ข้อมูลที่เราเก็บ',
      items: [
        'จาก Google ตอนเข้าสู่ระบบ: ชื่อ อีเมล และรหัสประจำบัญชี Google เราไม่ได้รับรหัสผ่าน Google ของคุณ',
        'ที่คุณกรอกหรือนำเข้าเอง: โปรไฟล์ (ชื่อ อีเมล เบอร์โทร ที่อยู่ และลิงก์) ประสบการณ์ การศึกษา ผลงาน ทักษะ ใบรับรอง รางวัล ภาษา ชื่อลิงก์ และรูปแบบที่เลือก',
        'รูปที่คุณอัปโหลด เก็บในฐานข้อมูล รูปถูกย่อใน browser ของคุณก่อนส่ง ซึ่งตัดข้อมูลแฝง เช่น พิกัดที่ถ่าย ออกไป',
        'ข้อมูลทางเทคนิค: ที่อยู่ IP วันเวลา หน้าที่เรียกใช้ และชนิดของ browser ซึ่งบันทึกใน log ของ server',
      ],
      text: [
        'เมื่อนำเข้าจาก CV เดิม ไฟล์ถูกอ่านใน browser ของคุณเอง ไม่ได้อัปโหลดและไม่ได้ส่งให้บริการ AI เราได้รับเฉพาะข้อมูลที่คุณตรวจแล้วกดนำเข้า',
        'ไฟล์ CV แบบ PDF ที่ดาวน์โหลด สร้างบน server ของเราเมื่อคุณกดปุ่ม และไม่ถูกเก็บไว้',
        'กรุณาอย่าใส่ข้อมูลอ่อนไหว เช่น เลขบัตรประชาชน ข้อมูลสุขภาพ ศาสนา หรือประวัติอาชญากรรม',
      ],
    },
    {
      title: 'ใช้ข้อมูลเพื่ออะไร และอาศัยฐานกฎหมายใด',
      items: [
        'สร้างบัญชี แสดงหน้า portfolio และสร้าง CV ให้คุณ: จำเป็นต่อการให้บริการตามที่คุณขอ (สัญญา)',
        'ป้องกันการใช้ในทางที่ผิดและดูแลความปลอดภัยของระบบ: ประโยชน์โดยชอบด้วยกฎหมาย',
        'เก็บ log การใช้งานตามกฎหมายว่าด้วยการกระทำความผิดเกี่ยวกับคอมพิวเตอร์: หน้าที่ตามกฎหมาย',
      ],
      text: [
        'ถ้าไม่ให้ชื่อและอีเมลจาก Google จะสร้างบัญชีไม่ได้ ข้อมูลอื่นเลือกกรอกได้ตามต้องการ',
        'เราไม่ขายข้อมูล ไม่ใช้เพื่อโฆษณา และไม่ใช้เครื่องมือติดตามพฤติกรรม',
      ],
    },
    {
      title: 'สิ่งที่คนอื่นมองเห็น',
      text: [
        'หน้า portfolio ของสมาชิกใหม่ที่ /u/ชื่อ ปิดอยู่ มีแค่คุณที่เห็น เมื่อคุณเปิดในหน้าบัญชี ใครที่มีลิงก์ก็ดูได้ และเครื่องมือค้นหาอาจพบหน้านี้ คุณปิดอีกครั้งได้ทุกเมื่อ',
        'อีเมลและที่อยู่ที่กรอกในโปรไฟล์จะแสดงบนหน้านั้น ส่วนเบอร์โทรแสดงเฉพาะใน CV ที่คุณเปิดเอง อีเมลบัญชี Google ไม่ถูกแสดง เว้นแต่คุณกรอกลงในโปรไฟล์',
        'รายการที่ปิด "แสดงในหน้า portfolio" และรายการในถังขยะจะไม่แสดงต่อสาธารณะ',
        'รูปที่อัปโหลดเปิดดูได้ตามสถานะของหน้า portfolio ของคุณ การเปิดหน้าจึงเปิดรูปด้วย',
      ],
    },
    {
      title: 'ผู้ที่ข้อมูลถูกส่งไป และการส่งไปต่างประเทศ',
      items: [
        'Google: ยืนยันตัวตนตอนเข้าสู่ระบบ',
        'Amazon Web Services: server ของเว็บ ตั้งอยู่ที่ซิดนีย์ ประเทศออสเตรเลีย',
        'MongoDB Atlas: บริการฐานข้อมูล',
        'หน่วยงานของรัฐหรือศาล เมื่อกฎหมายกำหนดให้ต้องเปิดเผย',
      ],
      text: [
        'ข้อมูลของคุณจึงถูกเก็บและประมวลผลนอกประเทศไทย',
        'รูปที่คุณใส่เป็นลิงก์จะถูกโหลดจากเว็บต้นทางโดยตรง เว็บนั้นจะเห็นที่อยู่ IP ของผู้เข้าชม',
      ],
    },
    {
      title: 'เก็บข้อมูลนานแค่ไหน',
      items: [
        'ข้อมูลบัญชีและเนื้อหา: จนกว่าคุณจะลบ',
        `เมื่อลบบัญชี: หน้าสาธารณะปิดและเข้าใช้ไม่ได้ทันที ข้อมูลเก็บต่ออีก ${TRASH_DAYS} วันเพื่อให้กู้คืนได้ แล้วลบถาวร`,
        `รายการที่ลบ และรูปที่เอาออกหรือเปลี่ยน: เก็บ ${TRASH_DAYS} วัน แล้วลบถาวร`,
        'ต้องการให้ลบถาวรก่อนครบกำหนด: ติดต่อเราทางอีเมลด้านล่าง',
        `สำเนาสำรองที่ยังมีข้อมูลของคุณ: ลบภายใน ${BACKUP_DAYS} วันหลังลบถาวร`,
        `log ของ server: ${LOG_DAYS} วัน`,
      ],
    },
    {
      title: 'สิทธิของคุณ',
      items: [
        'ขอเข้าถึงและรับสำเนาข้อมูล: กด "ดาวน์โหลดข้อมูลของฉัน" ในหน้าบัญชี',
        'แก้ไขข้อมูล: แก้ได้เองในหน้าข้อมูลของฉัน',
        'ลบข้อมูล: ลบรายการ หรือกด "ลบบัญชี" ในหน้าบัญชี (มีระยะกู้คืนตามหัวข้อด้านบน)',
        'คัดค้าน ขอให้ระงับการใช้ หรือใช้สิทธิอื่นตามกฎหมาย: ติดต่อเราทางอีเมลด้านล่าง เราจะตอบภายใน 30 วัน',
        'ร้องเรียนต่อสำนักงานคณะกรรมการคุ้มครองข้อมูลส่วนบุคคล หากเห็นว่าเราไม่ปฏิบัติตามกฎหมาย',
      ],
    },
    {
      title: 'คุกกี้และข้อมูลใน browser',
      items: [
        'คุกกี้เข้าสู่ระบบ: จำเป็นต่อการใช้งาน ใช้จนกว่าจะออกจากระบบหรือปิด browser และมีคุกกี้ชั่วคราวระหว่างเข้าระบบด้วย Google',
        'คุกกี้ภาษา: จำภาษาที่เลือกไว้ 1 ปี',
        'ธีมสว่างหรือมืด และตัวเลือกหน้า CV: เก็บไว้ใน browser ของคุณเอง',
      ],
    },
    {
      title: 'การเปลี่ยนแปลงนโยบาย',
      text: ['เมื่อแก้ไขนโยบาย เราจะปรับหน้านี้และวันที่ด้านบน ถ้าเป็นการเปลี่ยนแปลงสำคัญจะแจ้งให้ทราบก่อนมีผล'],
    },
  ],
  en: [
    {
      title: 'What we collect',
      items: [
        'From Google when you sign in: your name, email address and Google account ID. We never receive your Google password.',
        'What you type or import: your profile (name, email, phone, location and links), experience, education, projects, skills, certificates, awards, languages, your link name and chosen templates.',
        'Images you upload, stored in the database. They are resized in your browser first, which strips hidden data such as where a photo was taken.',
        'Technical data: IP address, time, pages requested and browser type, recorded in server logs.',
      ],
      text: [
        'When you import an existing CV, the file is read in your own browser. It is not uploaded or sent to any AI service. We receive only what you review and choose to import.',
        'The PDF you download is made on our server when you press the button, and is not kept.',
        'Please do not add sensitive data such as ID numbers, health information, religion or criminal records.',
      ],
    },
    {
      title: 'Why we use it, and the legal basis',
      items: [
        'To create your account, show your portfolio and build your CV: needed to provide the service you asked for (contract).',
        'To prevent abuse and keep the system secure: legitimate interests.',
        'To keep usage logs as required by Thai computer crime law: legal obligation.',
      ],
      text: [
        'Without the name and email from Google we cannot create an account. Everything else is optional.',
        'We do not sell your data, use it for advertising, or use tracking tools.',
      ],
    },
    {
      title: 'What others can see',
      text: [
        'A new member’s portfolio page at /u/name is closed: only you can see it. Once you open it on the Account page, anyone with the link can view it and search engines may find it. You can close it again at any time.',
        'The email and location in your profile appear on that page. Your phone number appears only on the CV that you open yourself. Your Google account email is not shown unless you also enter it in your profile.',
        'Items with "Show on portfolio" turned off, and items in the trash, are not public.',
        'Uploaded images follow your portfolio page: opening the page opens its images too.',
      ],
    },
    {
      title: 'Who receives the data, and transfers abroad',
      items: [
        'Google: verifies your identity when you sign in.',
        'Amazon Web Services: hosts the web server in Sydney, Australia.',
        'MongoDB Atlas: provides the database.',
        'Government agencies or courts, when the law requires disclosure.',
      ],
      text: [
        'Your data is therefore stored and processed outside Thailand.',
        'Images you add by link load directly from their host, which can see the visitor’s IP address.',
      ],
    },
    {
      title: 'How long we keep it',
      items: [
        'Account and content: until you delete it.',
        `When you delete your account: the public page closes and sign-in stops at once. The data is kept for ${TRASH_DAYS} more days so you can restore it, then removed for good.`,
        `Deleted items, and images you remove or replace: kept for ${TRASH_DAYS} days, then removed for good.`,
        'To have data removed for good before then, email us at the address below.',
        `Backup copies that still contain your data: deleted within ${BACKUP_DAYS} days of permanent removal.`,
        `Server logs: ${LOG_DAYS} days.`,
      ],
    },
    {
      title: 'Your rights',
      items: [
        'Access and get a copy: use "Download my data" on the Account page.',
        'Correct: edit it yourself in My content.',
        'Delete: delete items, or use "Delete account" on the Account page (with the recovery period described above).',
        'Object, restrict, or use any other right under the law: email us at the address below. We reply within 30 days.',
        'Complain to the Office of the Personal Data Protection Committee if you believe we are not following the law.',
      ],
    },
    {
      title: 'Cookies and browser storage',
      items: [
        'Sign-in cookie: required. It lasts until you sign out or close the browser. A temporary cookie is also used during Google sign-in.',
        'Language cookie: remembers your language for one year.',
        'Light or dark theme and CV page options: stored in your own browser.',
      ],
    },
    {
      title: 'Changes to this policy',
      text: ['When we change this policy we update this page and the date above. We will tell you in advance about significant changes.'],
    },
  ],
}
