import type { Student } from '../types/student'

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
}

function formatPhone(phone: string | null): string {
  if (!phone) return '-'
  const digits = phone.replace(/\D/g, '')
  if (digits.length === 10) {
    return `${digits.slice(0, 3)}-${digits.slice(3, 6)}-${digits.slice(6)}`
  }
  return phone
}

export function printStudentCard(student: Student): void {
  const sid = escapeHtml(student.sid || '-')
  const sname = escapeHtml(student.sname)
  const phone = escapeHtml(formatPhone(student.phone))

  const photoHtml = student.image
    ? `<img src="${student.image}" alt="${sname}" class="photo" />`
    : `<div class="photo-placeholder">
         <svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="#94a3b8" stroke-width="1.8">
           <circle cx="12" cy="8" r="4"/>
           <path d="M4 20c0-4 3.6-7 8-7s8 3 8 7"/>
         </svg>
         <span>ไม่มีรูปภาพ</span>
       </div>`

  const html = `<!doctype html>
<html lang="th">
<head>
  <meta charset="UTF-8" />
  <title>บัตรนักเรียน - ${sname}</title>
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Noto+Sans+Thai:wght@400;500;600;700&display=swap" rel="stylesheet" />
  <style>
    @page {
      size: 85.6mm 53.98mm;
      margin: 0;
    }

    * {
      box-sizing: border-box;
      margin: 0;
      padding: 0;
      -webkit-print-color-adjust: exact !important;
      print-color-adjust: exact !important;
    }

    html, body {
      width: 85.6mm;
      height: 53.98mm;
      font-family: 'Noto Sans Thai', 'Segoe UI', Tahoma, sans-serif;
      background: #ffffff;
      overflow: hidden;
    }

    .card {
      position: relative;
      width: 85.6mm;
      height: 53.98mm;
      background: #ffffff;
      border-radius: 3.18mm;
      overflow: hidden;
      display: flex;
      flex-direction: column;
      border: 0.25mm solid #cbd5e1;
    }

    .header {
      background: linear-gradient(135deg, #1e3a8a 0%, #1d4ed8 60%, #2563eb 100%);
      color: #ffffff;
      padding: 2.6mm 3.8mm;
      display: flex;
      align-items: center;
      gap: 2.4mm;
      flex-shrink: 0;
    }

    .emblem {
      width: 7.2mm;
      height: 7.2mm;
      border-radius: 50%;
      background: rgba(255, 255, 255, 0.18);
      border: 0.35mm solid rgba(255, 255, 255, 0.75);
      display: flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
    }

    .header-text {
      display: flex;
      flex-direction: column;
      line-height: 1.15;
    }

    .college-name {
      font-size: 10.5pt;
      font-weight: 700;
      letter-spacing: 0.1px;
    }

    .card-type {
      font-size: 6.5pt;
      font-weight: 500;
      opacity: 0.9;
      margin-top: 0.4mm;
    }

    .body {
      flex: 1;
      display: flex;
      align-items: center;
      gap: 3.6mm;
      padding: 2.8mm 3.8mm 3.6mm;
      position: relative;
      z-index: 2;
    }

    .photo-frame {
      width: 22mm;
      height: 28mm;
      border-radius: 2mm;
      border: 0.5mm solid #2563eb;
      overflow: hidden;
      background: #eff6ff;
      flex-shrink: 0;
      display: flex;
      align-items: center;
      justify-content: center;
    }

    .photo {
      width: 100%;
      height: 100%;
      object-fit: cover;
      display: block;
    }

    .photo-placeholder {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      gap: 1mm;
      color: #94a3b8;
      font-size: 6pt;
    }

    .info {
      flex: 1;
      min-width: 0;
      display: flex;
      flex-direction: column;
      gap: 2mm;
    }

    .field {
      display: flex;
      flex-direction: column;
      line-height: 1.2;
    }

    .label {
      font-size: 6pt;
      font-weight: 600;
      color: #2563eb;
    }

    .value {
      font-size: 8.5pt;
      font-weight: 700;
      color: #0f172a;
      word-break: break-word;
    }

    .value.sid {
      font-size: 9pt;
      letter-spacing: 0.3px;
      color: #1e3a8a;
    }

    .footer-wave {
      position: absolute;
      left: 0;
      right: 0;
      bottom: 0;
      height: 3.4mm;
      background: linear-gradient(90deg, #1e3a8a 0%, #2563eb 55%, #60a5fa 100%);
      z-index: 1;
    }

    .bg-accent {
      position: absolute;
      right: -8mm;
      bottom: -6mm;
      width: 34mm;
      height: 24mm;
      border-radius: 50%;
      background: rgba(37, 99, 235, 0.06);
      z-index: 0;
    }
  </style>
</head>
<body>
  <div class="card">
    <div class="header">
      <div class="emblem">
        <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="#ffffff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <path d="M22 10v6M2 10l10-5 10 5-10 5z"/>
          <path d="M6 12v5c3 3 9 3 12 0v-5"/>
        </svg>
      </div>
      <div class="header-text">
        <span class="college-name">วิทยาลัยเทคนิคระยอง</span>
        <span class="card-type">บัตรประจำตัวนักเรียน • STUDENT ID CARD</span>
      </div>
    </div>

    <div class="body">
      <div class="photo-frame">
        ${photoHtml}
      </div>
      <div class="info">
        <div class="field">
          <span class="label">รหัสนักเรียน</span>
          <span class="value sid">${sid}</span>
        </div>
        <div class="field">
          <span class="label">ชื่อ-สกุล</span>
          <span class="value">${sname}</span>
        </div>
        <div class="field">
          <span class="label">เบอร์โทรศัพท์</span>
          <span class="value">${phone}</span>
        </div>
      </div>
    </div>

    <div class="bg-accent"></div>
    <div class="footer-wave"></div>
  </div>
</body>
</html>`

  const iframe = document.createElement('iframe')
  iframe.style.position = 'fixed'
  iframe.style.right = '0'
  iframe.style.bottom = '0'
  iframe.style.width = '0'
  iframe.style.height = '0'
  iframe.style.border = '0'
  document.body.appendChild(iframe)

  const doc = iframe.contentWindow?.document
  if (!doc) {
    document.body.removeChild(iframe)
    return
  }

  doc.open()
  doc.write(html)
  doc.close()

  const triggerPrint = () => {
    iframe.contentWindow?.focus()
    iframe.contentWindow?.print()
    setTimeout(() => {
      if (iframe.parentNode) {
        iframe.parentNode.removeChild(iframe)
      }
    }, 1000)
  }

  // รอให้รูปและฟอนต์โหลดก่อนสั่งพิมพ์
  iframe.onload = () => {
    setTimeout(triggerPrint, 250)
  }
}
