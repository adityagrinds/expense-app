import { useState, useEffect, useRef, useMemo } from "react";

// ── Google Fonts via style injection ─────────────────────────────────
const FontLoader = () => {
  useEffect(() => {
    const link = document.createElement("link");
    link.href = "https://fonts.googleapis.com/css2?family=Bebas+Neue&family=Manrope:wght@300;400;500;600;700;800&family=JetBrains+Mono:wght@400;700&display=swap";
    link.rel = "stylesheet";
    document.head.appendChild(link);
  }, []);
  return null;
};

// ── Constants ────────────────────────────────────────────────────────
const CATEGORIES = [
  { id: "food",       label: "Food & Dining",    icon: "🍜", color: "#ff6b6b" },
  { id: "transport",  label: "Transport",         icon: "🚗", color: "#ffd93d" },
  { id: "shopping",   label: "Shopping",          icon: "🛍️", color: "#c77dff" },
  { id: "health",     label: "Health",            icon: "💊", color: "#4cc9f0" },
  { id: "housing",    label: "Housing & Bills",   icon: "🏠", color: "#f77f00" },
  { id: "entertain",  label: "Entertainment",     icon: "🎮", color: "#06d6a0" },
  { id: "education",  label: "Education",         icon: "📚", color: "#48cae4" },
  { id: "other",      label: "Other",             icon: "📦", color: "#adb5bd" },
];

const MONTHS = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];

// ── Theme Tokens ─────────────────────────────────────────────────────
const themes = {
  dark: {
    bg:           "#070714",
    bgCard:       "rgba(255,255,255,0.03)",
    bgInput:      "rgba(0,0,0,0.4)",
    bgHover:      "rgba(255,255,255,0.05)",
    border:       "rgba(255,255,255,0.07)",
    borderFocus:  "rgba(0,230,255,0.5)",
    text:         "#f0f4ff",
    textSub:      "rgba(240,244,255,0.5)",
    textDim:      "rgba(240,244,255,0.25)",
    accent:       "#00e6ff",
    accentGlow:   "rgba(0,230,255,0.2)",
    positive:     "#00ffb3",
    danger:       "#ff4d6d",
    orb1:         "rgba(0,230,255,0.06)",
    orb2:         "rgba(200,100,255,0.06)",
    shadow:       "rgba(0,0,0,0.6)",
  },
  light: {
    bg:           "#f0f4f8",
    bgCard:       "rgba(255,255,255,0.85)",
    bgInput:      "rgba(255,255,255,0.9)",
    bgHover:      "rgba(0,0,0,0.03)",
    border:       "rgba(0,0,0,0.08)",
    borderFocus:  "rgba(0,140,200,0.5)",
    text:         "#0d1117",
    textSub:      "rgba(13,17,23,0.55)",
    textDim:      "rgba(13,17,23,0.3)",
    accent:       "#0077b6",
    accentGlow:   "rgba(0,119,182,0.15)",
    positive:     "#007f5f",
    danger:       "#d62828",
    orb1:         "rgba(0,119,182,0.06)",
    orb2:         "rgba(160,60,220,0.05)",
    shadow:       "rgba(0,0,0,0.12)",
  }
};

// ── Donut Chart ──────────────────────────────────────────────────────
function DonutChart({ data, total, t }) {
  const size = 200, cx = 100, cy = 100, r = 72, stroke = 24;
  const circ = 2 * Math.PI * r;
  let cumulative = 0;

  const slices = data.map(d => {
    const pct   = total > 0 ? d.amount / total : 0;
    const dash  = pct * circ;
    const offset = circ - cumulative * circ;
    cumulative  += pct;
    return { ...d, dash, offset };
  });

  return (
    <svg viewBox={`0 0 ${size} ${size}`} style={{ width: "100%", height: "100%" }}>
      <defs>
        {slices.map(s => (
          <filter key={s.id} id={`glow-${s.id}`}>
            <feGaussianBlur stdDeviation="3" result="coloredBlur"/>
            <feMerge><feMergeNode in="coloredBlur"/><feMergeNode in="SourceGraphic"/></feMerge>
          </filter>
        ))}
      </defs>
      {/* Track */}
      <circle cx={cx} cy={cy} r={r} fill="none"
        stroke={t.border} strokeWidth={stroke} />

      {/* Slices */}
      {slices.map(s => s.amount > 0 && (
        <circle key={s.id}
          cx={cx} cy={cy} r={r}
          fill="none"
          stroke={s.color}
          strokeWidth={stroke}
          strokeDasharray={`${s.dash} ${circ}`}
          strokeDashoffset={s.offset}
          strokeLinecap="butt"
          filter={`url(#glow-${s.id})`}
          style={{ transition: "stroke-dasharray 0.8s cubic-bezier(0.16,1,0.3,1)", transformOrigin: "center", transform: "rotate(-90deg)" }}
        />
      ))}

      {/* Center text */}
      <text x={cx} y={cy - 8} textAnchor="middle" fill={t.textSub} fontSize="10"
        style={{ fontFamily: "Manrope", fontWeight: 600 }}>TOTAL</text>
      <text x={cx} y={cy + 12} textAnchor="middle" fill={t.text} fontSize="18"
        style={{ fontFamily: "JetBrains Mono", fontWeight: 700 }}>
        ₹{total >= 1000 ? (total/1000).toFixed(1)+"k" : total.toFixed(0)}
      </text>
    </svg>
  );
}

