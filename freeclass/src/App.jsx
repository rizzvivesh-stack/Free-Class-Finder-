import { useState, useEffect, useCallback } from "react";

// ─── SEED DATA ────────────────────────────────────────────────────────────────
const now = Date.now();
const SEED_REPORTS = [
  { id: "1", roomNumber: "A-101", block: "A Block", floor: 1, capacity: "30-60", timeSlot: "10:00 AM – 11:00 AM", reportedBy: "user_1", reportedAt: now - 30 * 60000, approvedAt: now - 25 * 60000, expiresAt: now + 35 * 60000, status: "ACTIVE", upvotes: 7, upvotedBy: ["u2","u3"], note: "Lights on, projector available" },
  { id: "2", roomNumber: "B-203", block: "B Block", floor: 2, capacity: "60-100", timeSlot: "11:00 AM – 12:00 PM", reportedBy: "user_2", reportedAt: now - 10 * 60000, approvedAt: now - 8 * 60000, expiresAt: now + 52 * 60000, status: "ACTIVE", upvotes: 3, upvotedBy: [], note: "" },
  { id: "3", roomNumber: "LC-05", block: "Lab Block", floor: 0, capacity: "30-60", timeSlot: "10:00 AM – 11:00 AM", reportedBy: "user_3", reportedAt: now - 5 * 60000, approvedAt: now - 3 * 60000, expiresAt: now + 57 * 60000, status: "ACTIVE", upvotes: 12, upvotedBy: ["u1"], note: "AC working" },
  { id: "4", roomNumber: "TP-301", block: "TP Block", floor: 3, capacity: "100+", timeSlot: "09:00 AM – 10:00 AM", reportedBy: "user_4", reportedAt: now - 50 * 60000, approvedAt: now - 48 * 60000, expiresAt: now + 12 * 60000, status: "ACTIVE", upvotes: 5, upvotedBy: [], note: "Seminar hall, seats 150" },
  { id: "5", roomNumber: "C-104", block: "C Block", floor: 1, capacity: "<30", timeSlot: "12:00 PM – 1:00 PM", reportedBy: "user_5", reportedAt: now - 2 * 60000, approvedAt: null, expiresAt: null, status: "PENDING", upvotes: 0, upvotedBy: [], note: "" },
  { id: "6", roomNumber: "D-202", block: "D Block", floor: 2, capacity: "30-60", timeSlot: "11:00 AM – 12:00 PM", reportedBy: "user_6", reportedAt: now - 15 * 60000, approvedAt: now - 12 * 60000, expiresAt: now + 48 * 60000, status: "ACTIVE", upvotes: 2, upvotedBy: [], note: "Near canteen staircase" },
  { id: "7", roomNumber: "MBA-01", block: "MBA Block", floor: 0, capacity: "60-100", timeSlot: "02:00 PM – 3:00 PM", reportedBy: "user_7", reportedAt: now - 20 * 60000, approvedAt: now - 18 * 60000, expiresAt: now + 42 * 60000, status: "ACTIVE", upvotes: 9, upvotedBy: [], note: "Fully air-conditioned" },
  { id: "8", roomNumber: "A-305", block: "A Block", floor: 3, capacity: "<30", timeSlot: "10:00 AM – 11:00 AM", reportedBy: "user_8", reportedAt: now - 8 * 60000, approvedAt: now - 6 * 60000, expiresAt: now + 54 * 60000, status: "ACTIVE", upvotes: 1, upvotedBy: [], note: "" },
  { id: "9", roomNumber: "MED-12", block: "Medical Block", floor: 1, capacity: "30-60", timeSlot: "03:00 PM – 4:00 PM", reportedBy: "user_9", reportedAt: now - 1 * 60000, approvedAt: null, expiresAt: null, status: "PENDING", upvotes: 0, upvotedBy: [], note: "Quiet room" },
];

const BLOCKS = ["All Blocks","A Block","B Block","C Block","D Block","Lab Block","TP Block","MBA Block","Medical Block"];
const CAPACITIES = ["All Sizes","<30","30-60","60-100","100+"];
const TIME_SLOTS = ["All Slots","Current Slot","09:00 AM – 10:00 AM","10:00 AM – 11:00 AM","11:00 AM – 12:00 PM","12:00 PM – 1:00 PM","02:00 PM – 3:00 PM","03:00 PM – 4:00 PM"];

