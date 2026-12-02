# Christmas Tree 3D

เว็บไซต์ต้นคริสต์มาสสามมิติแบบลากหมุนได้ สร้างด้วย Three.js

## วิธีเปิดดูในเครื่อง
1. แตกไฟล์ ZIP
2. เปิดโฟลเดอร์ `christmas-tree-3d`
3. แนะนำให้เปิดผ่าน Live Server ใน VS Code เพราะโปรเจกต์ใช้ JavaScript modules
4. หรือใช้ Python ในโฟลเดอร์โปรเจกต์: `python -m http.server 8000`
5. เปิด `http://localhost:8000`

## วิธีนำขึ้น GitHub Pages
1. สร้าง repository ใหม่ หรือเปิด repository เว็บไซต์เดิม
2. อัปโหลด `index.html`, `style.css`, `script.js` ไว้ใน root ของ repository
3. ไปที่ **Settings → Pages**
4. เลือก **Deploy from a branch**
5. เลือก branch `main` และ folder `/ (root)` แล้วกด Save

## การควบคุม
- ลากเมาส์หรือนิ้วบนพื้นที่ต้นไม้เพื่อหมุน
- ปุ่ม “มุมมองเริ่มต้น” เพื่อกลับไปมุมแรก
- ปุ่ม “เปิดไฟประดับ” เพื่อสลับไฟบนต้นไม้

หมายเหตุ: Three.js โหลดจาก jsDelivr CDN ดังนั้นตอนเปิดเว็บไซต์ต้องเชื่อมต่ออินเทอร์เน็ต
