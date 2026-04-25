import { useState, useEffect } from "react";

const HORSE_LIST = [
  { id: "H001", name: "ซันไรส์", emoji: "🌅" },
  { id: "H002", name: "มูนไลท์", emoji: "🌙" },
  { id: "H003", name: "สตาร์ดัสต์", emoji: "✨" },
  { id: "H004", name: "ธันเดอร์", emoji: "⚡" },
  { id: "H005", name: "ไวท์วิง", emoji: "🕊️" },
];

const MAX_PER_SLOT = 3;
const BOOKING_KEY = "horse-riding-bookings-v4";
const STUDENTS_KEY = "horse-riding-students-v1";
const PHONE = "099-056-5843";
const LINE_ID = "@horseriding";

const PUBLIC_HOLIDAYS = [
  "2026-01-01","2026-02-06","2026-04-06","2026-04-13","2026-04-14","2026-04-15",
  "2026-05-01","2026-05-04","2026-06-03","2026-07-28","2026-08-12","2026-10-13",
  "2026-10-23","2026-12-05","2026-12-10","2026-12-31",
];

function isWeekendOrHoliday(dateStr) {
  const d = new Date(dateStr + "T00:00:00");
  const dow = d.getDay();
  return dow === 0 || dow === 6 || PUBLIC_HOLIDAYS.includes(dateStr);
}

function getTimeSlots(dateStr) {
  if (!dateStr) return [];
  if (isWeekendOrHoliday(dateStr)) {
    return ["07:00","08:00","09:00","10:00","11:00","12:00","13:00","14:00","15:00","16:00","17:00","18:00"];
  }
  return ["14:00","15:00","16:00","17:00","18:00"];
}

function getNextDays(n = 30) {
  const days = [];
  const today = new Date();
  for (let i = 0; i < n; i++) {
    const d = new Date(today);
    d.setDate(today.getDate() + i);
    days.push(d.toISOString().split("T")[0]);
  }
  return days;
}

function formatDateTH(dateStr) {
  const d = new Date(dateStr + "T00:00:00");
  const days = ["อา.","จ.","อ.","พ.","พฤ.","ศ.","ส."];
  const months = ["ม.ค.","ก.พ.","มี.ค.","เม.ย.","พ.ค.","มิ.ย.","ก.ค.","ส.ค.","ก.ย.","ต.ค.","พ.ย.","ธ.ค."];
  return `${days[d.getDay()]} ${d.getDate()} ${months[d.getMonth()]}`;
}

function formatDateFull(dateStr) {
  const d = new Date(dateStr + "T00:00:00");
  const days = ["อาทิตย์","จันทร์","อังคาร","พุธ","พฤหัสบดี","ศุกร์","เสาร์"];
  const months = ["มกราคม","กุมภาพันธ์","มีนาคม","เมษายน","พฤษภาคม","มิถุนายน","กรกฎาคม","สิงหาคม","กันยายน","ตุลาคม","พฤศจิกายน","ธันวาคม"];
  return `วัน${days[d.getDay()]}ที่ ${d.getDate()} ${months[d.getMonth()]} ${d.getFullYear() + 543}`;
}

function getSlotKey(date, time) { return `${date}__${time}`; }

// ── Storage helpers (localStorage สำหรับเว็บจริง) ──
const store = {
  get: (key) => { try { const v = localStorage.getItem(key); return v ? JSON.parse(v) : null; } catch { return null; } },
  set: (key, val) => { try { localStorage.setItem(key, JSON.stringify(val)); } catch {} },
};

