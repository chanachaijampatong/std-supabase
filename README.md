# Student CRUD Web App (Supabase)

เว็บแอปพลิเคชันจัดการข้อมูลนักเรียน (วิทยาลัยเทคนิคระยอง) พัฒนาด้วย React + Vite + TypeScript และเชื่อมต่อกับ **Supabase**

## ฟีเจอร์หลัก
- **Supabase Authentication:** ระบบสมัครสมาชิกและเข้าสู่ระบบด้วยอีเมล/รหัสผ่าน (จำกัดสิทธิ์ CRUD และอัปโหลดรูปเฉพาะผู้ใช้ที่ล็อกอินแล้ว)
- **Student CRUD:** แสดงรายชื่อ ค้นหา เพิ่ม แก้ไข และลบข้อมูลนักเรียน (`sid` 11 หลัก, `sname`, `phone`, `image`)
- **Supabase Storage:** ย่อขนาดรูปภาพอัตโนมัติไม่เกิน 800 KB และอัปโหลดขึ้น bucket `student-images`
- **พิมพ์บัตรนักเรียน:** สั่งพิมพ์บัตรนักเรียนขนาดมาตรฐานบัตร ATM (85.6 mm × 53.98 mm) แนวนอน โทนสีน้ำเงิน-ขาว

## การติดตั้งและใช้งาน
1. คัดลอกไฟล์ `.env.example` เป็น `.env.local` และใส่ค่า `VITE_SUPABASE_URL` และ `VITE_SUPABASE_ANON_KEY` ของโปรเจกต์ Supabase
2. ติดตั้ง packages และรันโปรเจกต์:
```bash
npm install
npm run dev
```
