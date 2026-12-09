import { supabase } from './supabase'

const MAX_BYTES = 800 * 1024 // 800 KB
export const STUDENT_IMAGE_BUCKET = 'student-images'

function loadImage(file: File): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file)
    const img = new Image()
    img.onload = () => {
      URL.revokeObjectURL(url)
      resolve(img)
    }
    img.onerror = () => {
      URL.revokeObjectURL(url)
      reject(new Error('ไม่สามารถอ่านไฟล์รูปภาพได้'))
    }
    img.src = url
  })
}

function canvasToBlob(canvas: HTMLCanvasElement, quality: number): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (blob) resolve(blob)
        else reject(new Error('ไม่สามารถแปลงรูปภาพได้'))
      },
      'image/jpeg',
      quality,
    )
  })
}

/**
 * ลดขนาดและบีบอัดรูปภาพเป็น JPEG Blob ให้มีขนาดไม่เกิน 800 KB
 */
export async function compressImageToBlob(
  file: File,
  maxBytes: number = MAX_BYTES,
): Promise<{ blob: Blob; sizeKB: number }> {
  if (!file.type.startsWith('image/')) {
    throw new Error('กรุณาเลือกไฟล์รูปภาพเท่านั้น (JPG, PNG, WebP)')
  }

  const img = await loadImage(file)
  const canvas = document.createElement('canvas')
  const ctx = canvas.getContext('2d')
  if (!ctx) {
    throw new Error('เบราว์เซอร์ไม่รองรับการประมวลผลรูปภาพ (Canvas)')
  }

  let width = img.naturalWidth
  let height = img.naturalHeight

  const maxInitialDim = 1600
  if (width > maxInitialDim || height > maxInitialDim) {
    const ratio = Math.min(maxInitialDim / width, maxInitialDim / height)
    width = Math.round(width * ratio)
    height = Math.round(height * ratio)
  }

  let quality = 0.85
  let blob: Blob | null = null

  for (let attempt = 0; attempt < 12; attempt++) {
    canvas.width = Math.max(1, Math.round(width))
    canvas.height = Math.max(1, Math.round(height))

    ctx.fillStyle = '#ffffff'
    ctx.fillRect(0, 0, canvas.width, canvas.height)
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height)

    blob = await canvasToBlob(canvas, quality)
    if (blob.size <= maxBytes) {
      return {
        blob,
        sizeKB: Math.round((blob.size / 1024) * 10) / 10,
      }
    }

    if (quality > 0.45) {
      quality = Math.round((quality - 0.1) * 100) / 100
    } else {
      width *= 0.8
      height *= 0.8
      quality = 0.75
    }
  }

  if (!blob || blob.size > maxBytes) {
    throw new Error('ไม่สามารถลดขนาดรูปให้ต่ำกว่า 800 KB ได้ กรุณาเลือกรูปที่มีขนาดเล็กลง')
  }

  return {
    blob,
    sizeKB: Math.round((blob.size / 1024) * 10) / 10,
  }
}

/**
 * อัปโหลดรูปภาพไปยัง Supabase Storage และคืนค่า Public URL
 */
export async function uploadStudentImage(blob: Blob, sid: string): Promise<string> {
  const filePath = `${sid}-${Date.now()}.jpg`

  const { error } = await supabase.storage.from(STUDENT_IMAGE_BUCKET).upload(filePath, blob, {
    contentType: 'image/jpeg',
    upsert: false,
  })

  if (error) {
    throw new Error(`อัปโหลดรูปภาพไม่สำเร็จ: ${error.message}`)
  }

  const { data } = supabase.storage.from(STUDENT_IMAGE_BUCKET).getPublicUrl(filePath)
  return data.publicUrl
}

/**
 * ลบไฟล์รูปภาพเดิมออกจาก Supabase Storage (กรณีเป็น URL ของ bucket student-images)
 */
export async function deleteStudentImageByUrl(imageUrl: string | null): Promise<void> {
  if (!imageUrl) return
  const marker = `/storage/v1/object/public/${STUDENT_IMAGE_BUCKET}/`
  const idx = imageUrl.indexOf(marker)
  if (idx === -1) return

  const filePath = decodeURIComponent(imageUrl.slice(idx + marker.length))
  if (!filePath) return

  await supabase.storage.from(STUDENT_IMAGE_BUCKET).remove([filePath])
}