const css = `
  @import url('https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@300;400;600;700&family=Sarabun:wght@300;400;600;700&display=swap');
  *{box-sizing:border-box;margin:0;padding:0;}
  ::-webkit-scrollbar{width:5px;height:5px;}
  ::-webkit-scrollbar-track{background:#111;}
  ::-webkit-scrollbar-thumb{background:#7a5c10;border-radius:3px;}
  .card{background:linear-gradient(145deg,#141318,#1c1a22);border:1px solid rgba(180,140,40,.16);border-radius:18px;}
  .btn-gold{background:linear-gradient(135deg,#7a5c10,#c9a84c);color:#0c0c10;border:none;border-radius:10px;font-family:inherit;font-weight:700;cursor:pointer;transition:all .2s;}
  .btn-gold:hover{transform:translateY(-2px);box-shadow:0 10px 28px rgba(201,168,76,.3);}
  .btn-gold:disabled{opacity:.5;cursor:not-allowed;transform:none;}
  .btn-ghost{background:transparent;color:#c9a84c;border:1px solid rgba(201,168,76,.28);border-radius:10px;font-family:inherit;cursor:pointer;transition:all .2s;}
  .btn-ghost:hover{border-color:#c9a84c;background:rgba(201,168,76,.07);}
  .nav-btn{background:none;border:none;font-family:inherit;cursor:pointer;padding:10px 18px;border-radius:8px;transition:all .18s;color:rgba(232,220,200,.45);font-size:14px;}
  .nav-btn:hover{color:#c9a84c;background:rgba(201,168,76,.08);}
  .nav-active{color:#c9a84c !important;border-bottom:2px solid #c9a84c;border-radius:0;}
  input,select{background:rgba(255,255,255,.04);border:1px solid rgba(180,140,40,.2);border-radius:10px;color:#e8dcc8;font-family:inherit;font-size:15px;padding:12px 16px;width:100%;outline:none;transition:border .2s,background .2s;}
  input:focus,select:focus{border-color:#c9a84c;background:rgba(201,168,76,.05);}
  input::placeholder{color:rgba(232,220,200,.25);}
  select option{background:#1c1a22;}
  .slot{border-radius:12px;padding:12px;transition:all .18s;border:1px solid rgba(255,255,255,.05);}
  .slot:hover{transform:translateY(-2px);border-color:rgba(201,168,76,.25);}
  .overlay{position:fixed;inset:0;background:rgba(0,0,0,.78);backdrop-filter:blur(8px);z-index:300;display:flex;align-items:center;justify-content:center;padding:16px;}
  .tag{font-size:11px;padding:3px 9px;border-radius:20px;font-weight:700;display:inline-block;}
  .divider{height:1px;background:linear-gradient(90deg,transparent,rgba(201,168,76,.2),transparent);margin:20px 0;}
  .fade{animation:fadeIn .35s ease;}
  @keyframes fadeIn{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:translateY(0)}}
  .shimmer{background:linear-gradient(90deg,#18161e 25%,#201e28 50%,#18161e 75%);background-size:200% 100%;animation:sh 1.4s infinite;border-radius:10px;}
  @keyframes sh{0%{background-position:200% 0}100%{background-position:-200% 0}}
  .line-btn{background:#06C755;color:white;border:none;border-radius:10px;font-family:inherit;font-weight:700;cursor:pointer;transition:all .2s;display:flex;align-items:center;gap:7px;padding:10px 18px;font-size:14px;}
  .line-btn:hover{background:#05b34b;transform:translateY(-1px);}
  .input-row{display:grid;grid-template-columns:1fr 1fr;gap:12px;}
  @media(max-width:480px){.input-row{grid-template-columns:1fr;}}
`;

const LineLogo = () => (
  <svg width="17" height="17" viewBox="0 0 24 24" fill="white">
    <path d="M19.365 9.863c.349 0 .63.285.63.631 0 .345-.281.63-.63.63H17.61v1.125h1.755c.349 0 .63.283.63.63 0 .344-.281.629-.63.629h-2.386c-.345 0-.627-.285-.627-.629V8.108c0-.345.282-.63.627-.63h2.386c.349 0 .63.285.63.63 0 .349-.281.63-.63.63H17.61v1.125h1.755zm-3.855 3.016c0 .27-.174.51-.432.596-.064.021-.133.031-.199.031-.211 0-.391-.09-.51-.25l-2.443-3.317v2.94c0 .344-.279.629-.631.629-.346 0-.626-.285-.626-.629V8.108c0-.27.173-.51.43-.595.06-.023.136-.033.194-.033.195 0 .375.104.495.254l2.462 3.33V8.108c0-.345.282-.63.63-.63.345 0 .63.285.63.63v4.771zm-5.741 0c0 .344-.282.629-.631.629-.345 0-.627-.285-.627-.629V8.108c0-.345.282-.63.627-.63.349 0 .631.285.631.63v4.771zm-2.466.629H4.917c-.345 0-.63-.285-.63-.629V8.108c0-.345.285-.63.63-.63.348 0 .63.285.63.63v4.141h1.756c.348 0 .629.283.629.63 0 .344-.281.629-.629.629M24 10.314C24 4.943 18.615.572 12 .572S0 4.943 0 10.314c0 4.811 4.27 8.842 10.035 9.608.391.082.923.258 1.058.59.12.301.079.766.038 1.08l-.164 1.02c-.045.301-.24 1.186 1.049.645 1.291-.539 6.916-4.078 9.436-6.975C23.176 14.393 24 12.458 24 10.314"/>
  </svg>
);

