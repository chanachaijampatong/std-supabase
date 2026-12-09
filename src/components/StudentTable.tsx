import { Pencil, Trash2, Printer, Phone, Calendar, Users, User } from 'lucide-react'
import type { Student } from '../types/student'

interface StudentTableProps {
  students: Student[]
  loading: boolean
  onEdit: (student: Student) => void
  onDelete: (student: Student) => void
  onPrint: (student: Student) => void
}

function formatDate(isoString: string): string {
  try {
    return new Intl.DateTimeFormat('th-TH', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).format(new Date(isoString))
  } catch {
    return isoString
  }
}

export function StudentTable({ students, loading, onEdit, onDelete, onPrint }: StudentTableProps) {
  if (loading) {
    return (
      <div className="state-box">
        <div className="spinner" />
        <p>กำลังโหลดข้อมูลนักเรียน...</p>
      </div>
    )
  }

  if (students.length === 0) {
    return (
      <div className="state-box">
        <Users size={40} className="empty-icon" />
        <p className="empty-title">ไม่พบข้อมูลนักเรียน</p>
        <p className="empty-sub">ลองเปลี่ยนคำค้นหา หรือกดปุ่ม "เพิ่มนักเรียน" เพื่อเพิ่มข้อมูลใหม่</p>
      </div>
    )
  }

  return (
    <div className="table-wrapper">
      <table className="student-table">
        <thead>
          <tr>
            <th style={{ width: '72px' }}>ID</th>
            <th style={{ width: '72px' }}>รูปภาพ</th>
            <th>รหัสนักเรียน (SID)</th>
            <th>ชื่อ-นามสกุล</th>
            <th>เบอร์โทรศัพท์</th>
            <th>วันที่สร้าง</th>
            <th style={{ width: '210px', textAlign: 'right' }}>จัดการ</th>
          </tr>
        </thead>
        <tbody>
          {students.map((student) => (
            <tr key={student.id}>
              <td>
                <span className="id-badge">#{student.id}</span>
              </td>
              <td>
                {student.image ? (
                  <img src={student.image} alt={student.sname} className="avatar-thumb" />
                ) : (
                  <div className="avatar-placeholder" title="ไม่มีรูปภาพ">
                    <User size={18} />
                  </div>
                )}
              </td>
              <td>
                <span className="sid-text">{student.sid || '-'}</span>
              </td>
              <td className="student-name">{student.sname}</td>
              <td>
                <span className="cell-inline">
                  <Phone size={14} className="muted-icon" />
                  {student.phone || '-'}
                </span>
              </td>
              <td className="date-cell">
                <span className="cell-inline">
                  <Calendar size={14} className="muted-icon" />
                  {formatDate(student.created_at)}
                </span>
              </td>
              <td>
                <div className="action-buttons">
                  <button
                    type="button"
                    className="btn-icon btn-edit"
                    onClick={() => onEdit(student)}
                    title="แก้ไข"
                  >
                    <Pencil size={15} />
                    <span>แก้ไข</span>
                  </button>
                  <button
                    type="button"
                    className="btn-icon btn-delete"
                    onClick={() => onDelete(student)}
                    title="ลบ"
                  >
                    <Trash2 size={15} />
                    <span>ลบ</span>
                  </button>
                  <button
                    type="button"
                    className="btn-icon btn-print"
                    onClick={() => onPrint(student)}
                    title="พิมพ์บัตรนักเรียน"
                  >
                    <Printer size={15} />
                    <span>พิมพ์</span>
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
