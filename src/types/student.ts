export interface Student {
  id: number
  sid: string | null
  sname: string
  phone: string | null
  image: string | null
  created_at: string
}

export interface StudentInput {
  sid: string
  sname: string
  phone: string
  image: string | null
  imageBlob?: Blob | null
}