const BLOCK_POSITIONS = {
  "A Block":       { x: 80,  y: 60,  w: 120, h: 80 },
  "B Block":       { x: 230, y: 60,  w: 120, h: 80 },
  "C Block":       { x: 380, y: 60,  w: 100, h: 80 },
  "D Block":       { x: 80,  y: 180, w: 100, h: 80 },
  "Lab Block":     { x: 210, y: 180, w: 130, h: 80 },
  "TP Block":      { x: 370, y: 180, w: 110, h: 80 },
  "MBA Block":     { x: 80,  y: 300, w: 120, h: 70 },
  "Medical Block": { x: 230, y: 300, w: 140, h: 70 },
};

// ─── HELPERS ─────────────────────────────────────────────────────────────────
function getTimeLeft(expiresAt) {
  const diff = expiresAt - Date.now();
  if (diff <= 0) return { text: "Expired", urgent: true };
  const m = Math.floor(diff / 60000);
  const s = Math.floor((diff % 60000) / 1000);
  return { text: `${m}m ${s}s`, urgent: m < 10 };
}

function blockFreeCount(reports, block) {
  return reports.filter(r => r.status === "ACTIVE" && r.block === block).length;
}

// ─── COMPONENTS ──────────────────────────────────────────────────────────────

function CountdownBadge({ expiresAt }) {
  const [timeLeft, setTimeLeft] = useState(getTimeLeft(expiresAt));
  useEffect(() => {
    const t = setInterval(() => setTimeLeft(getTimeLeft(expiresAt)), 1000);
    return () => clearInterval(t);
  }, [expiresAt]);
  return (
    <span style={{ color: timeLeft.urgent ? "#f87171" : "#94a3b8", fontSize: 11, fontFamily: "monospace" }}>
      ⏱ {timeLeft.text}
    </span>
  );
}

function StatusBadge({ status }) {
  const cfg = {
    ACTIVE:  { bg: "#052e16", color: "#22c55e", label: "✓ Free" },
    PENDING: { bg: "#422006", color: "#eab308", label: "⏳ Pending" },
    EXPIRED: { bg: "#1e1b4b", color: "#6366f1", label: "Expired" },
  };
  const c = cfg[status] || cfg.EXPIRED;
  return (
    <span style={{ background: c.bg, color: c.color, borderRadius: 6, padding: "2px 8px", fontSize: 11, fontWeight: 700, border: `1px solid ${c.color}30` }}>
      {c.label}
    </span>
  );
}

function RoomCard({ report, onClick }) {
  const blockColors = {
    "A Block": "#3b82f6", "B Block": "#8b5cf6", "C Block": "#06b6d4",
    "D Block": "#f59e0b", "Lab Block": "#10b981", "TP Block": "#ef4444",
    "MBA Block": "#ec4899", "Medical Block": "#14b8a6",
  };
  const accent = blockColors[report.block] || "#3b82f6";

  return (
    <div onClick={() => onClick(report)} style={{
      background: "linear-gradient(145deg, #1e293b, #0f172a)",
      border: `1px solid #1e293b`,
      borderTop: `3px solid ${accent}`,
      borderRadius: 16,
      padding: 18,
      cursor: "pointer",
      transition: "transform 0.2s, box-shadow 0.2s",
      position: "relative",
      overflow: "hidden",
    }}
      onMouseEnter={e => { e.currentTarget.style.transform = "translateY(-4px)"; e.currentTarget.style.boxShadow = `0 12px 40px ${accent}30`; }}
      onMouseLeave={e => { e.currentTarget.style.transform = "translateY(0)"; e.currentTarget.style.boxShadow = "none"; }}
    >
      <div style={{ position: "absolute", top: 10, right: 10 }}>
        <StatusBadge status={report.status} />
      </div>
      <div style={{ fontSize: 22, fontWeight: 800, color: "#f1f5f9", fontFamily: "'DM Mono', monospace", letterSpacing: -0.5 }}>
        {report.roomNumber}
      </div>
      <div style={{ color: accent, fontSize: 12, fontWeight: 600, marginTop: 2, marginBottom: 10 }}>
        {report.block} · Floor {report.floor}
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
        <div style={{ color: "#94a3b8", fontSize: 12 }}>👥 {report.capacity} seats</div>
        <div style={{ color: "#94a3b8", fontSize: 12 }}>🕐 {report.timeSlot}</div>
        {report.note && <div style={{ color: "#64748b", fontSize: 11, fontStyle: "italic", marginTop: 2 }}>"{report.note}"</div>}
      </div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: 12, paddingTop: 10, borderTop: "1px solid #1e293b" }}>
        <span style={{ color: "#64748b", fontSize: 12 }}>▲ {report.upvotes} confirms</span>
        {report.status === "ACTIVE" && report.expiresAt && <CountdownBadge expiresAt={report.expiresAt} />}
      </div>
    </div>
  );
}

