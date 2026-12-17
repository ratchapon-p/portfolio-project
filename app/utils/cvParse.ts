/**
 * แยกข้อความจาก CV เป็นหมวดข้อมูลด้วยกฎง่าย ๆ (ไม่ใช้ AI)
 * ผลลัพธ์เป็นแค่ข้อเสนอ ผู้ใช้ต้องตรวจและแก้ก่อนบันทึกเสมอ
 *
 * ไฟล์นี้ไม่พึ่ง Nuxt หรือ browser จึงทดสอบด้วย node ได้ตรง ๆ
 */
import type { SectionKey } from '../../shared/sections'

export interface CvLine {
  text: string
  /** ขนาดตัวอักษร ตำแหน่งซ้ายและขวา มีเมื่ออ่านจาก PDF */
  size?: number
  x?: number
  right?: number
  page?: number
  /** ขึ้นคอลัมน์ใหม่ หมวดก่อนหน้าไม่ต่อเนื่องมาถึงบรรทัดนี้ */
  columnStart?: boolean
}

export interface ParsedCv {
  profile: Record<string, string>
  sections: Record<SectionKey, Record<string, string>[]>
}

type Heading = SectionKey | 'summary' | 'contact' | 'other'

const HEADINGS: Record<Heading, string[]> = {
  summary: ['summary', 'profile', 'profile summary', 'professional summary', 'career summary', 'about', 'about me', 'objective', 'career objective', 'แนะนำตัว', 'เกี่ยวกับฉัน', 'เกี่ยวกับ', 'ประวัติย่อ', 'โปรไฟล์', 'ข้อมูลโดยสรุป', 'จุดมุ่งหมาย'],
  experiences: ['experience', 'experiences', 'work experience', 'work experiences', 'professional experience', 'employment', 'employment history', 'work history', 'internship', 'internships', 'internship experience', 'ประสบการณ์', 'ประสบการณ์ทำงาน', 'ประสบการณ์การทำงาน', 'ประวัติการทำงาน', 'ฝึกงาน', 'ประสบการณ์ฝึกงาน'],
  educations: ['education', 'educations', 'educational background', 'academic background', 'การศึกษา', 'ประวัติการศึกษา'],
  projects: ['project', 'projects', 'personal projects', 'selected projects', 'key projects', 'portfolio', 'ผลงาน', 'โปรเจกต์', 'โครงการ'],
  skills: ['skill', 'skills', 'technical skills', 'key skills', 'core skills', 'hard skills', 'soft skills', 'skills and tools', 'skills and abilities', 'ทักษะ', 'ความสามารถ', 'ความสามารถพิเศษ', 'ทักษะและความสามารถ'],
  languages: ['language', 'languages', 'language skills', 'ภาษา', 'ทักษะภาษา', 'ทักษะด้านภาษา', 'ความสามารถทางภาษา'],
  certificates: ['certificate', 'certificates', 'certification', 'certifications', 'licenses', 'licenses and certifications', 'courses', 'training', 'ใบรับรอง', 'ประกาศนียบัตร', 'การอบรม', 'ฝึกอบรม'],
  awards: ['award', 'awards', 'honors', 'honours', 'achievements', 'activities', 'awards and activities', 'honors and awards', 'extracurricular activities', 'รางวัล', 'กิจกรรม', 'รางวัลและกิจกรรม', 'ความสำเร็จ'],
  contact: ['contact', 'contacts', 'contact information', 'ติดต่อ', 'ข้อมูลติดต่อ'],
  other: ['references', 'interests', 'hobbies', 'บุคคลอ้างอิง', 'งานอดิเรก', 'ความสนใจ'],
}

export function headingOf(text: string): Heading | null {
  const key = text.toLowerCase().replace(/&/g, 'and').replace(/[:：_|•\-–—]+/g, ' ').replace(/\s+/g, ' ').trim()
  if (!key || key.length > 40) return null
  return (Object.keys(HEADINGS) as Heading[]).find(h => HEADINGS[h].includes(key)) ?? null
}

/** ตัวอักษรไทยที่ดึงจาก PDF มักเพี้ยน: ฟอนต์เก่าใช้รหัสส่วนตัว และสระกับวรรณยุกต์แยกห่างกัน */
export function normalizeText(text: string) {
  const pua = 'ฎฏิีึื่้๊๋์่้๊๋์ญฐั็่้๊๋์'
  return text
    .normalize('NFC')
    // ตัวอักษรที่ฟอนต์ไม่ได้บอกรหัสไว้มาเป็น NUL
    .replace(/\u0000/g, '')
    .replace(/[\uF700-\uF71A]/g, c => pua[c.charCodeAt(0) - 0xF700] ?? c)
    .replace(/\u0E4D\s*([\u0E48-\u0E4B]?)\s*\u0E32/g, '$1\u0E33')
    .replace(/[ \t]+([\u0E31\u0E33-\u0E3A\u0E47-\u0E4E])/g, '$1')
    .replace(/[\u00A0\t]/g, ' ')
}

