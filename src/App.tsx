import { useState, useEffect, useCallback, useMemo } from 'react'
import type { Session } from '@supabase/supabase-js'
import {
  Plus,
  Search,
  RefreshCw,
  GraduationCap,
  CheckCircle2,
  AlertCircle,
  LogOut,
} from 'lucide-react'
import { supabase } from './lib/supabase'
import { printStudentCard } from './lib/printCard'
import { uploadStudentImage, deleteStudentImageByUrl } from './lib/image'
import type { Student, StudentInput } from './types/student'
import { StudentTable } from './components/StudentTable'
import { StudentFormModal } from './components/StudentFormModal'
import { AuthForm } from './components/AuthForm'

interface Toast {
  type: 'success' | 'error'
  message: string
}

export default function App() {
  const [session, setSession] = useState<Session | null>(null)
  const [authLoading, setAuthLoading] = useState(true)
  const [students, setStudents] = useState<Student[]>([])
  const [loading, setLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState('')
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [editingStudent, setEditingStudent] = useState<Student | null>(null)
  const [submitting, setSubmitting] = useState(false)
  const [toast, setToast] = useState<Toast | null>(null)

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session: currentSession } }) => {
      setSession(currentSession)
      setAuthLoading(false)
    })

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession)
      setAuthLoading(false)
    })

    return () => subscription.unsubscribe()
  }, [])

  const showToast = useCallback((type: 'success' | 'error', message: string) => {
    setToast({ type, message })
    setTimeout(() => {
      setToast((prev) => (prev?.message === message ? null : prev))
    }, 3500)
  }, [])

  const fetchStudents = useCallback(async () => {
    if (!session) return
    setLoading(true)
    const { data, error } = await supabase
      .from('student')
      .select('*')
      .order('id', { ascending: true })

    if (error) {
      showToast('error', `โหลดข้อมูลไม่สำเร็จ: ${error.message}`)
    } else {
      setStudents(data ?? [])
    }
    setLoading(false)
  }, [session, showToast])

  useEffect(() => {
    if (session) {
      fetchStudents()
    } else {
      setStudents([])
    }
  }, [session, fetchStudents])

  const handleLogout = async () => {
    await supabase.auth.signOut()
    showToast('success', 'ออกจากระบบเรียบร้อยแล้ว')
  }

  const filteredStudents = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    if (!q) return students
    return students.filter(
      (s) =>
        (s.sid ?? '').toLowerCase().includes(q) ||
        s.sname.toLowerCase().includes(q) ||
        (s.phone ?? '').toLowerCase().includes(q) ||
        String(s.id).includes(q),
    )
  }, [students, searchQuery])

  const handleOpenCreate = () => {
    setEditingStudent(null)
    setIsModalOpen(true)
  }

  const handleOpenEdit = (student: Student) => {
    setEditingStudent(student)
    setIsModalOpen(true)
  }

  const handleSubmit = async (input: StudentInput) => {
    setSubmitting(true)
    try {
      let finalImageUrl = input.image
      const previousImageUrl = editingStudent?.image ?? null

      if (input.imageBlob) {
        finalImageUrl = await uploadStudentImage(input.imageBlob, input.sid)
      }

      if (editingStudent) {
        const { error } = await supabase
          .from('student')
          .update({
            sid: input.sid,
            sname: input.sname,
            phone: input.phone || null,
            image: finalImageUrl,
          })
          .eq('id', editingStudent.id)

        if (error) throw error

        if (previousImageUrl && previousImageUrl !== finalImageUrl) {
          await deleteStudentImageByUrl(previousImageUrl)
        }

        showToast('success', `แก้ไขข้อมูล "${input.sname}" เรียบร้อยแล้ว`)
      } else {
        const { error } = await supabase
          .from('student')
          .insert([
            {
              sid: input.sid,
              sname: input.sname,
              phone: input.phone || null,
              image: finalImageUrl,
            },
          ])

        if (error) throw error
        showToast('success', `เพิ่มนักเรียน "${input.sname}" เรียบร้อยแล้ว`)
      }

      setIsModalOpen(false)
      await fetchStudents()
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'เกิดข้อผิดพลาดที่ไม่ทราบสาเหตุ'
      showToast('error', `บันทึกไม่สำเร็จ: ${msg}`)
    } finally {
      setSubmitting(false)
    }
  }

  const handleDelete = async (student: Student) => {
    const confirmed = window.confirm(`ต้องการลบข้อมูล "${student.sname}" (ID: #${student.id}) ใช่หรือไม่?`)
    if (!confirmed) return

    const { error } = await supabase.from('student').delete().eq('id', student.id)
    if (error) {
      showToast('error', `ลบข้อมูลไม่สำเร็จ: ${error.message}`)
    } else {
      await deleteStudentImageByUrl(student.image)
      showToast('success', `ลบข้อมูล "${student.sname}" เรียบร้อยแล้ว`)
      await fetchStudents()
    }
  }

  if (authLoading) {
    return (
      <div className="auth-page">
        <div className="state-box">
          <div className="spinner" />
          <p>กำลังตรวจสอบสิทธิ์การใช้งาน...</p>
        </div>
      </div>
    )
  }

  if (!session) {
    return <AuthForm />
  }

  return (
    <div className="app-container">
      <header className="app-header">
        <div className="brand">
          <div className="brand-icon">
            <GraduationCap size={26} />
          </div>
          <div>
            <h1>ระบบจัดการข้อมูลนักเรียน</h1>
            <p className="subtitle">เชื่อมต่อฐานข้อมูล Supabase (ตาราง public.student)</p>
          </div>
        </div>
        <div className="header-actions">
          <span className="user-pill" title={session.user.email}>
            {session.user.email}
          </span>
          <button type="button" className="btn btn-primary" onClick={handleOpenCreate}>
            <Plus size={18} />
            <span>เพิ่มนักเรียน</span>
          </button>
          <button
            type="button"
            className="btn btn-secondary"
            onClick={handleLogout}
            title="ออกจากระบบ"
          >
            <LogOut size={16} />
            <span>ออกจากระบบ</span>
          </button>
        </div>
      </header>

      <main className="card">
        <div className="toolbar">
          <div className="search-box">
            <Search size={18} className="search-icon" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="ค้นหาด้วยรหัสนักเรียน (SID), ชื่อ, เบอร์โทรศัพท์..."
            />
          </div>
          <div className="toolbar-right">
            <span className="count-badge">ทั้งหมด {filteredStudents.length} รายการ</span>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={fetchStudents}
              disabled={loading}
              title="รีเฟรชข้อมูล"
            >
              <RefreshCw size={16} className={loading ? 'spin' : ''} />
              <span>รีเฟรช</span>
            </button>
          </div>
        </div>

        <StudentTable
          students={filteredStudents}
          loading={loading}
          onEdit={handleOpenEdit}
          onDelete={handleDelete}
          onPrint={printStudentCard}
        />
      </main>

      <StudentFormModal
        isOpen={isModalOpen}
        editingStudent={editingStudent}
        submitting={submitting}
        onClose={() => setIsModalOpen(false)}
        onSubmit={handleSubmit}
      />

      {toast && (
        <div className={`toast toast-${toast.type}`} role="status">
          {toast.type === 'success' ? <CheckCircle2 size={18} /> : <AlertCircle size={18} />}
          <span>{toast.message}</span>
        </div>
      )}
    </div>
  )
}