// ── Bar Spark ─────────────────────────────────────────────────────────
function BarSpark({ values, color, t }) {
  const max = Math.max(...values, 1);
  return (
    <div style={{ display:"flex", alignItems:"flex-end", gap:3, height:48 }}>
      {values.map((v, i) => (
        <div key={i} style={{
          flex: 1,
          height: `${(v/max)*100}%`,
          minHeight: 2,
          background: v > 0 ? color : t.border,
          borderRadius: 3,
          transition: "height 0.6s cubic-bezier(0.16,1,0.3,1)",
          boxShadow: v > 0 ? `0 0 8px ${color}55` : "none",
        }} />
      ))}
    </div>
  );
}

// ── Mini Progress Bar ─────────────────────────────────────────────────
function ProgressBar({ pct, color }) {
  return (
    <div style={{ height: 4, background: "rgba(255,255,255,0.07)", borderRadius: 99, overflow:"hidden" }}>
      <div style={{
        height: "100%",
        width: `${Math.min(pct,100)}%`,
        background: color,
        borderRadius: 99,
        boxShadow: `0 0 8px ${color}66`,
        transition: "width 0.8s cubic-bezier(0.16,1,0.3,1)",
      }} />
    </div>
  );
}

// ── Main App ─────────────────────────────────────────────────────────
export default function ExpenseCalculator() {
  const [dark, setDark]           = useState(true);
  const [expenses, setExpenses]   = useState(() => {
    try { return JSON.parse(localStorage.getItem("xpns_v2") || "[]"); } catch { return []; }
  });
  const [budget, setBudget]       = useState(() => Number(localStorage.getItem("xpns_budget") || 30000));
  const [editBudget, setEditBudget] = useState(false);
  const [budgetInput, setBudgetInput] = useState("");
  const [form, setForm]           = useState({ desc:"", amount:"", category:"food", date: new Date().toISOString().split("T")[0] });
  const [activeTab, setActiveTab] = useState("dashboard");
  const [filterCat, setFilterCat] = useState("all");
  const [sortBy, setSortBy]       = useState("date");
  const [editId, setEditId]       = useState(null);
  const [toast, setToast]         = useState(null);
  const [animIn, setAnimIn]       = useState(false);
  const inputRef = useRef();

  const t = themes[dark ? "dark" : "light"];

  useEffect(() => { setAnimIn(true); }, []);
  useEffect(() => { localStorage.setItem("xpns_v2", JSON.stringify(expenses)); }, [expenses]);
  useEffect(() => { localStorage.setItem("xpns_budget", budget); }, [budget]);

  const showToast = (msg, type="success") => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 2800);
  };

  // ── Derived data ────────────────────────────────────────────────────
  const now      = new Date();
  const thisMonth = expenses.filter(e => {
    const d = new Date(e.date);
    return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
  });

  const totalThisMonth = thisMonth.reduce((s,e) => s + e.amount, 0);
  const totalAll       = expenses.reduce((s,e) => s + e.amount, 0);
  const remaining      = budget - totalThisMonth;
  const budgetPct      = Math.min((totalThisMonth / budget) * 100, 100);

  // Category breakdown
  const catBreakdown = useMemo(() => CATEGORIES.map(cat => ({
    ...cat,
    amount: thisMonth.filter(e => e.category === cat.id).reduce((s,e) => s+e.amount, 0)
  })).filter(c => c.amount > 0).sort((a,b) => b.amount - a.amount), [thisMonth]);

  // Last 7 days spark
  const last7 = useMemo(() => {
    const days = Array(7).fill(0);
    const today = new Date(); today.setHours(0,0,0,0);
    expenses.forEach(e => {
      const d = new Date(e.date); d.setHours(0,0,0,0);
      const diff = Math.floor((today - d) / 86400000);
      if (diff >= 0 && diff < 7) days[6-diff] += e.amount;
    });
    return days;
  }, [expenses]);

  // Monthly history
  const monthlyHistory = useMemo(() => {
    const map = {};
    expenses.forEach(e => {
      const d = new Date(e.date);
      const key = `${d.getFullYear()}-${d.getMonth()}`;
      map[key] = (map[key]||0) + e.amount;
    });
    return Object.entries(map).slice(-6).map(([k,v]) => {
      const [y,m] = k.split("-");
      return { label: MONTHS[m], amount: v };
    });
  }, [expenses]);

  // Filtered/sorted expense list
  const displayExpenses = useMemo(() => {
    let list = filterCat === "all" ? [...expenses] : expenses.filter(e => e.category === filterCat);
    if (sortBy === "date")   list.sort((a,b) => new Date(b.date) - new Date(a.date));
    if (sortBy === "amount") list.sort((a,b) => b.amount - a.amount);
    if (sortBy === "cat")    list.sort((a,b) => a.category.localeCompare(b.category));
    return list;
  }, [expenses, filterCat, sortBy]);

  // ── Handlers ─────────────────────────────────────────────────────────
  const handleAdd = () => {
    if (!form.desc.trim() || !form.amount || Number(form.amount) <= 0) {
      showToast("Fill in all fields correctly!", "error"); return;
    }
    if (editId !== null) {
      setExpenses(prev => prev.map(e => e.id === editId
        ? { ...e, desc: form.desc, amount: Number(form.amount), category: form.category, date: form.date }
        : e));
      setEditId(null);
      showToast("Expense updated ✓");
    } else {
      setExpenses(prev => [...prev, {
        id: Date.now(), desc: form.desc, amount: Number(form.amount),
        category: form.category, date: form.date,
        ts: Date.now()
      }]);
      showToast("Expense added ✓");
    }
    setForm({ desc:"", amount:"", category:"food", date: new Date().toISOString().split("T")[0] });
    inputRef.current?.focus();
  };

  const handleEdit = (e) => {
    setForm({ desc: e.desc, amount: String(e.amount), category: e.category, date: e.date });
    setEditId(e.id);
    setActiveTab("add");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleDelete = (id) => {
    setExpenses(prev => prev.filter(e => e.id !== id));
    showToast("Deleted!", "error");
  };

  const handleBudgetSave = () => {
    const v = Number(budgetInput);
    if (v > 0) { setBudget(v); showToast("Budget updated ✓"); }
    setEditBudget(false);
  };

  const getCat = id => CATEGORIES.find(c => c.id === id) || CATEGORIES[7];

  // ── Styles ─────────────────────────────────────────────────────────
  const S = {
    app: {
      minHeight: "100vh",
      background: t.bg,
      color: t.text,
      fontFamily: "Manrope, sans-serif",
      transition: "background 0.4s, color 0.4s",
      paddingBottom: 60,
      position: "relative",
      overflowX: "hidden",
    },
    orb: (top,left,size,color) => ({
      position: "fixed", top, left,
      width: size, height: size,
      borderRadius: "50%",
      background: color,
      filter: "blur(100px)",
      pointerEvents: "none",
      zIndex: 0,
      animation: "orbPulse 8s ease-in-out infinite alternate",
    }),
    wrap: {
      position: "relative", zIndex: 1,
      maxWidth: 900,
      margin: "0 auto",
      padding: "0 20px",
    },
    card: (extra={}) => ({
      background: t.bgCard,
      border: `1px solid ${t.border}`,
      borderRadius: 20,
      backdropFilter: "blur(20px)",
      WebkitBackdropFilter: "blur(20px)",
      boxShadow: `0 8px 32px ${t.shadow}`,
      overflow: "hidden",
      ...extra,
    }),
    input: (extra={}) => ({
      width: "100%",
      background: t.bgInput,
      border: `1px solid ${t.border}`,
      borderRadius: 12,
      padding: "12px 16px",
      color: t.text,
      fontFamily: "Manrope, sans-serif",
      fontSize: 14,
      fontWeight: 500,
      outline: "none",
      transition: "border-color 0.2s, box-shadow 0.2s",
      boxSizing: "border-box",
      ...extra,
    }),
    label: {
      fontSize: 10,
      fontWeight: 700,
      textTransform: "uppercase",
      letterSpacing: 1.5,
      color: t.textDim,
      marginBottom: 6,
      display: "block",
    },
    btn: (bg, color="#000", extra={}) => ({
      background: bg,
      color,
      border: "none",
      borderRadius: 12,
      padding: "12px 22px",
      fontFamily: "Manrope, sans-serif",
      fontSize: 14,
      fontWeight: 700,
      cursor: "pointer",
      transition: "all 0.25s",
      letterSpacing: 0.3,
      ...extra,
    }),
    tab: (active) => ({
      background: active ? t.accent : "transparent",
      color: active ? "#000" : t.textSub,
      border: "none",
      borderRadius: 10,
      padding: "9px 18px",
      fontFamily: "Manrope, sans-serif",
      fontSize: 13,
      fontWeight: 700,
      cursor: "pointer",
      transition: "all 0.25s",
      whiteSpace: "nowrap",
      boxShadow: active ? `0 4px 16px ${t.accentGlow}` : "none",
    }),
  };

  // ── Render ───────────────────────────────────────────────────────────
  return (
    <>
      <FontLoader />
      <style>{`
        @keyframes orbPulse { 0%{opacity:0.6;transform:scale(1)} 100%{opacity:1;transform:scale(1.15)} }
        @keyframes slideUp  { from{opacity:0;transform:translateY(20px)} to{opacity:1;transform:translateY(0)} }
        @keyframes toastIn  { from{opacity:0;transform:translateX(100%)} to{opacity:1;transform:translateX(0)} }
        @keyframes toastOut { from{opacity:1;transform:translateX(0)} to{opacity:0;transform:translateX(100%)} }
        * { box-sizing: border-box; }
        input[type=number]::-webkit-inner-spin-button { -webkit-appearance:none; }
        input::placeholder { color: ${t.textDim}; }
        select option { background: #111; color: #fff; }
        ::-webkit-scrollbar { width: 4px; }
        ::-webkit-scrollbar-thumb { background: ${t.border}; border-radius: 99px; }
        .xcard:hover { border-color: rgba(255,255,255,0.14) !important; transform: translateY(-1px); }
        .xbtn:hover { transform: translateY(-2px); filter: brightness(1.1); }
        .xbtn:active { transform: scale(0.97); }
      `}</style>

      {/* Orbs */}
      <div style={S.orb("-10%","-5%","60vmin",t.orb1)} />
      <div style={S.orb("50%","70%","50vmin",t.orb2)} />

      <div style={S.app}>
        <div style={S.wrap}>

          {/* ── HEADER ─────────────────────────────────── */}
          <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", padding:"28px 0 24px" }}>
            <div>
              <div style={{ fontSize: 32, fontFamily:"Bebas Neue", letterSpacing:2, color: t.accent, lineHeight:1 }}>
                SPENDWISE
              </div>
              <div style={{ fontSize:12, color: t.textSub, marginTop:2, fontWeight:500 }}>
                Expense Intelligence Dashboard
              </div>
            </div>
            <div style={{ display:"flex", gap:10, alignItems:"center" }}>
              <button className="xbtn"
                onClick={() => setDark(d=>!d)}
                style={S.btn(t.bgCard, t.text, {
                  border:`1px solid ${t.border}`, borderRadius:12, padding:"10px 16px", fontSize:18
                })}>
                {dark ? "☀️" : "🌙"}
              </button>
            </div>
          </div>

          {/* ── NAV TABS ───────────────────────────────── */}
          <div style={{ display:"flex", gap:6, background: t.bgCard, border:`1px solid ${t.border}`, borderRadius:14, padding:5, marginBottom:24, overflowX:"auto" }}>
            {[["dashboard","📊 Dashboard"],["add","➕ Add Expense"],["history","📋 History"],["analytics","📈 Analytics"]].map(([id,label]) => (
              <button key={id} className="xbtn" style={S.tab(activeTab===id)} onClick={() => setActiveTab(id)}>{label}</button>
            ))}
          </div>

          {/* ══════════════════════════════════════════════
              DASHBOARD TAB
              ══════════════════════════════════════════════ */}
          {activeTab === "dashboard" && (
            <div style={{ animation:"slideUp 0.4s ease" }}>

              {/* Budget Hero */}
              <div className="xcard" style={{ ...S.card({ marginBottom:20, padding:28 }),
                background: `linear-gradient(135deg, rgba(0,230,255,0.08), rgba(150,50,255,0.06))`,
                borderColor: `rgba(0,230,255,0.2)`,
              }}>
                <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start", flexWrap:"wrap", gap:16 }}>
                  <div style={{ flex:1 }}>
                    <div style={S.label}>Monthly Budget</div>
                    <div style={{ display:"flex", alignItems:"center", gap:12, marginBottom:16 }}>
                      {editBudget ? (
                        <>
                          <input style={{ ...S.input({ width:140, fontSize:22, fontFamily:"JetBrains Mono", fontWeight:700, padding:"8px 12px" }),
                            borderColor: t.accent }}
                            type="number" value={budgetInput}
                            onChange={e => setBudgetInput(e.target.value)}
                            onKeyDown={e => e.key==="Enter" && handleBudgetSave()}
                            autoFocus
                          />
                          <button className="xbtn" style={S.btn(t.positive,"#000",{borderRadius:10,padding:"8px 16px"})} onClick={handleBudgetSave}>Save</button>
                          <button className="xbtn" style={S.btn(t.bgInput,t.text,{border:`1px solid ${t.border}`,borderRadius:10,padding:"8px 14px"})} onClick={()=>setEditBudget(false)}>✕</button>
                        </>
                      ) : (
                        <>
                          <div style={{ fontFamily:"JetBrains Mono", fontSize:36, fontWeight:700, color:t.text }}>
                            ₹{budget.toLocaleString("en-IN")}
                          </div>
                          <button className="xbtn" style={S.btn("transparent",t.textSub,{border:`1px solid ${t.border}`,borderRadius:8,padding:"5px 10px",fontSize:12})}
                            onClick={() => { setEditBudget(true); setBudgetInput(String(budget)); }}>
                            ✎ Edit
                          </button>
                        </>
                      )}
                    </div>

                    {/* Budget bar */}
                    <div style={{ marginBottom:10 }}>
                      <div style={{ display:"flex", justifyContent:"space-between", marginBottom:8 }}>
                        <span style={{ fontSize:12, color:t.textSub }}>Spent: <strong style={{color: budgetPct>80 ? t.danger : t.text}}>₹{totalThisMonth.toLocaleString("en-IN")}</strong></span>
                        <span style={{ fontSize:12, color:t.textSub }}>Left: <strong style={{color: remaining<0 ? t.danger : t.positive}}>₹{Math.abs(remaining).toLocaleString("en-IN")}{remaining<0?" over":""}</strong></span>
                      </div>
                      <div style={{ height:8, background:t.border, borderRadius:99, overflow:"hidden" }}>
                        <div style={{
                          height:"100%",
                          width: `${budgetPct}%`,
                          background: budgetPct > 90 ? `linear-gradient(90deg,${t.danger},#ff8800)` : budgetPct > 70 ? `linear-gradient(90deg,#ffd93d,${t.danger})` : `linear-gradient(90deg,${t.accent},${t.positive})`,
                          borderRadius:99,
                          boxShadow: `0 0 16px ${budgetPct>80?t.danger:t.accent}55`,
                          transition: "width 0.8s cubic-bezier(0.16,1,0.3,1)",
                        }} />
                      </div>
                      <div style={{ fontSize:11, color:t.textDim, marginTop:5, textAlign:"right" }}>{budgetPct.toFixed(1)}% used</div>
                    </div>
                  </div>

                  {/* Donut */}
                  <div style={{ width:160, height:160, flexShrink:0 }}>
                    <DonutChart data={catBreakdown} total={totalThisMonth} t={t} />
                  </div>
                </div>
              </div>

              {/* KPI Row */}
              <div style={{ display:"grid", gridTemplateColumns:"repeat(3,1fr)", gap:14, marginBottom:20 }}>
                {[
                  { label:"This Month", val:`₹${totalThisMonth.toLocaleString("en-IN")}`, sub:`${thisMonth.length} expenses`, color: t.accent },
                  { label:"Total Ever", val:`₹${totalAll.toLocaleString("en-IN")}`, sub:`${expenses.length} total`, color:"#c77dff" },
                  { label:"Avg / Day", val:`₹${totalThisMonth > 0 ? Math.round(totalThisMonth / new Date().getDate()).toLocaleString("en-IN") : "0"}`, sub:"this month", color:t.positive },
                ].map((k,i) => (
                  <div className="xcard" key={i} style={{ ...S.card({ padding:"20px 18px", transition:"all 0.25s" }) }}>
                    <div style={S.label}>{k.label}</div>
                    <div style={{ fontFamily:"JetBrains Mono", fontSize:22, fontWeight:700, color:k.color, marginBottom:4 }}>{k.val}</div>
                    <div style={{ fontSize:11, color:t.textDim }}>{k.sub}</div>
                  </div>
                ))}
              </div>

              {/* Spark + Top Category */}
              <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:14, marginBottom:20 }}>
                <div className="xcard" style={S.card({ padding:"20px 18px" })}>
                  <div style={S.label}>Last 7 Days</div>
                  <BarSpark values={last7} color={t.accent} t={t} />
                  <div style={{ display:"flex", justifyContent:"space-between", marginTop:8 }}>
                    {["7d ago","","","","","","Today"].map((l,i) => (
                      <div key={i} style={{ fontSize:9, color:t.textDim }}>{l}</div>
                    ))}
                  </div>
                </div>

                <div className="xcard" style={S.card({ padding:"20px 18px" })}>
                  <div style={S.label}>Top Categories</div>
                  <div style={{ display:"flex", flexDirection:"column", gap:10, marginTop:4 }}>
                    {catBreakdown.slice(0,3).map(c => (
                      <div key={c.id}>
                        <div style={{ display:"flex", justifyContent:"space-between", marginBottom:5 }}>
                          <span style={{ fontSize:12 }}>{c.icon} {c.label}</span>
                          <span style={{ fontFamily:"JetBrains Mono", fontSize:12, color:c.color }}>₹{c.amount.toLocaleString("en-IN")}</span>
                        </div>
                        <ProgressBar pct={(c.amount/totalThisMonth)*100} color={c.color} />
                      </div>
                    ))}
                    {catBreakdown.length === 0 && <div style={{ color:t.textDim, fontSize:13 }}>No data yet</div>}
                  </div>
                </div>
              </div>

              {/* Recent 3 */}
              <div className="xcard" style={S.card({ padding:"20px 18px" })}>
                <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:16 }}>
                  <div style={S.label}>Recent Expenses</div>
                  <button className="xbtn" style={S.btn("transparent",t.accent,{border:`1px solid ${t.border}`,borderRadius:8,padding:"5px 12px",fontSize:12})}
                    onClick={()=>setActiveTab("history")}>View All →</button>
                </div>
                {expenses.slice().sort((a,b)=>b.ts-a.ts).slice(0,4).map(e => {
                  const cat = getCat(e.category);
                  return (
                    <div key={e.id} style={{ display:"flex", alignItems:"center", gap:14, padding:"12px 0", borderBottom:`1px solid ${t.border}` }}>
                      <div style={{ width:36,height:36,borderRadius:10,background:`${cat.color}22`,display:"flex",alignItems:"center",justifyContent:"center",fontSize:18,flexShrink:0 }}>{cat.icon}</div>
                      <div style={{ flex:1, minWidth:0 }}>
                        <div style={{ fontWeight:600, fontSize:14, marginBottom:2 }}>{e.desc}</div>
                        <div style={{ fontSize:11, color:t.textDim }}>{cat.label} · {e.date}</div>
                      </div>
                      <div style={{ fontFamily:"JetBrains Mono", fontSize:16, fontWeight:700, color:t.text }}>₹{e.amount.toLocaleString("en-IN")}</div>
                    </div>
                  );
                })}
                {expenses.length === 0 && <div style={{ textAlign:"center", color:t.textDim, padding:20, fontSize:13 }}>No expenses yet. Add one! ✨</div>}
              </div>
            </div>
          )}

          {/* ══════════════════════════════════════════════
              ADD EXPENSE TAB
              ══════════════════════════════════════════════ */}
          {activeTab === "add" && (
            <div style={{ animation:"slideUp 0.4s ease" }}>
              <div className="xcard" style={S.card({ padding:28, maxWidth:560, margin:"0 auto" })}>
                {/* Top line */}
                <div style={{ height:3, background:`linear-gradient(90deg,${t.accent},${t.positive})`, borderRadius:99, marginBottom:28 }} />

                <div style={{ fontFamily:"Bebas Neue", fontSize:24, letterSpacing:2, marginBottom:24, color:t.accent }}>
                  {editId ? "✎ EDIT EXPENSE" : "✦ NEW EXPENSE"}
                </div>

                {/* Description */}
                <div style={{ marginBottom:18 }}>
                  <label style={S.label}>Description</label>
                  <input ref={inputRef}
                    style={S.input()}
                    placeholder="e.g. Dinner at restaurant..."
                    value={form.desc}
                    onChange={e => setForm(f=>({...f,desc:e.target.value}))}
                    onKeyDown={e => e.key==="Enter" && handleAdd()}
                    onFocus={e => e.target.style.borderColor=t.accent}
                    onBlur={e => e.target.style.borderColor=t.border}
                  />
                </div>

                {/* Amount + Date */}
                <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:14, marginBottom:18 }}>
                  <div>
                    <label style={S.label}>Amount (₹)</label>
                    <input
                      style={{ ...S.input(), fontFamily:"JetBrains Mono", fontWeight:700, fontSize:16 }}
                      type="number" placeholder="0.00"
                      value={form.amount}
                      onChange={e => setForm(f=>({...f,amount:e.target.value}))}
                      onKeyDown={e => e.key==="Enter" && handleAdd()}
                      onFocus={e => e.target.style.borderColor=t.accent}
                      onBlur={e => e.target.style.borderColor=t.border}
                    />
                  </div>
                  <div>
                    <label style={S.label}>Date</label>
                    <input
                      style={S.input()}
                      type="date" value={form.date}
                      onChange={e => setForm(f=>({...f,date:e.target.value}))}
                      onFocus={e => e.target.style.borderColor=t.accent}
                      onBlur={e => e.target.style.borderColor=t.border}
                    />
                  </div>
                </div>

                {/* Category grid */}
                <div style={{ marginBottom:24 }}>
                  <label style={S.label}>Category</label>
                  <div style={{ display:"grid", gridTemplateColumns:"repeat(4,1fr)", gap:8 }}>
                    {CATEGORIES.map(cat => (
                      <button key={cat.id} className="xbtn"
                        onClick={() => setForm(f=>({...f,category:cat.id}))}
                        style={{
                          background: form.category===cat.id ? `${cat.color}22` : t.bgInput,
                          border: `1px solid ${form.category===cat.id ? cat.color : t.border}`,
                          borderRadius:10, padding:"10px 6px",
                          cursor:"pointer", transition:"all 0.2s",
                          boxShadow: form.category===cat.id ? `0 0 12px ${cat.color}44` : "none",
                          display:"flex", flexDirection:"column", alignItems:"center", gap:4,
                        }}>
                        <span style={{ fontSize:20 }}>{cat.icon}</span>
                        <span style={{ fontSize:9, fontWeight:700, color: form.category===cat.id ? cat.color : t.textDim, letterSpacing:0.5 }}>
                          {cat.label.split(" ")[0].toUpperCase()}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Buttons */}
                <div style={{ display:"flex", gap:10 }}>
                  <button className="xbtn" style={{ ...S.btn(`linear-gradient(135deg,${t.accent},${t.positive})`, "#000", { flex:1, borderRadius:14, padding:"15px" }), fontSize:15 }}
                    onClick={handleAdd}>
                    {editId ? "✔ Update Expense" : "＋ Add Expense"}
                  </button>
                  {editId && (
                    <button className="xbtn"
                      style={S.btn(t.bgInput, t.text, { border:`1px solid ${t.border}`, borderRadius:14, padding:"15px 20px" })}
                      onClick={() => { setEditId(null); setForm({ desc:"",amount:"",category:"food",date:new Date().toISOString().split("T")[0] }); }}>
                      Cancel
                    </button>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* ══════════════════════════════════════════════
              HISTORY TAB
              ══════════════════════════════════════════════ */}
          {activeTab === "history" && (
            <div style={{ animation:"slideUp 0.4s ease" }}>
              {/* Controls */}
              <div style={{ display:"flex", gap:10, flexWrap:"wrap", marginBottom:16, alignItems:"center" }}>
                <select style={{ ...S.input({ width:"auto", padding:"9px 14px", fontSize:13 }) }}
                  value={filterCat} onChange={e=>setFilterCat(e.target.value)}>
                  <option value="all">All Categories</option>
                  {CATEGORIES.map(c => <option key={c.id} value={c.id}>{c.icon} {c.label}</option>)}
                </select>
                <select style={{ ...S.input({ width:"auto", padding:"9px 14px", fontSize:13 }) }}
                  value={sortBy} onChange={e=>setSortBy(e.target.value)}>
                  <option value="date">Sort: Date</option>
                  <option value="amount">Sort: Amount</option>
                  <option value="cat">Sort: Category</option>
                </select>
                <div style={{ marginLeft:"auto", fontSize:12, color:t.textDim, fontFamily:"JetBrains Mono" }}>
                  {displayExpenses.length} records
                </div>
              </div>

              {/* List */}
              <div style={{ display:"flex", flexDirection:"column", gap:8 }}>
                {displayExpenses.map(e => {
                  const cat = getCat(e.category);
                  return (
                    <div key={e.id} className="xcard" style={{ ...S.card({ padding:"14px 18px", display:"flex", alignItems:"center", gap:14, transition:"all 0.25s" }) }}>
                      <div style={{ width:42,height:42,borderRadius:12,background:`${cat.color}22`,border:`1px solid ${cat.color}44`,display:"flex",alignItems:"center",justifyContent:"center",fontSize:20,flexShrink:0 }}>
                        {cat.icon}
                      </div>
                      <div style={{ flex:1, minWidth:0 }}>
                        <div style={{ fontWeight:600, fontSize:15, marginBottom:3 }}>{e.desc}</div>
                        <div style={{ fontSize:11, color:t.textDim, display:"flex", gap:10 }}>
                          <span style={{ background:`${cat.color}22`, color:cat.color, borderRadius:6, padding:"2px 8px", fontWeight:700 }}>{cat.label}</span>
                          <span>📅 {e.date}</span>
                        </div>
                      </div>
                      <div style={{ fontFamily:"JetBrains Mono", fontSize:18, fontWeight:700, marginRight:12 }}>
                        ₹{e.amount.toLocaleString("en-IN")}
                      </div>
                      <div style={{ display:"flex", gap:6 }}>
                        <button className="xbtn"
                          style={S.btn(`rgba(255,190,11,0.1)`, "#ffd93d", { border:`1px solid rgba(255,190,11,0.3)`, borderRadius:8, padding:"7px 12px", fontSize:13 })}
                          onClick={() => handleEdit(e)}>✎</button>
                        <button className="xbtn"
                          style={S.btn(`rgba(255,77,109,0.1)`, t.danger, { border:`1px solid rgba(255,77,109,0.3)`, borderRadius:8, padding:"7px 12px", fontSize:13 })}
                          onClick={() => handleDelete(e.id)}>✕</button>
                      </div>
                    </div>
                  );
                })}
                {displayExpenses.length === 0 && (
                  <div style={{ textAlign:"center", padding:"60px 20px", color:t.textDim }}>
                    <div style={{ fontSize:40, marginBottom:12 }}>🧾</div>
                    <div style={{ fontSize:16, fontWeight:600 }}>No expenses found</div>
                    <div style={{ fontSize:13, marginTop:4 }}>Try changing the filter or add a new expense</div>
                  </div>
                )}
              </div>

              {/* Total footer */}
              {displayExpenses.length > 0 && (
                <div style={{ ...S.card({ marginTop:16, padding:"16px 20px", display:"flex", justifyContent:"space-between", alignItems:"center" }) }}>
                  <span style={{ color:t.textSub, fontWeight:600 }}>Showing Total</span>
                  <span style={{ fontFamily:"JetBrains Mono", fontSize:20, fontWeight:700, color:t.accent }}>
                    ₹{displayExpenses.reduce((s,e)=>s+e.amount,0).toLocaleString("en-IN")}
                  </span>
                </div>
              )}
            </div>
          )}

          {/* ══════════════════════════════════════════════
              ANALYTICS TAB
              ══════════════════════════════════════════════ */}
          {activeTab === "analytics" && (
            <div style={{ animation:"slideUp 0.4s ease" }}>

              {/* Monthly bars */}
              <div className="xcard" style={S.card({ padding:"22px 22px", marginBottom:16 })}>
                <div style={S.label}>Monthly Spend — Last 6 Months</div>
                <div style={{ marginTop:16 }}>
                  {monthlyHistory.length === 0 && <div style={{ color:t.textDim, fontSize:13 }}>No historical data yet</div>}
                  {monthlyHistory.map((m, i) => {
                    const max = Math.max(...monthlyHistory.map(x=>x.amount),1);
                    const pct = (m.amount/max)*100;
                    return (
                      <div key={i} style={{ display:"flex", alignItems:"center", gap:14, marginBottom:14 }}>
                        <div style={{ width:32, fontSize:11, fontWeight:700, color:t.textSub, fontFamily:"JetBrains Mono" }}>{m.label}</div>
                        <div style={{ flex:1, height:28, background:t.bgInput, borderRadius:8, overflow:"hidden", position:"relative" }}>
                          <div style={{
                            height:"100%", width:`${pct}%`,
                            background:`linear-gradient(90deg,${t.accent},${t.positive})`,
                            borderRadius:8,
                            boxShadow:`0 0 12px ${t.accent}44`,
                            transition:"width 0.8s cubic-bezier(0.16,1,0.3,1)",
                            display:"flex", alignItems:"center", paddingLeft:10
                          }}>
                            {pct > 20 && <span style={{ fontSize:11, fontWeight:700, color:"#000", fontFamily:"JetBrains Mono" }}>₹{m.amount.toLocaleString("en-IN")}</span>}
                          </div>
                        </div>
                        {pct <= 20 && <div style={{ fontSize:11, color:t.textSub, fontFamily:"JetBrains Mono", minWidth:70 }}>₹{m.amount.toLocaleString("en-IN")}</div>}
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Category full breakdown */}
              <div className="xcard" style={S.card({ padding:"22px 22px", marginBottom:16 })}>
                <div style={S.label}>Category Breakdown — This Month</div>
                <div style={{ display:"grid", gridTemplateColumns:"160px 1fr", gap:20, marginTop:16, alignItems:"center" }}>
                  <div style={{ height:160 }}>
                    <DonutChart data={catBreakdown} total={totalThisMonth} t={t} />
                  </div>
                  <div>
                    {catBreakdown.length === 0 && <div style={{ color:t.textDim, fontSize:13 }}>No data this month</div>}
                    {catBreakdown.map(c => (
                      <div key={c.id} style={{ marginBottom:12 }}>
                        <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:5 }}>
                          <span style={{ fontSize:13, fontWeight:600 }}>{c.icon} {c.label}</span>
                          <div style={{ display:"flex", gap:10, alignItems:"center" }}>
                            <span style={{ fontFamily:"JetBrains Mono", fontSize:12, color:c.color }}>₹{c.amount.toLocaleString("en-IN")}</span>
                            <span style={{ fontSize:10, color:t.textDim }}>{totalThisMonth>0?((c.amount/totalThisMonth)*100).toFixed(1):"0"}%</span>
                          </div>
                        </div>
                        <ProgressBar pct={totalThisMonth>0?(c.amount/totalThisMonth)*100:0} color={c.color} />
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Fun insights */}
              <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:14 }}>
                {[
                  {
                    label: "Biggest Expense",
                    val: expenses.length ? `₹${Math.max(...expenses.map(e=>e.amount)).toLocaleString("en-IN")}` : "—",
                    sub: expenses.length ? expenses.reduce((m,e)=>e.amount>m.amount?e:m,expenses[0]).desc : "No data",
                    icon: "🔥", color:"#ff6b6b"
                  },
                  {
                    label: "Most Expensive Category",
                    val: catBreakdown[0] ? catBreakdown[0].icon + " " + catBreakdown[0].label.split(" ")[0] : "—",
                    sub: catBreakdown[0] ? `₹${catBreakdown[0].amount.toLocaleString("en-IN")} this month` : "No data",
                    icon: "📊", color:"#c77dff"
                  },
                  {
                    label: "Daily Average",
                    val: thisMonth.length ? `₹${Math.round(totalThisMonth/new Date().getDate()).toLocaleString("en-IN")}` : "—",
                    sub: "Per day this month",
                    icon: "📅", color:t.accent
                  },
                  {
                    label: "Total Transactions",
                    val: expenses.length,
                    sub: `${thisMonth.length} this month`,
                    icon: "🧾", color:t.positive
                  }
                ].map((item,i) => (
                  <div className="xcard" key={i} style={S.card({ padding:"18px 18px" })}>
                    <div style={{ fontSize:24, marginBottom:8 }}>{item.icon}</div>
                    <div style={S.label}>{item.label}</div>
                    <div style={{ fontFamily:"JetBrains Mono", fontSize:22, fontWeight:700, color:item.color, marginBottom:4 }}>{item.val}</div>
                    <div style={{ fontSize:11, color:t.textDim }}>{item.sub}</div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* ── TOAST ─────────────────────────────────── */}
      {toast && (
        <div style={{
          position:"fixed", bottom:24, right:24, zIndex:9999,
          background: toast.type==="error" ? t.danger : t.positive,
          color:"#000", padding:"13px 20px", borderRadius:12,
          fontWeight:700, fontSize:14,
          boxShadow:`0 8px 24px ${toast.type==="error"?t.danger:t.positive}55`,
          animation:"toastIn 0.35s cubic-bezier(0.16,1,0.3,1)",
        }}>
          {toast.msg}
        </div>
      )}
    </>
  );
}