// ---------- วันที่ ----------

const MONTHS_EN = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec']
const MONTHS_TH = ['มกราคม', 'กุมภาพันธ์', 'มีนาคม', 'เมษายน', 'พฤษภาคม', 'มิถุนายน', 'กรกฎาคม', 'สิงหาคม', 'กันยายน', 'ตุลาคม', 'พฤศจิกายน', 'ธันวาคม']
const MONTHS_TH_SHORT = ['ม.ค.', 'ก.พ.', 'มี.ค.', 'เม.ย.', 'พ.ค.', 'มิ.ย.', 'ก.ค.', 'ส.ค.', 'ก.ย.', 'ต.ค.', 'พ.ย.', 'ธ.ค.']

const MONTH = `(?:(?:jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\\.?|${[...MONTHS_TH, ...MONTHS_TH_SHORT].map(m => m.replace(/\./g, '\\.?')).join('|')})`
const YEAR = `(?:19\\d\\d|20\\d\\d|2[45]\\d\\d)`
const DATE = `(?:(?:\\d{1,2}\\s+)?${MONTH}\\s*,?\\s*|(?:0?[1-9]|1[0-2])\\s*[/.]\\s*)?(?<!\\d)${YEAR}(?!\\d)`
// ไม้หันอากาศมักหายตอนดึงข้อความจาก PDF จึงยอมให้เป็นช่องว่างได้
const NOW = `(?:present|current|now|today|ป[\\u0E31\\s]{0,2}จจุบัน)`
const RANGE = new RegExp(`(${DATE})\\s*(?:-|–|—|~|to\\b|ถึง)\\s*(${DATE}|${NOW})`, 'i')
const SINGLE_AT_END = new RegExp(`(${DATE})\\s*\\)?\\s*$`, 'i')
const DURATION = /\(\s*(?:\d+\+?\s*(?:years?|yrs?|months?|mos?|ปี|เดือน)\s*,?\s*)+\)/gi

/** คืนค่าเป็น 2024-05 หรือ 2024 ตามรูปแบบที่ฟอร์มรับ ปี พ.ศ. แปลงเป็น ค.ศ. */
export function toMonth(value: string) {
  const year = Number(value.match(new RegExp(`${YEAR}(?!\\d)`))?.[0])
  if (!year) return ''
  const lower = value.toLowerCase()
  const plain = lower.replace(/\./g, '')
  let month = MONTHS_TH.findIndex(m => lower.includes(m))
  if (month < 0) month = MONTHS_TH_SHORT.findIndex(m => plain.includes(m.replace(/\./g, '')))
  if (month < 0) month = MONTHS_EN.findIndex(m => new RegExp(`\\b${m}`).test(lower))
  if (month < 0) month = Number(lower.match(/(\d{1,2})\s*[/.]/)?.[1] ?? 0) - 1
  const ce = year >= 2400 ? year - 543 : year
  return month >= 0 && month < 12 ? `${ce}-${String(month + 1).padStart(2, '0')}` : String(ce)
}

interface Period { start: string, end: string, rest: string }

/** ดึงช่วงเวลาออกจากบรรทัด คืนข้อความส่วนที่เหลือมาด้วย */
function takePeriod(text: string): Period | null {
  const clean = text.replace(DURATION, ' ')
  const range = RANGE.exec(clean)
  if (range) {
    const end = new RegExp(`^${NOW}$`, 'i').test(range[2]!) ? '' : toMonth(range[2]!)
    return { start: toMonth(range[1]!), end, rest: tidy(clean.replace(range[0], '   ')) }
  }
  const single = SINGLE_AT_END.exec(clean)
  if (single) {
    const date = toMonth(single[1]!)
    return { start: date, end: date, rest: tidy(clean.slice(0, single.index)) }
  }
  return null
}

