// คิวทีละงานในหน่วยความจำ ใช้กับงานที่กิน RAM มาก (เครื่องมี 2 GB)
const MAX_PENDING = 6 // กำลังทำ 1 และรออีก 5

let tail: Promise<unknown> = Promise.resolve()
let pending = 0
const owners = new Set<string>()

export class QueueRefused extends Error {
  constructor(public reason: 'full' | 'duplicate') { super(reason) }
}

export function enqueue<T>(owner: string, job: () => Promise<T>): Promise<T> {
  // คนเดียวถือได้ทีละงาน กดซ้ำรัว ๆ จะไม่ไปแย่งคิวคนอื่น
  if (owners.has(owner)) return Promise.reject(new QueueRefused('duplicate'))
  if (pending >= MAX_PENDING) return Promise.reject(new QueueRefused('full'))
  pending++
  owners.add(owner)
  const run = tail.then(job)
  tail = run.catch(() => {})
  return run.finally(() => {
    pending--
    owners.delete(owner)
  })
}
