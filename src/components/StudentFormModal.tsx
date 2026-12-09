import { useState, useEffect, useRef, type FormEvent, type ChangeEvent } from 'react'
import { X, Upload, Trash2 } from 'lucide-react'
import type { Student, StudentInput } from '../types/student'
import { compressImageToBlob } from '../lib/image'

interface StudentFormModalProps {
  isOpen: boolean
  editingStudent: Student | null
  submitting: boolean
  onClose: () => void
  onSubmit: (data: StudentInput) => Promise<void>
}

export function StudentFormModal({
  isOpen,
  editingStudent,
  submitting,
  onClose,
  onSubmit,
}: StudentFormModalProps) {
  const [sid, setSid] = useState('')
  const [sname, setSname] = useState('')
  const [phone, setPhone] = useState('')
  const [image, setImage] = useState<string | null>(null)
  const [imageBlob, setImageBlob] = useState<Blob | null>(null)
  const [previewUrl, setPreviewUrl] = useState<string | null>(null)
  const [imageSizeKB, setImageSizeKB] = useState<number | null>(null)
  const [compressing, setCompressing] = useState(false)
  const [error, setError] = useState('')
  const fileInputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (isOpen) {
      setSid(editingStudent?.sid ?? '')
      setSname(editingStudent?.sname ?? '')
      setPhone(editingStudent?.phone ?? '')
      setImage(editingStudent?.image ?? null)
      setImageBlob(null)
      setPreviewUrl(editingStudent?.image ?? null)
      setImageSizeKB(null)
      setError('')
      if (fileInputRef.current) fileInputRef.current.value = ''
    }
  }, [isOpen, editingStudent])

  useEffect(() => {
    return () => {
      if (previewUrl && previewUrl.startsWith('blob:')) {
        URL.revokeObjectURL(previewUrl)
      }
    }
  }, [previewUrl])

  if (!isOpen) return null

  const handleFileChange = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    setCompressing(true)
    setError('')
    try {
      const { blob, sizeKB } = await compressImageToBlob(file)
      if (previewUrl && previewUrl.startsWith('blob:')) {
        URL.revokeObjectURL(previewUrl)
      }
      setImageBlob(blob)
      setPreviewUrl(URL.createObjectURL(blob))
      setImageSizeKB(sizeKB)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'ไม่สามารถประมวลผลรูปภาพได้')
    } finally {
      setCompressing(false)
    }
  }

  const handleRemoveImage = () => {
    if (previewUrl && previewUrl.startsWith('blob:')) {
      URL.revokeObjectURL(previewUrl)
    }
    setImage(null)
    setImageBlob(null)
    setPreviewUrl(null)
    setImageSizeKB(null)
    if (fileInputRef.current) fileInputRef.current.value = ''
  }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    const trimmedSid = sid.trim()
    const trimmedName = sname.trim()
    const trimmedPhone = phone.trim()

    if (!/^[0-9]{11}$/.test(trimmedSid)) {
      setError('กรุณากรอกรหัสนักเรียน (SID) เป็นตัวเลข 11 หลัก เช่น 69319010002')
      return
    }

    if (!trimmedName) {
      setError('กรุณากรอกชื่อ-นามสกุลนักเรียน')
      return
    }

    if (trimmedPhone && !/^[0-9-\s+]{9,15}$/.test(trimmedPhone)) {
      setError('กรุณากรอกเบอร์โทรศัพท์ให้ถูกต้อง (ตัวเลข 9-15 หลัก)')
      return
    }

    setError('')
    await onSubmit({
      sid: trimmedSid,
      sname: trimmedName,
      phone: trimmedPhone,
      image,
      imageBlob,
    })
  }

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>{editingStudent ? 'แก้ไขข้อมูลนักเรียน' : 'เพิ่มนักเรียนใหม่'}</h2>
          <button type="button" className="btn-close" onClick={onClose} aria-label="ปิด">
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="modal-form">
          {error && <div className="form-error">{error}</div>}

          <div className="form-group">
            <label htmlFor="sid">
              รหัสนักเรียน (SID - 11 หลัก) <span className="required">*</span>
            </label>
            <input
              id="sid"
              type="text"
              inputMode="numeric"
              maxLength={11}
              value={sid}
              onChange={(e) => setSid(e.target.value.replace(/\D/g, '').slice(0, 11))}
              placeholder="เช่น 69319010002"
              autoFocus
              disabled={submitting}
            />
          </div>

          <div className="form-group">
            <label htmlFor="sname">
              ชื่อ-นามสกุล <span className="required">*</span>
            </label>
            <input
              id="sname"
              type="text"
              value={sname}
              onChange={(e) => setSname(e.target.value)}
              placeholder="เช่น นายสมชาย ใจดี"
              disabled={submitting}
            />
          </div>

          <div className="form-group">
            <label htmlFor="phone">เบอร์โทรศัพท์</label>
            <input
              id="phone"
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="เช่น 0981234567"
              disabled={submitting}
            />
          </div>

          <div className="form-group">
            <label htmlFor="image">รูปภาพนักเรียน (ย่อขนาดอัตโนมัติไม่เกิน 800 KB)</label>
            <div className="image-upload-box">
              {previewUrl ? (
                <div className="image-preview-row">
                  <img src={previewUrl} alt="ตัวอย่างรูปนักเรียน" className="image-preview" />
                  <div className="image-preview-meta">
                    <span className="image-size-text">
                      {imageSizeKB !== null
                        ? `ขนาดไฟล์พร้อมอัปโหลด: ${imageSizeKB} KB`
                        : 'รูปภาพจาก Supabase Storage'}
                    </span>
                    <div className="image-preview-actions">
                      <button
                        type="button"
                        className="btn btn-secondary btn-sm"
                        onClick={() => fileInputRef.current?.click()}
                        disabled={submitting || compressing}
                      >
                        <Upload size={14} />
                        <span>เปลี่ยนรูป</span>
                      </button>
                      <button
                        type="button"
                        className="btn-icon btn-delete"
                        onClick={handleRemoveImage}
                        disabled={submitting || compressing}
                      >
                        <Trash2 size={14} />
                        <span>ลบรูป</span>
                      </button>
                    </div>
                  </div>
                </div>
              ) : (
                <button
                  type="button"
                  className="upload-trigger"
                  onClick={() => fileInputRef.current?.click()}
                  disabled={submitting || compressing}
                >
                  <Upload size={18} />
                  <span>{compressing ? 'กำลังลดขนาดรูปภาพ...' : 'คลิกเพื่อเลือกรูปภาพ'}</span>
                </button>
              )}
              <input
                ref={fileInputRef}
                id="image"
                type="file"
                accept="image/*"
                onChange={handleFileChange}
                style={{ display: 'none' }}
                disabled={submitting || compressing}
              />
            </div>
          </div>

          <div className="modal-footer">
            <button
              type="button"
              className="btn btn-secondary"
              onClick={onClose}
              disabled={submitting || compressing}
            >
              ยกเลิก
            </button>
            <button
              type="submit"
              className="btn btn-primary"
              disabled={submitting || compressing}
            >
              {submitting ? 'กำลังบันทึก...' : editingStudent ? 'บันทึกการแก้ไข' : 'เพิ่มข้อมูล'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