const tidy = (text: string) => text.replace(/\(\s*\)/g, ' ').replace(/^[\s,|·\-–—(]+|[\s,|·\-–—(]+$/g, '').trim()

// ---------- บรรทัด ----------

const BULLET = /^\s*(?:[•●▪■◦‣∙·▸►➢➤✓❖\uF0B7\uF0A7]|[-*–](?=\s))\s*/

interface Line extends CvLine {
  bullet: boolean
  indented: boolean
  full: boolean
}

function prepare(lines: CvLine[]) {
  return lines.map((line) => {
    const text = normalizeText(line.text).trim()
    return { ...line, text: text.replace(BULLET, '').trim(), bullet: BULLET.test(text), indented: false, full: false } as Line
  }).filter(line => line.text)
}

/** หมายเหตุว่าบรรทัดไหนเยื้องเข้าไป หรือยาวเต็มความกว้าง เทียบกับบรรทัดอื่นในหมวดเดียวกัน */
function measure(block: Line[]) {
  const left = Math.min(...block.map(l => l.x ?? 0))
  const right = Math.max(...block.map(l => l.right ?? 0))
  for (const line of block) {
    line.indented = (line.x ?? 0) - left > 6
    line.full = right > 0 && (line.right ?? 0) - left > (right - left) * 0.85
  }
}

/** รวมบรรทัดเนื้อหาที่ถูกตัดขึ้นบรรทัดใหม่กลับเป็นข้อเดียว */
function paragraphs(lines: Line[]) {
  const marked = lines.some(l => l.bullet)
  const out: string[] = []
  let previous: Line | undefined
  for (const line of lines) {
    const continues = previous && !line.bullet && (marked
      // มีสัญลักษณ์หัวข้อ: บรรทัดที่ไม่มีสัญลักษณ์คือส่วนต่อของข้อก่อนหน้า
      ? line.indented || /^[a-z(]/.test(line.text)
      : /^[a-z(]/.test(line.text) || (previous.full && !/[.!?:]$/.test(previous.text)))
    if (continues) out[out.length - 1] += ` ${line.text}`
    else out.push(line.text)
    previous = line
  }
  return out.map(unwrap)
}

/** จัดช่องว่าง และต่อคำที่ถูกตัดด้วยขีดตอนขึ้นบรรทัดใหม่ */
const unwrap = (text: string) => text.replace(/\s+/g, ' ').replace(/(\p{L})- (?=\p{Lu})/gu, '$1-').trim()

// ---------- ประสบการณ์และการศึกษา ----------

const ROLE = /developer|engineer|manager|analyst|designer|intern(ship)?\b|officer|consultant|\blead\b|architect|specialist|assistant|director|administrator|programmer|supervisor|teacher|accountant|นักพัฒนา|วิศวกร|ผู้จัดการ|นักวิเคราะห์|เจ้าหน้าที่|ฝึกงาน|หัวหน้า|ที่ปรึกษา|นักออกแบบ|พนักงาน|ผู้ช่วย/i
const ORGANIZATION = /\bco\b\.?|\bltd\b|\binc\b|\bllc\b|\bplc\b|company|corporation|\bcorp\b|group|bank|agency|studio|solutions|technolog|university|institute|บริษัท|จำกัด|ห้างหุ้นส่วน|ธนาคาร|สำนักงาน|โรงพยาบาล|มหาวิทยาลัย|กระทรวง|กรม/i
const SCHOOL = /university|college|school|institute|academy|มหาวิทยาลัย|วิทยาลัย|โรงเรียน|สถาบัน/i
const DEGREE = /bachelor|master|doctor|ph\.?d|diploma|certificate|\bb\.?\s?(sc|eng|a|ba)\b|\bm\.?\s?(sc|eng|a|ba)\b|high school|ปริญญา|ปวช|ปวส|มัธยม|บัณฑิต|คณะ|สาขา/i
const LOCATION = /^(?:[\p{L}\p{M} .]+,\s*)?(?:bangkok|thailand|nonthaburi|chiang mai|remote|hybrid|กรุงเทพ(?:มหานคร|ฯ)?|ประเทศไทย|นนทบุรี|เชียงใหม่)$/iu
// ในวงเล็บตัดทั้งวงเล็บ นอกวงเล็บตัดเฉพาะคำว่าเกรดกับตัวเลข
const GPA = /\(\s*[^()]{0,30}?(?:GPAX?|เกรดเฉลี่ย(?:สะสม)?)\s*[:.]?\s*([0-4][.]\d{1,2})[^()]{0,15}\)|(?:GPAX?|เกรดเฉลี่ย(?:สะสม)?)\s*[:.]?\s*([0-4][.]\d{1,2})/i

/** แยกหัวรายการ เช่น "Developer at Acme" หรือ "Acme | Developer" เป็นชิ้น ๆ */
function headerParts(texts: string[]) {
  return texts.flatMap(text => text.split(/\s{3,}|\s+(?:\||—|–|-|·|@|at)\s+/i)).map(tidy).filter(Boolean)
}

/** "Acme Co., Ltd., Bangkok" → ชื่อบริษัทกับที่อยู่ โดยไม่ตัดที่จุลภาคในชื่อบริษัท */
function splitLocation(text: string): [string, string] {
  const at = text.lastIndexOf(', ')
  if (at > 0 && LOCATION.test(text.slice(at + 2))) return [text.slice(0, at), text.slice(at + 2)]
  return [text, '']
}

interface Entry { header: string[], body: Line[], period: Period | null }

/**
 * แบ่งหมวดเป็นรายการ โดยยึดบรรทัดที่มีช่วงเวลาเป็นหลัก
 * บรรทัดหัวอาจอยู่ก่อน อยู่บรรทัดเดียวกัน หรืออยู่หลังช่วงเวลา
 */
function entries(block: Line[], isHeader: (line: Line) => boolean): Entry[] {
  const dated = block.map((line, i) => ({ i, period: line.bullet ? null : takePeriod(line.text) }))
    .filter(d => d.period && (RANGE.test(block[d.i]!.text.replace(DURATION, ' ')) || block[d.i]!.text.length < 90))
  const short = (line: Line) => !line.bullet && !line.indented && line.text.length < 90 && !/[.!?]$/.test(line.text.replace(/(?:Ltd|Inc|Co)\.$/i, ''))

  // ไม่มีช่วงเวลาเลย: เริ่มรายการใหม่เมื่อเจอบรรทัดที่ดูเป็นหัวรายการ
  if (!dated.length) {
    const out: Entry[] = []
    for (const line of block) {
      const last = out.at(-1)
      if (short(line) && (!last || last.body.length || isHeader(line))) out.push({ header: [line.text], body: [], period: null })
      else if (last) (short(line) && last.header.length < 2 && !last.body.length ? last.header.push(line.text) : last.body.push(line))
    }
    return out
  }

  // หาบรรทัดแรกของแต่ละรายการ: บรรทัดหัวสั้น ๆ ที่อยู่ก่อนช่วงเวลา (ไม่เกิน 2 บรรทัด)
  const starts = dated.map(({ i, period }, n) => {
    const floor = n ? dated[n - 1]!.i + 1 : 0
    const wanted = period!.rest ? 0 : 2
    let start = i
    while (start > floor && i - start < wanted && short(block[start - 1]!)) start--
    // บรรทัดเดียวกับช่วงเวลามีหัวอยู่แล้ว แต่ไม่มีอะไรตามหลัง แปลว่าอีกครึ่งอยู่บรรทัดก่อน
    const next = block[i + 1]
    if (period!.rest && (!next || next.bullet || next.indented || dated[n + 1]?.i === i + 1) && start > floor && short(block[start - 1]!)) start--
    return start
  })

  return dated.map(({ i, period }, n) => {
    const end = starts[n + 1] ?? block.length
    const header = [...block.slice(starts[n]!, i).map(l => l.text), ...(period!.rest ? [period!.rest] : [])]
    let at = i + 1
    while (at < end && header.length < (period!.rest ? 2 : 3) && short(block[at]!) && headerParts(header).length < 2) header.push(block[at++]!.text)
    return { header, body: block.slice(at, end), period }
  })
}

function experience(entry: Entry) {
  const parts = headerParts(entry.header)
  let [company, location] = ['', '']
  let role = parts.find(p => ROLE.test(p) && !ORGANIZATION.test(p)) ?? ''
  const organization = parts.find(p => p !== role && ORGANIZATION.test(p))
  const others = parts.filter(p => p !== role && p !== organization)
  if (organization) {
    company = organization
    role ||= others.shift() ?? ''
  }
  else {
    role ||= others.shift() ?? ''
    company = others.shift() ?? ''
  }
  ;[company, location] = splitLocation(company)
  location ||= others.find(p => LOCATION.test(p)) ?? ''

  // บรรทัดเทคโนโลยีท้ายรายการ (แบบ "a, b, c" หรือขึ้นต้นด้วย Tech:) เก็บเป็นแท็ก
  const body = [...entry.body]
  let tags = ''
  const tail = body.at(-1)
  if (tail && !tail.bullet) {
    const labelled = /^(?:tech(?:nologies|nology| stack)?|tools|เทคโนโลยี(?:ที่ใช้)?)\s*:\s*(.+)$/i.exec(tail.text)
    const list = labelled?.[1] ?? (tail.text.split(',').length >= 3 && tail.text.split(',').every(t => t.trim().length <= 20) && !/[.]$/.test(tail.text) ? tail.text : '')
    if (list) {
      tags = list
      body.pop()
    }
  }

  role = role.replace(/^(?:ตำแหน่ง|position|title)\s*:?\s+/i, '')

  return { role, company, location, startDate: entry.period?.start ?? '', endDate: entry.period?.end ?? '', description: paragraphs(body).join('\n'), tags }
}

function education(entry: Entry) {
  let gpa = ''
  const texts = [...entry.header, ...paragraphs(entry.body)].map((text) => {
    const found = GPA.exec(text)
    if (!found) return text
    gpa ||= found[1] ?? found[2]!
    return tidy(text.replace(found[0], ' '))
  }).filter(Boolean)
  const parts = [...headerParts(texts.slice(0, entry.header.length)), ...texts.slice(entry.header.length)]
  const school = parts.find(p => SCHOOL.test(p) && !DEGREE.test(p)) ?? parts.find(p => SCHOOL.test(p)) ?? parts[0] ?? ''
  const rest = parts.filter(p => p !== school)
  const degree = rest.find(p => DEGREE.test(p)) ?? rest[0] ?? ''
  return { school, degree, startDate: entry.period?.start ?? '', endDate: entry.period?.end ?? '', gpa, description: rest.filter(p => p !== degree).join('\n') }
}

// ---------- ผลงาน ทักษะ ภาษา ใบรับรอง ----------

const URL_IN_TEXT = /(?:https?:\/\/|www\.)[^\s,()]+|(?:github|gitlab|linkedin)\.com\/[^\s,()]+/i
const fullUrl = (url: string) => (/^https?:/i.test(url) ? url : `https://${url}`).replace(/[.,;]+$/, '')

function projects(block: Line[]) {
  const out: { name: string, summary: string, body: Line[], tags: string, url: string, repoUrl: string }[] = []
  for (const line of block) {
    let text = line.text
    const last = out.at(-1)
    const link = URL_IN_TEXT.exec(text)?.[0]
    if (link) text = tidy(text.replace(link, ' ').replace(/^(?:link|url|demo|repo(?:sitory)?|source|website)\s*:?/i, ''))
    const tech = /^(?:tech(?:nologies|nology| stack)?|tools|เทคโนโลยี(?:ที่ใช้)?)\s*:\s*(.+)$/i.exec(text)
    const heading = text && !tech && !line.bullet && !line.indented && text.length < 80 && !/[.!?]$/.test(text) && !/^[a-z]/.test(text)
    if (heading && (!last || last.body.length || last.tags || last.summary)) out.push({ name: text, summary: '', body: [], tags: '', url: '', repoUrl: '' })
    else if (tech && last) last.tags = tech[1]!
    else if (heading && last) last.summary = text
    else if (last && text) last.body.push({ ...line, text })
    const target = out.at(-1)
    if (link && target) target[/github|gitlab/i.test(link) ? 'repoUrl' : 'url'] ||= fullUrl(link)
  }
  return out.map(({ body, ...item }) => ({ ...item, description: paragraphs(body).join('\n') }))
}

/** ตัดที่จุลภาค โดยไม่ตัดข้างในวงเล็บ */
function splitList(text: string) {
  const out: string[] = []
  let depth = 0
  let current = ''
  for (const char of text) {
    if (char === '(') depth++
    if (char === ')') depth--
    if (depth <= 0 && /[,;•|]/.test(char)) {
      out.push(current)
      current = ''
    }
    else current += char
  }
  return [...out, current].map(t => t.trim()).filter(Boolean)
}

const depthOf = (text: string) => (text.match(/\(/g)?.length ?? 0) - (text.match(/\)/g)?.length ?? 0)

/** วงเล็บที่ยังไม่ปิดหรือจุลภาคท้ายบรรทัด แปลว่ารายการต่อบรรทัดถัดไป */
function joinWrapped(block: Line[]) {
  const out: Line[] = []
  for (const line of block) {
    const last = out.at(-1)
    if (last && !line.bullet && (depthOf(last.text) > 0 || /[,(]$/.test(last.text))) last.text += ` ${line.text}`
    else out.push({ ...line })
  }
  return out
}

function skills(block: Line[], fallback: string) {
  const groups: { category: string, items: string[] }[] = []
  const loose: string[] = []
  const lines = joinWrapped(block)
  const commas = (text?: string) => splitList(text ?? '').length
  const title = (i: number) => commas(lines[i]!.text) === 1 && lines[i]!.text.length < 40 && !/[:(]/.test(lines[i]!.text)
  // รูปแบบ "ชื่อกลุ่ม" บรรทัดหนึ่ง รายการอีกบรรทัดหนึ่ง ถ้าเจอซ้ำหลายคู่ถือว่าทั้งหมวดเขียนแบบนี้
  const stacked = lines.filter((_, i) => lines[i + 1] && title(i) && commas(lines[i + 1]!.text) > 1).length >= 2
  for (let i = 0; i < lines.length; i++) {
    const { text } = lines[i]!
    const colon = /^([^:(]{2,50}?)\s*:\s*(.+)$/.exec(text)
    const paren = /^([^(:,]{2,50}?)\s*\((.+)\)$/.exec(text)
    if (colon) groups.push({ category: colon[1]!, items: splitList(colon[2]!) })
    else if (paren && /[,/]/.test(paren[2]!)) groups.push({ category: paren[1]!.trim(), items: splitList(paren[2]!) })
    // หัวกลุ่มบรรทัดหนึ่ง ตามด้วยรายการคั่นจุลภาค
    else if (title(i) && lines[i + 1] && !lines[i + 1]!.text.includes(':') && (stacked || commas(lines[i + 1]!.text) > 1)) {
      groups.push({ category: text, items: splitList(lines[++i]!.text) })
    }
    else loose.push(...splitList(text))
  }
  if (loose.length) groups.push({ category: fallback, items: loose })
  return groups.map(g => ({ category: g.category, items: g.items.map(i => i.replace(/\.$/, '').slice(0, 80)).slice(0, 60).join(', ') }))
}

function languages(block: Line[]) {
  return joinWrapped(block).flatMap(({ text }) => splitList(text)).map((part) => {
    const found = /^(.+?)\s*(?::\s*|\s[-–—]\s|\()(.+?)\)?$/.exec(part)
    if (!found) return { name: part, level: '' }
    let level = found[2]!.trim()
    if (depthOf(level) > 0) level += ')'
    return { name: found[1]!.trim(), level }
  }).filter(l => l.name.length <= 60)
}

/** ใบรับรองและรางวัล: บรรทัดละรายการ มีวันที่และผู้ออกต่อท้ายได้ */
function listed(block: Line[], by: 'issuer' | 'organizer') {
  const out: Record<string, string>[] = []
  for (const line of block) {
    const last = out.at(-1)
    const period = takePeriod(line.text)
    let text = period ? period.rest : line.text
    const link = URL_IN_TEXT.exec(text)?.[0]
    if (link) text = tidy(text.replace(link, ' '))
    // บรรทัดที่มีแต่วันที่หรือลิงก์ เป็นของรายการก่อนหน้า
    if (!text) {
      if (last) {
        if (period) last.date ||= period.start
        if (link && by === 'issuer') last.url ||= fullUrl(link)
      }
      continue
    }
    if (last && by === 'organizer' && line.indented && !line.bullet) {
      last.description = [last.description, text].filter(Boolean).join('\n')
      continue
    }
    let [name, ...rest] = text.split(/\s{3,}|\s+(?:\||—|–|-)\s+/)
    if (!rest.length) {
      const at = name!.lastIndexOf(', ')
      if (at > 0 && !/^(?:ltd|inc)\b/i.test(name!.slice(at + 2))) [name, rest] = [name!.slice(0, at), [name!.slice(at + 2)]]
    }
    out.push({ name: name!, [by]: rest.join(', '), date: period?.start ?? '', ...(by === 'issuer' ? { url: link ? fullUrl(link) : '' } : { description: '' }) })
  }
  return out
}

// ---------- โปรไฟล์ ----------

const EMAIL = /[\w.+-]+@[\w-]+(?:\.[\w-]+)+/
const PHONE = /(?:\+\d{1,3}[\s-]?)?\(?\d{1,4}\)?(?:[\s-]?\d{2,4}){2,4}/

const titleCase = (text: string) => /^[A-Z][A-Z .'-]+$/.test(text) ? text.toLowerCase().replace(/(^|[\s.'-])[a-z]/g, c => c.toUpperCase()) : text

/** ที่อยู่เต็มไม่ควรขึ้นหน้าสาธารณะ เก็บแค่จังหวัดหรือเมืองกับประเทศ */
function cityOnly(address: string) {
  const parts = address.split(',').map(p => p.replace(/\b\d{5}\b/g, '').trim()).filter(Boolean)
  if (parts.length < 3) return parts.join(', ')
  const last = parts.at(-1)!
  return /thailand|ประเทศไทย/i.test(last) ? parts.slice(-2).join(', ') : last
}

function profile(header: Line[], all: Line[], summary: Line[]) {
  const out: Record<string, string> = {}
  const pieces = header.flatMap(l => l.text.split(/\s*\|\s*|\s{3,}/).map(text => ({ ...l, text: text.trim() }))).filter(p => p.text)

  // ลิงก์และอีเมลหาจากทั้งเอกสาร ถ้าส่วนหัวไม่มี
  const search = [...pieces, ...all]
  for (const { text } of search) {
    out.email ||= EMAIL.exec(text)?.[0] ?? ''
    for (const found of text.match(new RegExp(URL_IN_TEXT, 'gi')) ?? []) {
      const url = fullUrl(found)
      if (/linkedin\.com\/in\//i.test(url)) out.linkedin ||= url
      else if (/github\.com\/[^/]+\/?$/i.test(url)) out.github ||= url
    }
  }

  const rest: typeof pieces = []
  for (const piece of pieces) {
    let text = piece.text
    const address = /^(?:address|ที่อยู่)\s*:?\s*(.+)$/i.exec(text)
    if (address) {
      out.location ||= cityOnly(address[1]!)
      continue
    }
    if (/date of birth|วันเกิด|เกิดวันที่|\bage\b|สัญชาติ|nationality/i.test(text) && !PHONE.test(text.replace(/.*(?:phone|tel|โทร)/i, ''))) continue
    const phone = PHONE.exec(text.replace(RANGE, ' ').replace(EMAIL, ' ').replace(URL_IN_TEXT, ' '))?.[0]
    if (phone && phone.replace(/\D/g, '').length >= 9 && phone.replace(/\D/g, '').length <= 13) {
      out.phone ||= phone.trim()
      continue
    }
    if (EMAIL.test(text) || URL_IN_TEXT.test(text)) {
      const url = URL_IN_TEXT.exec(text)?.[0]
      if (url && !/linkedin|github|gitlab/i.test(url)) out.website ||= fullUrl(url)
      continue
    }
    if (LOCATION.test(text)) {
      out.location ||= text
      continue
    }
    text = text.replace(/^(?:name|ชื่อ(?:-นามสกุล)?)\s*:\s*/i, '')
    if (/^(?:linkedin|github|phone|email|tel|curriculum vitae|resume|cv|ประวัติส่วนตัว|เรซูเม่)\s*:?$/i.test(text)) continue
    rest.push({ ...piece, text })
  }

  // ชื่อคือบรรทัดที่ตัวใหญ่ที่สุดในส่วนหัว ถ้าไม่รู้ขนาดใช้บรรทัดแรก
  const candidates = rest.filter(p => p.text.length <= 60 && !/\d/.test(p.text))
  const biggest = [...candidates].sort((a, b) => (b.size ?? 0) - (a.size ?? 0))[0]
  if (biggest) {
    out.name = titleCase(biggest.text)
    const after = rest.slice(rest.indexOf(biggest) + 1)
    const headline = after[0]
    if (headline && headline.text.length <= 80 && !/[.:]$/.test(headline.text)) out.headline = headline.text
    const long = after.slice(out.headline ? 1 : 0).filter(p => p.text.length > 60)
    if (!summary.length && long.length) out.summary = long.map(p => p.text).join(' ')
  }
  if (summary.length) out.summary = unwrap(summary.map(l => l.text).join(' '))
  return Object.fromEntries(Object.entries(out).filter(([, v]) => v).map(([k, v]) => [k, v.slice(0, k === 'summary' ? 5000 : 500)]))
}

export function parseCv(input: CvLine[]): ParsedCv {
  const lines = prepare(input)
  const blocks = new Map<Heading | 'header', Line[]>()
  const add = (key: Heading | 'header', line: Line) => blocks.set(key, [...blocks.get(key) ?? [], line])

  let current: Heading | 'header' = 'header'
  let group: Heading | 'header' = 'header'
  for (const line of lines) {
    if (line.columnStart) current = group = 'header'
    const heading = !line.bullet ? headingOf(line.text) : null
    if (heading) {
      // หัวย่อยอย่าง "Language Skills" ใต้ Skills ไม่ทำให้หมวดหลักหายไป
      current = group = heading
      continue
    }
    add(current, line)
  }
  for (const block of blocks.values()) measure(block)

  const get = (key: Heading | 'header') => blocks.get(key) ?? []
  const thai = lines.filter(l => /[\u0E00-\u0E7F]/.test(l.text)).length > lines.length / 2
  const clip = (items: Record<string, string>[]) => items.slice(0, 100).map(item =>
    Object.fromEntries(Object.entries(item).map(([k, v]) => [k, v.slice(0, k === 'description' ? 5000 : k === 'items' || k === 'tags' ? 2000 : 500)])))

  return {
    profile: profile([...get('header'), ...get('contact')], lines, get('summary')),
    sections: {
      experiences: clip(entries(get('experiences'), l => ROLE.test(l.text) || ORGANIZATION.test(l.text)).map(experience)),
      projects: clip(projects(get('projects'))),
      skills: clip(skills(get('skills'), thai ? 'ทักษะ' : 'Skills')),
      educations: clip(entries(get('educations'), l => SCHOOL.test(l.text)).map(education)),
      certificates: clip(listed(get('certificates'), 'issuer')),
      awards: clip(listed(get('awards'), 'organizer')),
      languages: clip(languages(get('languages'))),
    },
  }
}

// ---------- ตำแหน่งบนหน้า PDF ----------

export interface PdfPiece { text: string, x: number, y: number, width: number, size: number }

/** รวมชิ้นข้อความที่อยู่ระดับเดียวกันเป็นบรรทัด ช่องว่างกว้างแทนด้วยเว้นวรรคสามตัว */
function toLinesByRow(pieces: PdfPiece[], page: number): CvLine[] {
  const rows: PdfPiece[][] = []
  for (const piece of [...pieces].sort((a, b) => b.y - a.y || a.x - b.x)) {
    const row = rows.at(-1)
    if (row && Math.abs(row[0]!.y - piece.y) <= Math.max(row[0]!.size, piece.size) * 0.45) row.push(piece)
    else rows.push([piece])
  }
  return rows.flatMap((row) => {
    row.sort((a, b) => a.x - b.x)
    let text = ''
    let end = row[0]!.x
    for (const piece of row) {
      const gap = piece.x - end
      if (text) text += gap > piece.size * 1.2 ? '   ' : gap > piece.size * 0.15 && !text.endsWith(' ') && !piece.text.startsWith(' ') ? ' ' : ''
      text += piece.text
      end = piece.x + piece.width
    }
    const line = { text: text.trim(), x: row[0]!.x, right: end, size: Math.max(...row.map(p => p.size)), page }
    // หัวข้อที่อยู่คอลัมน์ซ้ายบรรทัดเดียวกับเนื้อหา ให้แยกเป็นสองบรรทัด
    const [head, ...tail] = line.text.split('   ')
    if (tail.length && headingOf(head!)) {
      // ตำแหน่งซ้ายของเนื้อหาต้องเป็นของชิ้นหลังช่องว่าง ไม่ใช่ของหัวข้อ
      const start = row.find((p, i) => i > 0 && p.x - (row[i - 1]!.x + row[i - 1]!.width) > p.size * 1.2)
      return [{ ...line, text: head! }, { ...line, x: start?.x ?? line.x, text: tail.join('   ') }]
    }
    return [line]
  }).filter(line => line.text)
}

/** หาร่องว่างกลางหน้าที่แบ่ง CV แบบสองคอลัมน์ คืน null ถ้าเป็นคอลัมน์เดียว */
function findGutter(pieces: PdfPiece[], pageWidth: number) {
  let best: { at: number, crossing: number } | null = null
  for (let at = pageWidth * 0.25; at <= pageWidth * 0.7; at += 3) {
    const crossing = pieces.filter(p => p.x < at - 1 && p.x + p.width > at + 1).length
    if (crossing > 2 || (best && crossing >= best.crossing)) continue
    const left = toLinesByRow(pieces.filter(p => p.x + p.width <= at + 1), 0)
    const right = pieces.filter(p => p.x >= at - 1)
    const starts = new Map<number, number>()
    for (const p of right) starts.set(Math.round(p.x / 4), (starts.get(Math.round(p.x / 4)) ?? 0) + 1)
    // คอลัมน์จริงมีเนื้อหาทั้งสองฝั่ง และฝั่งขวาชิดซ้ายที่ตำแหน่งเดียวกัน (ต่างจากวันที่ชิดขวา)
    const aligned = Math.max(0, ...starts.values())
    if (right.length >= 8 && aligned >= 6 && left.filter(l => !headingOf(l.text)).length >= 6) best = { at, crossing }
  }
  return best?.at ?? null
}

export function pageToLines(pieces: PdfPiece[], pageWidth: number, page: number): CvLine[] {
  const gutter = findGutter(pieces, pageWidth)
  if (gutter === null) return toLinesByRow(pieces, page)
  const left = toLinesByRow(pieces.filter(p => p.x < gutter - 1), page)
  const right = toLinesByRow(pieces.filter(p => p.x >= gutter - 1), page)
  return [left, right].flatMap(column => column.map((line, i) => (i === 0 && page === 1 ? { ...line, columnStart: true } : line)))
}