function Modal({ report, onClose, currentUser, onUpvote }) {
  if (!report) return null;
  const hasUpvoted = currentUser && report.upvotedBy.includes(currentUser.id);
  return (
    <div onClick={onClose} style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.75)", zIndex: 1000, display: "flex", alignItems: "center", justifyContent: "center", padding: 16 }}>
      <div onClick={e => e.stopPropagation()} style={{ background: "#1e293b", borderRadius: 20, padding: 28, width: "100%", maxWidth: 440, border: "1px solid #334155", boxShadow: "0 25px 80px rgba(0,0,0,0.6)" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 16 }}>
          <div>
            <div style={{ fontSize: 28, fontWeight: 900, color: "#f1f5f9", fontFamily: "'DM Mono', monospace" }}>{report.roomNumber}</div>
            <div style={{ color: "#3b82f6", fontSize: 13, fontWeight: 600 }}>{report.block}</div>
          </div>
          <button onClick={onClose} style={{ background: "#0f172a", border: "none", color: "#94a3b8", borderRadius: 8, padding: "4px 10px", cursor: "pointer", fontSize: 18 }}>✕</button>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginBottom: 16 }}>
          {[["Floor", report.floor], ["Capacity", report.capacity + " seats"], ["Time Slot", report.timeSlot], ["Status", report.status]].map(([k,v]) => (
            <div key={k} style={{ background: "#0f172a", borderRadius: 10, padding: "10px 12px" }}>
              <div style={{ color: "#64748b", fontSize: 11, marginBottom: 2 }}>{k}</div>
              <div style={{ color: "#f1f5f9", fontSize: 13, fontWeight: 600 }}>{v}</div>
            </div>
          ))}
        </div>
        {report.note && (
          <div style={{ background: "#0f172a", borderRadius: 10, padding: "10px 14px", marginBottom: 16, color: "#94a3b8", fontSize: 13, fontStyle: "italic" }}>
            💬 "{report.note}"
          </div>
        )}
        {report.status === "ACTIVE" && report.expiresAt && (
          <div style={{ background: "#0f172a", borderRadius: 10, padding: "10px 14px", marginBottom: 16, textAlign: "center" }}>
            <CountdownBadge expiresAt={report.expiresAt} />
          </div>
        )}
        {report.status === "ACTIVE" && (
          <button
            onClick={() => { if (!currentUser) { alert("Login to upvote!"); return; } onUpvote(report.id); }}
            style={{
              width: "100%", padding: "12px", borderRadius: 12, border: "none",
              background: hasUpvoted ? "#052e16" : "linear-gradient(135deg, #22c55e, #16a34a)",
              color: hasUpvoted ? "#22c55e" : "#fff",
              fontWeight: 700, fontSize: 15, cursor: "pointer",
              border: hasUpvoted ? "1px solid #22c55e" : "none",
            }}
          >
            {hasUpvoted ? `✓ Confirmed (${report.upvotes})` : `▲ Confirm Still Free · ${report.upvotes}`}
          </button>
        )}
        {!currentUser && <div style={{ textAlign: "center", color: "#64748b", fontSize: 12, marginTop: 10 }}>Login to confirm this room</div>}
      </div>
    </div>
  );
}