export default function App() {
  const [view, setView] = useState("home");
  const [bookings, setBookings] = useState({});
  const [students, setStudents] = useState({});
  const [saving, setSaving] = useState(false);
  const [selectedSlot, setSelectedSlot] = useState(null);
  const [filterDate, setFilterDate] = useState("");
  const [notifEnabled, setNotifEnabled] = useState(false);
  const [booked, setBooked] = useState(null);
  const [nameInput, setNameInput] = useState("");
  const [isReturning, setIsReturning] = useState(false);
  const [foundStudent, setFoundStudent] = useState(null);
  const [form, setForm] = useState({ name: "", age: "", weight: "", height: "", date: "", time: "", horseId: "" });
  const [formError, setFormError] = useState("");

  const days = getNextDays(30);

  useEffect(() => {
    setBookings(store.get(BOOKING_KEY) || {});
    setStudents(store.get(STUDENTS_KEY) || {});
  }, []);

  function getSlotList(date, time) { return bookings[getSlotKey(date, time)] || []; }
  const horse = (id) => HORSE_LIST.find(h => h.id === id);

  function handleNameSearch() {
    if (!nameInput.trim()) return;
    const key = nameInput.trim().toLowerCase();
    const found = students[key] || Object.values(students).find(s => s.name.toLowerCase().includes(key));
    if (found) {
      setIsReturning(true);
      setFoundStudent(found);
      setForm(f => ({ ...f, name: found.name, age: String(found.age), weight: String(found.weight || ""), height: String(found.height || ""), horseId: found.horseId || "" }));
    } else {
      setIsReturning(false);
      setFoundStudent(null);
      setForm(f => ({ ...f, name: nameInput.trim(), age: "", weight: "", height: "", horseId: "" }));
    }
  }

  function resetName() {
    setNameInput(""); setIsReturning(false); setFoundStudent(null);
    setForm({ name: "", age: "", weight: "", height: "", date: "", time: "", horseId: "" });
    setFormError("");
  }

  function handleBook() {
    setFormError("");
    const { name, age, weight, height, date, time, horseId } = form;
    if (!name.trim()) return setFormError("กรุณากรอกชื่อ-นามสกุล");
    if (!age || isNaN(age) || +age < 1) return setFormError("กรุณากรอกอายุที่ถูกต้อง");
    if (!weight || isNaN(weight) || +weight < 1) return setFormError("กรุณากรอกน้ำหนัก");
    if (!height || isNaN(height) || +height < 1) return setFormError("กรุณากรอกส่วนสูง");
    if (!date) return setFormError("กรุณาเลือกวันที่");
    if (!time) return setFormError("กรุณาเลือกเวลา");
    if (!horseId) return setFormError("กรุณาเลือกม้า");
    const list = getSlotList(date, time);
    if (list.length >= MAX_PER_SLOT) return setFormError("ช่วงเวลานี้เต็มแล้ว (สูงสุด 3 คน)");
    if (list.find(b => b.name.trim().toLowerCase() === name.trim().toLowerCase())) return setFormError("ชื่อนี้ได้จองเวลานี้ไปแล้ว");

    setSaving(true);
    const entry = { name: name.trim(), age: +age, weight: +weight, height: +height, horseId, confirmed: false, bookedAt: new Date().toISOString() };
    const key = getSlotKey(date, time);
    const updatedBookings = { ...bookings, [key]: [...list, entry] };
    const sKey = name.trim().toLowerCase();
    const updatedStudents = { ...students, [sKey]: { name: name.trim(), age: +age, weight: +weight, height: +height, horseId } };
    store.set(BOOKING_KEY, updatedBookings);
    store.set(STUDENTS_KEY, updatedStudents);
    setBookings(updatedBookings);
    setStudents(updatedStudents);
    setBooked({ ...entry, date, time });
    resetName();
    setView("success");
    setSaving(false);
  }

  function toggleConfirm(date, time, idx) {
    const key = getSlotKey(date, time);
    const list = [...(bookings[key] || [])];
    list[idx] = { ...list[idx], confirmed: !list[idx].confirmed };
    const updated = { ...bookings, [key]: list };
    store.set(BOOKING_KEY, updated);
    setBookings(updated);
  }

  function requestNotif() {
    if (!("Notification" in window)) { alert("เบราว์เซอร์นี้ไม่รองรับการแจ้งเตือน"); return; }
    Notification.requestPermission().then(p => {
      if (p === "granted") {
        setNotifEnabled(true);
        if (booked) {
          const classTime = new Date(`${booked.date}T${booked.time}:00`);
          const delay = classTime.getTime() - 90 * 60 * 1000 - Date.now();
          if (delay > 0) setTimeout(() => new Notification("🐴 เตือนเรียนขี่ม้า", { body: `คุณ${booked.name} มีคลาสในอีก 1.5 ชม. (${booked.time} น.)` }), delay);
        }
        new Notification("✅ เปิดการแจ้งเตือนสำเร็จ");
      }
    });
  }

  const slotBookings = selectedSlot ? getSlotList(selectedSlot.date, selectedSlot.time) : [];
  const filteredDays = filterDate ? days.filter(d => d === filterDate) : days;
  const lbl = { display: "block", marginBottom: 8, fontSize: 14, fontWeight: 600, color: "rgba(232,220,200,.6)" };

  return (
    <div style={{ minHeight: "100vh", background: "#0c0c10", fontFamily: "'Sarabun','Cormorant Garamond',serif", color: "#e8dcc8" }}>
      <style>{css}</style>

      <header style={{ background: "rgba(12,12,16,.97)", borderBottom: "1px solid rgba(201,168,76,.12)", backdropFilter: "blur(12px)", position: "sticky", top: 0, zIndex: 100 }}>
        <div style={{ maxWidth: 1080, margin: "0 auto", padding: "0 20px" }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "12px 0 8px", flexWrap: "wrap", gap: 10 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
              <span style={{ fontSize: 30 }}>🐴</span>
              <div>
                <div style={{ fontSize: 19, fontWeight: 700, color: "#c9a84c", letterSpacing: 1.5 }}>EQUESTRIAN ACADEMY</div>
                <div style={{ fontSize: 10, color: "rgba(201,168,76,.45)", letterSpacing: 3 }}>โรงเรียนสอนขี่ม้า</div>
              </div>
            </div>
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center" }}>
              <a href={`tel:${PHONE.replace(/-/g,"")}`} style={{ textDecoration: "none" }}>
                <div style={{ display: "flex", alignItems: "center", gap: 6, background: "rgba(201,168,76,.07)", border: "1px solid rgba(201,168,76,.18)", borderRadius: 10, padding: "8px 14px" }}>
                  <span>📞</span><span style={{ color: "#c9a84c", fontSize: 13, fontWeight: 600 }}>{PHONE}</span>
                </div>
              </a>
              <button className="line-btn" onClick={() => window.open(`https://line.me/R/ti/p/${LINE_ID}`, "_blank")}>
                <LineLogo /> แอดไลน์ {LINE_ID}
              </button>
            </div>
          </div>
          <nav style={{ display: "flex", gap: 2, paddingBottom: 2 }}>
            {[["home","🏠 หน้าหลัก"],["schedule","📅 ตารางเรียน"],["book","✏️ จองเวลา"]].map(([id, label]) => (
              <button key={id} className={`nav-btn ${view === id ? "nav-active" : ""}`} onClick={() => { setView(id); setFormError(""); }}>{label}</button>
            ))}
          </nav>
        </div>
      </header>

      <main style={{ maxWidth: 1080, margin: "0 auto", padding: "32px 20px 80px" }} className="fade">

        {view === "home" && (
          <div>
            <div style={{ textAlign: "center", padding: "48px 20px 52px" }}>
              <div style={{ fontSize: 68, marginBottom: 20 }}>🐴</div>
              <h1 style={{ fontSize: 44, fontWeight: 700, color: "#c9a84c", lineHeight: 1.15, marginBottom: 14 }}>Equestrian Academy</h1>
              <p style={{ fontSize: 16, color: "rgba(232,220,200,.55)", lineHeight: 1.9, maxWidth: 500, margin: "0 auto 36px" }}>
                เรียนขี่ม้ากับครูผู้เชี่ยวชาญ บรรยากาศอบอุ่นและปลอดภัย<br />เหมาะสำหรับผู้เริ่มต้นทุกช่วงวัย
              </p>
              <div style={{ display: "flex", gap: 14, justifyContent: "center", flexWrap: "wrap" }}>
                <button className="btn-gold" style={{ padding: "15px 36px", fontSize: 16 }} onClick={() => setView("book")}>✏️ จองเวลาเรียน</button>
                <button className="btn-ghost" style={{ padding: "15px 36px", fontSize: 16 }} onClick={() => setView("schedule")}>📅 ดูตาราง</button>
              </div>
            </div>
            <div className="divider" />
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(250px,1fr))", gap: 18, marginBottom: 32 }}>
              {[
                { icon: "🗓️", title: "วัน-เวลาเรียน", body: "จันทร์–ศุกร์\n14:00 – 19:00 น.\n\nเสาร์–อาทิตย์ & วันหยุดนักขัตฤกษ์\n07:00 – 19:00 น." },
                { icon: "👥", title: "ขนาดคลาส", body: "สูงสุด 3 คน ต่อช่วงเวลา\nดูแลอย่างใกล้ชิดและปลอดภัย" },
                { icon: "🐎", title: "ม้าประจำสถาบัน", body: HORSE_LIST.map(h => `${h.emoji} ${h.id} – ${h.name}`).join("\n") },
              ].map(c => (
                <div key={c.title} className="card" style={{ padding: 26 }}>
                  <div style={{ fontSize: 34, marginBottom: 12 }}>{c.icon}</div>
                  <div style={{ fontSize: 16, fontWeight: 700, color: "#c9a84c", marginBottom: 10 }}>{c.title}</div>
                  <div style={{ fontSize: 14, color: "rgba(232,220,200,.55)", lineHeight: 2, whiteSpace: "pre-line" }}>{c.body}</div>
                </div>
              ))}
            </div>
            <div className="card" style={{ padding: 28, display: "flex", flexWrap: "wrap", gap: 20, alignItems: "center", justifyContent: "space-between" }}>
              <div>
                <div style={{ fontSize: 18, fontWeight: 700, color: "#c9a84c", marginBottom: 6 }}>📬 ติดต่อสอบถาม</div>
                <div style={{ fontSize: 14, color: "rgba(232,220,200,.5)", lineHeight: 1.9 }}>สอบถามรายละเอียด หรือแจ้งความต้องการพิเศษผ่านช่องทางด้านล่างได้เลยค่ะ</div>
              </div>
              <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
                <a href={`tel:${PHONE.replace(/-/g,"")}`} style={{ textDecoration: "none" }}>
                  <button className="btn-ghost" style={{ padding: "12px 22px", fontSize: 15 }}>📞 {PHONE}</button>
                </a>
                <button className="line-btn" style={{ fontSize: 15, padding: "12px 22px" }} onClick={() => window.open(`https://line.me/R/ti/p/${LINE_ID}`, "_blank")}>
                  <LineLogo /> แอดไลน์ {LINE_ID}
                </button>
              </div>
            </div>
          </div>
        )}

        {view === "schedule" && (
          <div>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 14, marginBottom: 24 }}>
              <div>
                <h2 style={{ fontSize: 28, fontWeight: 700, color: "#c9a84c" }}>ตารางเรียนทั้งหมด</h2>
                <p style={{ fontSize: 13, color: "rgba(232,220,200,.38)", marginTop: 4 }}>คลิกช่องเพื่อดูรายชื่อและสถานะ</p>
              </div>
              <div style={{ display: "flex", gap: 10 }}>
                <select value={filterDate} onChange={e => setFilterDate(e.target.value)} style={{ width: "auto", fontSize: 13, padding: "8px 12px" }}>
                  <option value="">📅 ทุกวัน (30 วัน)</option>
                  {days.map(d => <option key={d} value={d}>{formatDateTH(d)}</option>)}
                </select>
              </div>
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(190px,1fr))", gap: 10 }}>
              {filteredDays.flatMap(date =>
                getTimeSlots(date).map(time => {
                  const list = getSlotList(date, time);
                  const count = list.length;
                  const full = count >= MAX_PER_SLOT;
                  return (
                    <div key={`${date}${time}`} className="slot"
                      style={{ background: count === 0 ? "rgba(255,255,255,.02)" : full ? "rgba(200,50,50,.1)" : "rgba(201,168,76,.07)", borderColor: count === 0 ? "rgba(255,255,255,.05)" : full ? "rgba(200,50,50,.4)" : "rgba(201,168,76,.28)", cursor: count > 0 ? "pointer" : "default" }}
                      onClick={() => count > 0 && setSelectedSlot({ date, time })}>
                      <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6 }}>
                        <div>
                          <div style={{ fontSize: 11, color: "rgba(232,220,200,.38)" }}>{formatDateTH(date)}{isWeekendOrHoliday(date) ? " 🟢" : ""}</div>
                          <div style={{ fontSize: 17, fontWeight: 700, color: "#c9a84c" }}>🕐 {time}</div>
                        </div>
                        <div style={{ fontSize: 13, fontWeight: 700, padding: "3px 10px", borderRadius: 20, height: "fit-content", background: full ? "rgba(220,60,60,.2)" : count > 0 ? "rgba(201,168,76,.18)" : "rgba(255,255,255,.04)", color: full ? "#ff8888" : count > 0 ? "#c9a84c" : "#333" }}>
                          {count}/{MAX_PER_SLOT}
                        </div>
                      </div>
                      {count === 0 ? <div style={{ fontSize: 12, color: "#2e2e38" }}>— ว่าง —</div>
                        : <div style={{ fontSize: 12, color: "rgba(232,220,200,.5)", lineHeight: 1.7 }}>
                            {list.map((b, i) => <div key={i}>{b.confirmed ? "✅" : "⏳"} {b.name}</div>)}
                          </div>}
                    </div>
                  );
                })
              )}
            </div>
            <div style={{ marginTop: 20, display: "flex", gap: 16, flexWrap: "wrap", fontSize: 12, color: "rgba(232,220,200,.35)" }}>
              <span>✅ = ครูยืนยันแล้ว</span><span>⏳ = รอการยืนยัน</span><span>🟢 = วันหยุด/เสาร์-อาทิตย์</span>
            </div>
          </div>
        )}

        {view === "book" && (
          <div style={{ maxWidth: 520, margin: "0 auto" }}>
            <h2 style={{ fontSize: 28, fontWeight: 700, color: "#c9a84c", marginBottom: 6 }}>จองเวลาเรียน</h2>
            <p style={{ fontSize: 13, color: "rgba(232,220,200,.38)", marginBottom: 24 }}>นักเรียนเก่า — ค้นหาชื่อเพื่อโหลดข้อมูลเดิม ไม่ต้องกรอกใหม่</p>
            <div className="card" style={{ padding: 28 }}>
              {!form.name ? (
                <div>
                  <label style={lbl}>👤 ค้นหาชื่อ-นามสกุล</label>
                  <div style={{ display: "flex", gap: 10 }}>
                    <input placeholder="พิมพ์ชื่อของคุณ..." value={nameInput} onChange={e => setNameInput(e.target.value)} onKeyDown={e => e.key === "Enter" && handleNameSearch()} />
                    <button className="btn-gold" style={{ padding: "12px 18px", whiteSpace: "nowrap", fontSize: 14 }} onClick={handleNameSearch}>ค้นหา</button>
                  </div>
                  <div style={{ fontSize: 13, color: "rgba(232,220,200,.35)", marginTop: 8 }}>* ถ้าเคยจองแล้ว ระบบจะโหลดข้อมูลเดิมให้อัตโนมัติ</div>
                  {Object.keys(students).length > 0 && (
                    <div style={{ marginTop: 16 }}>
                      <div style={{ fontSize: 12, color: "rgba(232,220,200,.35)", marginBottom: 8 }}>นักเรียนที่ลงทะเบียนแล้ว — คลิกเพื่อเลือก</div>
                      <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
                        {Object.values(students).map(s => (
                          <button key={s.name} className="btn-ghost" style={{ fontSize: 13, padding: "6px 14px" }}
                            onClick={() => { setNameInput(s.name); setIsReturning(true); setFoundStudent(s); setForm(f => ({ ...f, name: s.name, age: String(s.age), weight: String(s.weight || ""), height: String(s.height || ""), horseId: s.horseId || "" })); }}>
                            👤 {s.name}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <div>
                  {isReturning ? (
                    <div style={{ background: "rgba(34,130,34,.12)", border: "1px solid rgba(50,180,50,.3)", borderRadius: 12, padding: "12px 16px", marginBottom: 20, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                      <div>
                        <div style={{ fontSize: 13, color: "#7fe07f", fontWeight: 700 }}>✅ พบข้อมูลนักเรียนเก่า</div>
                        <div style={{ fontSize: 12, color: "rgba(232,220,200,.5)", marginTop: 3 }}>โหลดข้อมูลเดิมแล้ว — ตรวจสอบและแก้ไขได้</div>
                      </div>
                      <button className="btn-ghost" style={{ fontSize: 12, padding: "5px 12px" }} onClick={resetName}>เปลี่ยน</button>
                    </div>
                  ) : (
                    <div style={{ background: "rgba(201,168,76,.08)", border: "1px solid rgba(201,168,76,.2)", borderRadius: 12, padding: "12px 16px", marginBottom: 20, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                      <div style={{ fontSize: 13, color: "#c9a84c" }}>🆕 นักเรียนใหม่ — กรุณากรอกข้อมูล</div>
                      <button className="btn-ghost" style={{ fontSize: 12, padding: "5px 12px" }} onClick={resetName}>เปลี่ยนชื่อ</button>
                    </div>
                  )}
                  <div style={{ marginBottom: 18 }}>
                    <label style={lbl}>👤 ชื่อ-นามสกุล</label>
                    <input value={form.name} readOnly style={{ background: "rgba(201,168,76,.06)", borderColor: "rgba(201,168,76,.3)", color: "#c9a84c", fontWeight: 600 }} />
                  </div>
                  <div style={{ marginBottom: 18 }}>
                    <label style={lbl}>ข้อมูลส่วนตัว</label>
                    <div className="input-row">
                      {[["🎂 อายุ (ปี)","age","1","เช่น 10"],["⚖️ น้ำหนัก (กก.)","weight","1","เช่น 45"],["📏 ส่วนสูง (ซม.)","height","1","เช่น 150"]].map(([label,key,min,ph]) => (
                        <div key={key}>
                          <div style={{ fontSize: 12, color: "rgba(232,220,200,.4)", marginBottom: 6 }}>{label}</div>
                          <input type="number" min={min} placeholder={ph} value={form[key]} onChange={e => setForm(f => ({ ...f, [key]: e.target.value }))} />
                        </div>
                      ))}
                      <div>
                        <div style={{ fontSize: 12, color: "rgba(232,220,200,.4)", marginBottom: 6 }}>🐎 ม้าประจำตัว</div>
                        <select value={form.horseId} onChange={e => setForm(f => ({ ...f, horseId: e.target.value }))}>
                          <option value="">— เลือกม้า —</option>
                          {HORSE_LIST.map(h => <option key={h.id} value={h.id}>{h.id} {h.emoji} {h.name}</option>)}
                        </select>
                      </div>
                    </div>
                  </div>
                  <div style={{ marginBottom: 18 }}>
                    <label style={lbl}>📅 วันที่ต้องการเรียน</label>
                    <select value={form.date} onChange={e => setForm(f => ({ ...f, date: e.target.value, time: "" }))}>
                      <option value="">— เลือกวันที่ —</option>
                      {days.map(d => <option key={d} value={d}>{formatDateTH(d)} {isWeekendOrHoliday(d) ? "🟢" : "🔵"}</option>)}
                    </select>
                    {form.date && <div style={{ fontSize: 12, color: "rgba(201,168,76,.55)", marginTop: 6 }}>
                      {isWeekendOrHoliday(form.date) ? "🟢 วันหยุด — เปิดสอน 07:00–19:00 น." : "🔵 วันธรรมดา — เปิดสอน 14:00–19:00 น."}
                    </div>}
                  </div>
                  <div style={{ marginBottom: 24 }}>
                    <label style={lbl}>🕐 เวลา</label>
                    <select value={form.time} onChange={e => setForm(f => ({ ...f, time: e.target.value }))} disabled={!form.date}>
                      <option value="">— เลือกเวลา —</option>
                      {getTimeSlots(form.date).map(t => {
                        const cnt = form.date ? getSlotList(form.date, t).length : 0;
                        const full = cnt >= MAX_PER_SLOT;
                        return <option key={t} value={t} disabled={full}>{t} น. ({cnt}/{MAX_PER_SLOT} คน){full ? " ❌ เต็ม" : ""}</option>;
                      })}
                    </select>
                  </div>
                  {formError && <div style={{ background: "rgba(200,50,50,.12)", border: "1px solid rgba(220,60,60,.3)", borderRadius: 10, padding: "12px 16px", color: "#ff8888", fontSize: 14, marginBottom: 18 }}>⚠️ {formError}</div>}
                  <button className="btn-gold" style={{ width: "100%", padding: "14px", fontSize: 16 }} onClick={handleBook} disabled={saving}>
                    {saving ? "⏳ กำลังบันทึก..." : "✅ ยืนยันการจอง"}
                  </button>
                  <div className="divider" />
                  <div style={{ fontSize: 13, color: "rgba(232,220,200,.3)", textAlign: "center", lineHeight: 1.9 }}>
                    ติดต่อครูได้ที่ 📞 {PHONE} หรือ Line {LINE_ID}
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {view === "success" && booked && (
          <div style={{ maxWidth: 460, margin: "0 auto", textAlign: "center" }}>
            <div className="card" style={{ padding: 36 }}>
              <div style={{ fontSize: 52, marginBottom: 14 }}>🎉</div>
              <h2 style={{ fontSize: 26, fontWeight: 700, color: "#c9a84c", marginBottom: 8 }}>จองเวลาสำเร็จแล้ว!</h2>
              <p style={{ fontSize: 14, color: "rgba(232,220,200,.5)", marginBottom: 24, lineHeight: 1.9 }}>
                กรุณารอครูยืนยันผ่าน Line หรือโทรศัพท์<br />
                <strong style={{ color: "#c9a84c" }}>ระบบจะแจ้งเตือนก่อนเวลาเรียน 1–2 ชั่วโมง</strong>
              </p>
              <div style={{ background: "rgba(201,168,76,.06)", border: "1px solid rgba(201,168,76,.18)", borderRadius: 12, padding: "18px 20px", textAlign: "left", marginBottom: 20 }}>
                {[["👤 ชื่อ",booked.name],["🎂 อายุ",`${booked.age} ปี`],["⚖️ น้ำหนัก",`${booked.weight} กก.`],["📏 ส่วนสูง",`${booked.height} ซม.`],["📅 วันที่",formatDateFull(booked.date)],["🕐 เวลา",`${booked.time} น.`],["🐎 ม้า",`${booked.horseId} ${horse(booked.horseId)?.emoji} ${horse(booked.horseId)?.name}`],["📋 สถานะ","⏳ รอครูยืนยัน"]].map(([k,v]) => (
                  <div key={k} style={{ display: "flex", gap: 12, marginBottom: 8, fontSize: 14 }}>
                    <span style={{ color: "rgba(232,220,200,.4)", minWidth: 110 }}>{k}</span>
                    <span style={{ color: "#e8dcc8", fontWeight: 600 }}>{v}</span>
                  </div>
                ))}
              </div>
              {!notifEnabled ? (
                <button className="btn-ghost" style={{ width: "100%", padding: "12px", fontSize: 14, marginBottom: 12 }} onClick={requestNotif}>🔔 เปิดแจ้งเตือนก่อนเวลาเรียน 1.5 ชม.</button>
              ) : (
                <div style={{ background: "rgba(34,130,34,.1)", border: "1px solid rgba(50,180,50,.3)", borderRadius: 10, padding: "10px", fontSize: 13, color: "#7fe07f", marginBottom: 12 }}>🔔 เปิดการแจ้งเตือนแล้ว</div>
              )}
              <div style={{ display: "flex", gap: 12 }}>
                <button className="btn-gold" style={{ flex: 1, padding: "12px", fontSize: 14 }} onClick={() => setView("schedule")}>📅 ดูตาราง</button>
                <button className="btn-ghost" style={{ flex: 1, padding: "12px", fontSize: 14 }} onClick={() => { setBooked(null); setView("book"); }}>➕ จองอีกครั้ง</button>
              </div>
            </div>
          </div>
        )}
      </main>

      {selectedSlot && (
        <div className="overlay" onClick={() => setSelectedSlot(null)}>
          <div className="card fade" style={{ width: "100%", maxWidth: 440, maxHeight: "88vh", overflow: "auto" }} onClick={e => e.stopPropagation()}>
            <div style={{ padding: "24px 24px 0" }}>
              <div style={{ fontSize: 20, fontWeight: 700, color: "#c9a84c" }}>รายละเอียดช่วงเวลา</div>
              <div style={{ fontSize: 13, color: "rgba(232,220,200,.42)", marginTop: 4, marginBottom: 20 }}>
                {formatDateFull(selectedSlot.date)} · เวลา {selectedSlot.time} น.
              </div>
            </div>
            <div className="divider" style={{ margin: "0 24px" }} />
            <div style={{ padding: "16px 24px 24px" }}>
              {slotBookings.map((b, i) => (
                <div key={i} style={{ background: b.confirmed ? "rgba(34,130,34,.1)" : "rgba(255,255,255,.03)", border: `1px solid ${b.confirmed ? "rgba(50,180,50,.3)" : "rgba(201,168,76,.12)"}`, borderRadius: 12, padding: "14px 16px", marginBottom: 12 }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 12 }}>
                    <div>
                      <div style={{ fontSize: 16, fontWeight: 700, marginBottom: 4 }}>{b.name}</div>
                      <div style={{ fontSize: 13, color: "rgba(232,220,200,.45)", lineHeight: 1.8 }}>
                        🎂 {b.age} ปี &nbsp;⚖️ {b.weight} กก. &nbsp;📏 {b.height} ซม.<br />
                        {horse(b.horseId)?.emoji} {b.horseId} – {horse(b.horseId)?.name}
                      </div>
                    </div>
                    <div style={{ textAlign: "center", minWidth: 90 }}>
                      <span className="tag" style={{ background: b.confirmed ? "rgba(34,130,34,.22)" : "rgba(201,168,76,.14)", color: b.confirmed ? "#7fe07f" : "#c9a84c", border: `1px solid ${b.confirmed ? "rgba(50,180,50,.35)" : "rgba(201,168,76,.28)"}`, marginBottom: 7, display: "block" }}>
                        {b.confirmed ? "✅ ยืนยัน" : "⏳ รอยืนยัน"}
                      </span>
                      <button className={b.confirmed ? "btn-ghost" : "btn-gold"} style={{ fontSize: 12, padding: "5px 10px", width: "100%" }}
                        onClick={() => toggleConfirm(selectedSlot.date, selectedSlot.time, i)}>
                        {b.confirmed ? "ยกเลิก" : "✔ ยืนยัน"}
                      </button>
                    </div>
                  </div>
                </div>
              ))}
              <div style={{ fontSize: 11, color: "rgba(232,220,200,.25)", marginTop: 4, marginBottom: 14 }}>* ปุ่ม "ยืนยัน" สำหรับครูผู้สอนเท่านั้น</div>
              <button className="btn-ghost" style={{ width: "100%", padding: "11px" }} onClick={() => setSelectedSlot(null)}>ปิด</button>
            </div>
          </div>
        </div>
      )}

      <footer style={{ borderTop: "1px solid rgba(201,168,76,.08)", padding: "18px 20px", textAlign: "center" }}>
        <div style={{ fontSize: 12, color: "rgba(232,220,200,.2)", lineHeight: 1.9 }}>
          Equestrian Academy · 📞 {PHONE} · Line {LINE_ID}
        </div>
      </footer>
    </div>
  );
}