function MapView({ reports }) {
  const activeByBlock = {};
  Object.keys(BLOCK_POSITIONS).forEach(b => { activeByBlock[b] = blockFreeCount(reports, b); });

  return (
    <div style={{ background: "#0f172a", borderRadius: 16, padding: 16, border: "1px solid #1e293b" }}>
      <div style={{ color: "#64748b", fontSize: 12, marginBottom: 10, textAlign: "center" }}>SRM IST Trichy · Campus Map (Simplified)</div>
      <svg viewBox="0 0 520 420" width="100%" style={{ maxHeight: 380 }}>
        <rect width="520" height="420" fill="#0a0f1a" rx="12" />
        {/* Roads */}
        <line x1="0" y1="150" x2="520" y2="150" stroke="#1e293b" strokeWidth="6" />
        <line x1="0" y1="270" x2="520" y2="270" stroke="#1e293b" strokeWidth="6" />
        <line x1="180" y1="0" x2="180" y2="420" stroke="#1e293b" strokeWidth="6" />
        <line x1="360" y1="0" x2="360" y2="420" stroke="#1e293b" strokeWidth="6" />

        {Object.entries(BLOCK_POSITIONS).map(([block, pos]) => {
          const free = activeByBlock[block] || 0;
          const color = free > 0 ? "#22c55e" : "#334155";
          const glow = free > 0 ? `drop-shadow(0 0 8px ${color})` : "none";
          return (
            <g key={block} style={{ filter: glow }}>
              <rect x={pos.x} y={pos.y} width={pos.w} height={pos.h} rx={10} fill={free > 0 ? "#052e16" : "#1e293b"} stroke={color} strokeWidth={free > 0 ? 2 : 1} />
              <text x={pos.x + pos.w / 2} y={pos.y + pos.h / 2 - 8} textAnchor="middle" fill={color} fontSize="12" fontWeight="700">{block.replace(" Block","")}</text>
              <text x={pos.x + pos.w / 2} y={pos.y + pos.h / 2 + 10} textAnchor="middle" fill={free > 0 ? "#86efac" : "#475569"} fontSize="11">
                {free > 0 ? `${free} free` : "No reports"}
              </text>
            </g>
          );
        })}
        {/* Legend */}
        <rect x="20" y="390" width="12" height="12" rx="3" fill="#22c55e" />
        <text x="36" y="401" fill="#64748b" fontSize="10">Rooms available</text>
        <rect x="140" y="390" width="12" height="12" rx="3" fill="#334155" />
        <text x="156" y="401" fill="#64748b" fontSize="10">No reports</text>
      </svg>
    </div>
  );
}

function ReportModal({ onClose, onSubmit, currentUser }) {
  const [form, setForm] = useState({ block: "A Block", roomNumber: "", floor: 1, capacity: "30-60", timeSlot: "10:00 AM – 11:00 AM", note: "" });
  const [submitted, setSubmitted] = useState(false);

  function handleSubmit() {
    if (!form.roomNumber.trim()) { alert("Enter a room number"); return; }
    onSubmit(form);
    setSubmitted(true);
    setTimeout(() => { onClose(); }, 1800);
  }

  return (
    <div onClick={onClose} style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.8)", zIndex: 1000, display: "flex", alignItems: "flex-end", justifyContent: "center", padding: 0 }}>
      <div onClick={e => e.stopPropagation()} style={{ background: "#1e293b", borderRadius: "20px 20px 0 0", padding: 28, width: "100%", maxWidth: 480, border: "1px solid #334155", borderBottom: "none" }}>
        {submitted ? (
          <div style={{ textAlign: "center", padding: "20px 0" }}>
            <div style={{ fontSize: 40, marginBottom: 10 }}>🎉</div>
            <div style={{ color: "#22c55e", fontWeight: 700, fontSize: 18 }}>Report submitted!</div>
            <div style={{ color: "#64748b", fontSize: 13, marginTop: 6 }}>Under review by admin.</div>
          </div>
        ) : (
          <>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
              <div style={{ color: "#f1f5f9", fontWeight: 800, fontSize: 18 }}>Report Free Room</div>
              <button onClick={onClose} style={{ background: "#0f172a", border: "none", color: "#94a3b8", borderRadius: 8, padding: "4px 10px", cursor: "pointer" }}>✕</button>
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
              {[
                ["Block", <select value={form.block} onChange={e => setForm(f => ({...f, block: e.target.value}))} style={inputStyle}>{BLOCKS.slice(1).map(b => <option key={b}>{b}</option>)}</select>],
                ["Room Number", <input value={form.roomNumber} onChange={e => setForm(f => ({...f, roomNumber: e.target.value}))} placeholder="e.g. A-101" style={inputStyle} />],
                ["Floor", <select value={form.floor} onChange={e => setForm(f => ({...f, floor: +e.target.value}))} style={inputStyle}>{[0,1,2,3,4,5].map(n => <option key={n} value={n}>{n === 0 ? "Ground" : n}</option>)}</select>],
                ["Capacity", <select value={form.capacity} onChange={e => setForm(f => ({...f, capacity: e.target.value}))} style={inputStyle}>{CAPACITIES.slice(1).map(c => <option key={c}>{c}</option>)}</select>],
                ["Time Slot", <select value={form.timeSlot} onChange={e => setForm(f => ({...f, timeSlot: e.target.value}))} style={inputStyle}>{TIME_SLOTS.slice(2).map(t => <option key={t}>{t}</option>)}</select>],
                ["Note (optional)", <input value={form.note} onChange={e => setForm(f => ({...f, note: e.target.value}))} placeholder="e.g. Lights on, no one inside" style={inputStyle} />],
              ].map(([label, el]) => (
                <div key={label}>
                  <div style={{ color: "#94a3b8", fontSize: 12, marginBottom: 4 }}>{label}</div>
                  {el}
                </div>
              ))}
              <button onClick={handleSubmit} style={{ marginTop: 8, width: "100%", padding: "14px", borderRadius: 12, border: "none", background: "linear-gradient(135deg, #3b82f6, #1d4ed8)", color: "#fff", fontWeight: 800, fontSize: 15, cursor: "pointer", letterSpacing: 0.3 }}>
                Submit Report
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

const inputStyle = { width: "100%", background: "#0f172a", border: "1px solid #334155", borderRadius: 10, padding: "10px 12px", color: "#f1f5f9", fontSize: 13, outline: "none", boxSizing: "border-box" };

function AdminDashboard({ reports, onApprove, onReject, onExpire, onBack }) {
  const pending = reports.filter(r => r.status === "PENDING");
  const active = reports.filter(r => r.status === "ACTIVE");
  const today = reports.filter(r => r.reportedAt > Date.now() - 86400000);

  return (
    <div style={{ minHeight: "100vh", background: "#0f172a", color: "#f1f5f9", padding: 24 }}>
      <div style={{ maxWidth: 900, margin: "0 auto" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 24 }}>
          <button onClick={onBack} style={{ background: "#1e293b", border: "none", color: "#94a3b8", borderRadius: 8, padding: "6px 14px", cursor: "pointer" }}>← Back</button>
          <div style={{ fontWeight: 900, fontSize: 22, color: "#f1f5f9" }}>Admin Dashboard</div>
          <span style={{ background: "#7c3aed20", color: "#a78bfa", borderRadius: 6, padding: "2px 8px", fontSize: 11, fontWeight: 700 }}>ADMIN</span>
        </div>

        {/* Stats */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 12, marginBottom: 24 }}>
          {[["Reports Today", today.length, "#3b82f6"], ["Active Free Rooms", active.length, "#22c55e"], ["Pending Review", pending.length, "#eab308"]].map(([label, val, color]) => (
            <div key={label} style={{ background: "#1e293b", borderRadius: 14, padding: "16px 20px", border: `1px solid ${color}30` }}>
              <div style={{ fontSize: 28, fontWeight: 900, color, fontFamily: "monospace" }}>{val}</div>
              <div style={{ color: "#64748b", fontSize: 12, marginTop: 4 }}>{label}</div>
            </div>
          ))}
        </div>

        {/* Pending */}
        <div style={{ marginBottom: 28 }}>
          <div style={{ fontWeight: 700, fontSize: 16, marginBottom: 12, color: "#eab308" }}>⏳ Pending Approval ({pending.length})</div>
          {pending.length === 0 ? <div style={{ color: "#475569", fontSize: 13 }}>No pending reports.</div> :
            pending.map(r => (
              <div key={r.id} style={{ background: "#1e293b", borderRadius: 12, padding: "14px 16px", marginBottom: 8, display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 8 }}>
                <div>
                  <span style={{ fontWeight: 800, fontFamily: "monospace", color: "#f1f5f9" }}>{r.roomNumber}</span>
                  <span style={{ color: "#64748b", fontSize: 12, marginLeft: 8 }}>{r.block} · {r.timeSlot}</span>
                  {r.note && <span style={{ color: "#475569", fontSize: 11, marginLeft: 8, fontStyle: "italic" }}>"{r.note}"</span>}
                </div>
                <div style={{ display: "flex", gap: 8 }}>
                  <button onClick={() => onApprove(r.id)} style={{ background: "#052e16", border: "1px solid #22c55e", color: "#22c55e", borderRadius: 8, padding: "6px 14px", cursor: "pointer", fontWeight: 700, fontSize: 13 }}>Approve</button>
                  <button onClick={() => onReject(r.id)} style={{ background: "#1a0505", border: "1px solid #ef4444", color: "#ef4444", borderRadius: 8, padding: "6px 14px", cursor: "pointer", fontWeight: 700, fontSize: 13 }}>Reject</button>
                </div>
              </div>
            ))
          }
        </div>

        {/* Active */}
        <div>
          <div style={{ fontWeight: 700, fontSize: 16, marginBottom: 12, color: "#22c55e" }}>✓ Active Rooms ({active.length})</div>
          {active.map(r => (
            <div key={r.id} style={{ background: "#1e293b", borderRadius: 12, padding: "14px 16px", marginBottom: 8, display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 8 }}>
              <div>
                <span style={{ fontWeight: 800, fontFamily: "monospace", color: "#f1f5f9" }}>{r.roomNumber}</span>
                <span style={{ color: "#64748b", fontSize: 12, marginLeft: 8 }}>{r.block} · ▲ {r.upvotes}</span>
                {r.expiresAt && <span style={{ marginLeft: 8 }}><CountdownBadge expiresAt={r.expiresAt} /></span>}
              </div>
              <button onClick={() => onExpire(r.id)} style={{ background: "#0f172a", border: "1px solid #475569", color: "#94a3b8", borderRadius: 8, padding: "6px 14px", cursor: "pointer", fontSize: 13 }}>Expire</button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ─── MAIN APP ─────────────────────────────────────────────────────────────────
export default function App() {
  const [reports, setReports] = useState(SEED_REPORTS);
  const [view, setView] = useState("grid"); // grid | map
  const [page, setPage] = useState("home"); // home | admin
  const [selectedReport, setSelectedReport] = useState(null);
  const [showReportModal, setShowReportModal] = useState(false);
  const [showLoginPrompt, setShowLoginPrompt] = useState(false);
  const [currentUser, setCurrentUser] = useState(null);
  const [filterBlock, setFilterBlock] = useState("All Blocks");
  const [filterCapacity, setFilterCapacity] = useState("All Sizes");
  const [filterSlot, setFilterSlot] = useState("All Slots");
  const [search, setSearch] = useState("");

  // Auto-expire check
  useEffect(() => {
    const t = setInterval(() => {
      setReports(rs => rs.map(r => r.status === "ACTIVE" && r.expiresAt && r.expiresAt < Date.now() ? {...r, status: "EXPIRED"} : r));
    }, 5000);
    return () => clearInterval(t);
  }, []);

  const filteredReports = reports.filter(r => {
    if (r.status !== "ACTIVE") return false;
    if (filterBlock !== "All Blocks" && r.block !== filterBlock) return false;
    if (filterCapacity !== "All Sizes" && r.capacity !== filterCapacity) return false;
    if (filterSlot !== "All Slots" && filterSlot !== "Current Slot" && r.timeSlot !== filterSlot) return false;
    if (search && !r.roomNumber.toLowerCase().includes(search.toLowerCase()) && !r.block.toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  });

  function handleUpvote(id) {
    setReports(rs => rs.map(r => {
      if (r.id !== id || !currentUser) return r;
      const has = r.upvotedBy.includes(currentUser.id);
      return { ...r, upvotes: has ? r.upvotes - 1 : r.upvotes + 1, upvotedBy: has ? r.upvotedBy.filter(x => x !== currentUser.id) : [...r.upvotedBy, currentUser.id] };
    }));
    setSelectedReport(prev => {
      if (!prev || prev.id !== id || !currentUser) return prev;
      const has = prev.upvotedBy.includes(currentUser.id);
      return { ...prev, upvotes: has ? prev.upvotes - 1 : prev.upvotes + 1, upvotedBy: has ? prev.upvotedBy.filter(x => x !== currentUser.id) : [...prev.upvotedBy, currentUser.id] };
    });
  }

  function handleSubmitReport(form) {
    const newReport = { id: Date.now().toString(), ...form, reportedBy: currentUser.id, reportedAt: Date.now(), approvedAt: null, expiresAt: null, status: "PENDING", upvotes: 0, upvotedBy: [] };
    setReports(rs => [newReport, ...rs]);
  }

  function handleApprove(id) {
    setReports(rs => rs.map(r => r.id === id ? { ...r, status: "ACTIVE", approvedAt: Date.now(), expiresAt: Date.now() + 60 * 60000 } : r));
  }
  function handleReject(id) { setReports(rs => rs.map(r => r.id === id ? { ...r, status: "REJECTED" } : r)); }
  function handleExpire(id) { setReports(rs => rs.map(r => r.id === id ? { ...r, status: "EXPIRED" } : r)); }

  const pillStyle = (active) => ({
    padding: "6px 14px", borderRadius: 20, border: `1px solid ${active ? "#3b82f6" : "#1e293b"}`,
    background: active ? "#1e3a5f" : "#1e293b", color: active ? "#60a5fa" : "#94a3b8",
    fontSize: 12, fontWeight: 600, cursor: "pointer", whiteSpace: "nowrap",
  });

  if (page === "admin") {
    return <AdminDashboard reports={reports} onApprove={handleApprove} onReject={handleReject} onExpire={handleExpire} onBack={() => setPage("home")} />;
  }

  return (
    <div style={{ minHeight: "100vh", background: "#0f172a", color: "#f1f5f9", fontFamily: "'Outfit', 'DM Sans', sans-serif" }}>
      {/* Header */}
      <div style={{ position: "sticky", top: 0, zIndex: 100, background: "#0f172a", borderBottom: "1px solid #1e293b", padding: "12px 20px", display: "flex", alignItems: "center", gap: 12, flexWrap: "wrap" }}>
        <div style={{ fontWeight: 900, fontSize: 18, color: "#f1f5f9", letterSpacing: -0.5, whiteSpace: "nowrap" }}>
          <span style={{ color: "#3b82f6" }}>Free</span>Class
          <span style={{ color: "#475569", fontWeight: 400, fontSize: 13, marginLeft: 6 }}>· SRM Trichy</span>
        </div>
        <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search rooms or blocks..." style={{ flex: 1, minWidth: 140, background: "#1e293b", border: "1px solid #334155", borderRadius: 10, padding: "8px 14px", color: "#f1f5f9", fontSize: 13, outline: "none" }} />
        <div style={{ display: "flex", gap: 8, marginLeft: "auto" }}>
          {!currentUser ? (
            <button onClick={() => setCurrentUser({ id: "demo_user", name: "Demo Student", email: "demo@srmist.edu.in" })} style={{ background: "#1d4ed8", border: "none", color: "#fff", borderRadius: 10, padding: "8px 16px", cursor: "pointer", fontWeight: 700, fontSize: 13 }}>Login (Demo)</button>
          ) : (
            <>
              <span style={{ background: "#1e293b", borderRadius: 10, padding: "8px 12px", fontSize: 12, color: "#94a3b8" }}>👋 {currentUser.name}</span>
              <button onClick={() => setCurrentUser(null)} style={{ background: "#1e293b", border: "1px solid #334155", color: "#94a3b8", borderRadius: 10, padding: "8px 12px", cursor: "pointer", fontSize: 12 }}>Logout</button>
              <button onClick={() => setPage("admin")} style={{ background: "#0f172a", border: "1px solid #7c3aed", color: "#a78bfa", borderRadius: 10, padding: "8px 12px", cursor: "pointer", fontSize: 12, fontWeight: 700 }}>Admin</button>
            </>
          )}
        </div>
      </div>

      <div style={{ maxWidth: 1100, margin: "0 auto", padding: "20px 16px" }}>
        {/* Filters */}
        <div style={{ overflowX: "auto", paddingBottom: 8, marginBottom: 16 }}>
          <div style={{ display: "flex", gap: 8, minWidth: "max-content" }}>
            <span style={{ color: "#475569", fontSize: 12, alignSelf: "center", marginRight: 4 }}>Filter:</span>
            {BLOCKS.map(b => <button key={b} style={pillStyle(filterBlock === b)} onClick={() => setFilterBlock(b)}>{b}</button>)}
            <span style={{ borderLeft: "1px solid #1e293b", margin: "0 4px" }} />
            {CAPACITIES.map(c => <button key={c} style={pillStyle(filterCapacity === c)} onClick={() => setFilterCapacity(c)}>{c}</button>)}
            <span style={{ borderLeft: "1px solid #1e293b", margin: "0 4px" }} />
            {TIME_SLOTS.map(t => <button key={t} style={pillStyle(filterSlot === t)} onClick={() => setFilterSlot(t)}>{t}</button>)}
          </div>
        </div>

        {/* View toggle + count */}
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 20 }}>
          <div style={{ color: "#64748b", fontSize: 13 }}>
            <span style={{ color: "#22c55e", fontWeight: 700 }}>{filteredReports.length}</span> free rooms found
          </div>
          <div style={{ display: "flex", background: "#1e293b", borderRadius: 10, padding: 3, gap: 2 }}>
            {[["grid","▦ Grid"], ["map","⬡ Map"]].map(([v, label]) => (
              <button key={v} onClick={() => setView(v)} style={{ padding: "6px 14px", borderRadius: 8, border: "none", background: view === v ? "#3b82f6" : "transparent", color: view === v ? "#fff" : "#64748b", fontWeight: 600, fontSize: 13, cursor: "pointer" }}>{label}</button>
            ))}
          </div>
        </div>

        {/* Content */}
        {view === "map" ? (
          <MapView reports={reports} />
        ) : filteredReports.length === 0 ? (
          <div style={{ textAlign: "center", padding: "60px 20px" }}>
            <div style={{ fontSize: 48, marginBottom: 12 }}>🏫</div>
            <div style={{ color: "#94a3b8", fontWeight: 700, fontSize: 18, marginBottom: 6 }}>No free rooms reported yet</div>
            <div style={{ color: "#475569", fontSize: 14, marginBottom: 20 }}>Be the first to report a vacant classroom!</div>
            <button onClick={() => currentUser ? setShowReportModal(true) : setShowLoginPrompt(true)} style={{ background: "linear-gradient(135deg, #3b82f6, #1d4ed8)", border: "none", color: "#fff", borderRadius: 12, padding: "12px 24px", cursor: "pointer", fontWeight: 700, fontSize: 15 }}>+ Report a Free Room</button>
          </div>
        ) : (
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(220px, 1fr))", gap: 14 }}>
            {filteredReports.map(r => <RoomCard key={r.id} report={r} onClick={setSelectedReport} />)}
          </div>
        )}
      </div>

      {/* FAB */}
      <button
        onClick={() => currentUser ? setShowReportModal(true) : setShowLoginPrompt(true)}
        style={{ position: "fixed", bottom: 28, right: 24, background: "linear-gradient(135deg, #3b82f6, #1d4ed8)", border: "none", color: "#fff", borderRadius: 20, padding: "14px 22px", cursor: "pointer", fontWeight: 800, fontSize: 15, boxShadow: "0 8px 32px #3b82f680", zIndex: 200, letterSpacing: 0.3 }}
      >
        + Report Free Room
      </button>

      {/* Login Prompt */}
      {showLoginPrompt && (
        <div onClick={() => setShowLoginPrompt(false)} style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.7)", zIndex: 1000, display: "flex", alignItems: "center", justifyContent: "center" }}>
          <div onClick={e => e.stopPropagation()} style={{ background: "#1e293b", borderRadius: 20, padding: 32, maxWidth: 360, textAlign: "center", border: "1px solid #334155" }}>
            <div style={{ fontSize: 36, marginBottom: 12 }}>🔐</div>
            <div style={{ fontWeight: 800, fontSize: 18, marginBottom: 6 }}>Login Required</div>
            <div style={{ color: "#94a3b8", fontSize: 14, marginBottom: 20 }}>Login with your SRM email to report free rooms.</div>
            <button onClick={() => { setCurrentUser({ id: "demo_user", name: "Demo Student", email: "demo@srmist.edu.in" }); setShowLoginPrompt(false); }} style={{ width: "100%", padding: "12px", borderRadius: 12, border: "none", background: "linear-gradient(135deg, #3b82f6, #1d4ed8)", color: "#fff", fontWeight: 700, fontSize: 15, cursor: "pointer", marginBottom: 10 }}>
              Login with Google (Demo)
            </button>
            <button onClick={() => setShowLoginPrompt(false)} style={{ background: "none", border: "none", color: "#64748b", cursor: "pointer", fontSize: 13 }}>Cancel</button>
          </div>
        </div>
      )}

      {/* Modals */}
      {selectedReport && <Modal report={selectedReport} onClose={() => setSelectedReport(null)} currentUser={currentUser} onUpvote={handleUpvote} />}
      {showReportModal && <ReportModal onClose={() => setShowReportModal(false)} onSubmit={handleSubmitReport} currentUser={currentUser} />}
    </div>
  );
}
