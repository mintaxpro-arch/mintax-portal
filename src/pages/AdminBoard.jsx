import { useState, useEffect, useRef } from "react";
import { getAllCases, updateCaseStage, updateCaseMemo, updateCase } from "../lib/firestore.js";
import "./AdminBoard.css";

/* ═══ 상수 ═══ */
const STAGES = [
  { id: "intake",     label: "신규접수",    color: "#64748b" },
  { id: "review",     label: "사전검토",    color: "#0369a1" },
  { id: "collecting", label: "자료수집중",  color: "#b45309" },
  { id: "drafting",   label: "작성/검토",   color: "#7c3aed" },
  { id: "submitted",  label: "제출/보완",   color: "#059669" },
  { id: "done",       label: "완료",        color: "#16a34a" },
];

const TYPE_MAP = {
  inheritance: { icon: "🏛️", name: "상속세" },
  gift:        { icon: "🎁", name: "증여세" },
  transfer:    { icon: "🏠", name: "양도세" },
  audit:       { icon: "🔍", name: "세무조사" },
  appeal:      { icon: "⚖️", name: "불복" },
  bookkeeping: { icon: "📋", name: "기장" },
};

const PRIORITY_MAP = {
  normal: { label: "여유", color: "#64748b", bg: "#f1f5f9" },
  soon:   { label: "1개월내", color: "#b45309", bg: "#fef3c7" },
  urgent: { label: "급함", color: "#dc2626", bg: "#fee2e2" },
};

/* ═══ 날짜 포맷 ═══ */
function formatDate(val) {
  if (!val) return "-";
  // Firestore Timestamp 객체
  if (val.toDate) return val.toDate().toISOString().slice(0, 10);
  // 문자열
  if (typeof val === "string") return val.slice(0, 10);
  return "-";
}

/* ═══ 메인 컴포넌트 ═══ */
export default function AdminBoard() {
  const [cases, setCases] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("all");
  const [search, setSearch] = useState("");
  const [selectedCase, setSelectedCase] = useState(null);
  const dragItem = useRef(null);

  /* Firestore에서 케이스 불러오기 */
  const loadCases = async () => {
    try {
      const data = await getAllCases();
      setCases(data);
    } catch (err) {
      console.error("케이스 로딩 실패:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadCases(); }, []);

  /* 필터 & 검색 */
  const filtered = cases.filter(c => {
    if (filter !== "all" && c.type !== filter) return false;
    if (search && !(c.clientName || "").includes(search) && !c.id.includes(search)) return false;
    return true;
  });

  /* 드래그 & 드롭 → Firestore 업데이트 */
  const handleDragStart = (caseId) => {
    dragItem.current = caseId;
  };

  const handleDragOver = (e) => {
    e.preventDefault();
  };

  const handleDrop = async (stageId) => {
    if (!dragItem.current) return;
    const caseId = dragItem.current;
    dragItem.current = null;

    // UI 즉시 반영
    setCases(prev => prev.map(c =>
      c.id === caseId ? { ...c, stage: stageId } : c
    ));

    // Firestore 업데이트
    try {
      await updateCaseStage(caseId, stageId);
    } catch (err) {
      console.error("단계 변경 실패:", err);
      loadCases(); // 실패 시 원복
    }
  };

  /* 카드 클릭 → 상세 모달 */
  const openDetail = (c) => setSelectedCase({ ...c });

  /* 메모 저장 → Firestore */
  const saveMemo = async (id, memo) => {
    setCases(prev => prev.map(c => c.id === id ? { ...c, memo } : c));
    setSelectedCase(prev => prev ? { ...prev, memo } : null);
    try {
      await updateCaseMemo(id, memo);
    } catch (err) {
      console.error("메모 저장 실패:", err);
    }
  };

  /* 단계 변경 (모달에서) → Firestore */
  const changeStage = async (id, newStage) => {
    setCases(prev => prev.map(c => c.id === id ? { ...c, stage: newStage } : c));
    setSelectedCase(prev => prev ? { ...prev, stage: newStage } : null);
    try {
      await updateCaseStage(id, newStage);
    } catch (err) {
      console.error("단계 변경 실패:", err);
    }
  };

  /* 마감일 변경 → Firestore */
  const changeDueDate = async (id, dueDate) => {
    setCases(prev => prev.map(c => c.id === id ? { ...c, dueDate } : c));
    setSelectedCase(prev => prev ? { ...prev, dueDate } : null);
    try {
      await updateCase(id, { dueDate });
    } catch (err) {
      console.error("마감일 변경 실패:", err);
    }
  };

  /* 통계 */
  const totalCases = cases.length;
  const urgentCases = cases.filter(c => c.priority === "urgent" && c.stage !== "done").length;
  const activeCases = cases.filter(c => c.stage !== "done").length;

  /* 로딩 */
  if (loading) {
    return (
      <div className="ab-page">
        <div style={{ textAlign: "center", padding: "80px 20px", color: "#64748b" }}>
          <div style={{ fontSize: 32, marginBottom: 12 }}>⏳</div>
          <div>케이스를 불러오는 중...</div>
        </div>
      </div>
    );
  }

  return (
    <div className="ab-page">
      {/* ── 상단 바 ── */}
      <div className="ab-topbar">
        <div className="ab-topbar-left">
          <h1 className="ab-title">📊 케이스 관리</h1>
          <div className="ab-stats">
            <span className="ab-stat">전체 <b>{totalCases}</b></span>
            <span className="ab-stat">진행중 <b>{activeCases}</b></span>
            {urgentCases > 0 && <span className="ab-stat urgent">긴급 <b>{urgentCases}</b></span>}
          </div>
        </div>
        <div className="ab-topbar-right">
          <input className="ab-search" placeholder="고객명 검색..."
            value={search} onChange={e => setSearch(e.target.value)} />
          <button className="ab-refresh" onClick={loadCases} title="새로고침">🔄</button>
        </div>
      </div>

      {/* ── 필터 ── */}
      <div className="ab-filters">
        <button className={`ab-filter ${filter === "all" ? "on" : ""}`} onClick={() => setFilter("all")}>전체</button>
        {Object.entries(TYPE_MAP).map(([id, t]) => (
          <button key={id} className={`ab-filter ${filter === id ? "on" : ""}`} onClick={() => setFilter(id)}>
            {t.icon} {t.name}
          </button>
        ))}
      </div>

      {/* ── 칸반 보드 ── */}
      {cases.length === 0 ? (
        <div className="ab-empty">
          <div className="ab-empty-icon">📭</div>
          <div className="ab-empty-text">아직 접수된 케이스가 없습니다</div>
          <div className="ab-empty-sub">상담예약 폼에서 예약이 접수되면 여기에 자동으로 표시됩니다</div>
        </div>
      ) : (
        <div className="ab-board">
          {STAGES.map(stage => {
            const stageCases = filtered.filter(c => c.stage === stage.id);
            return (
              <div key={stage.id} className="ab-column"
                onDragOver={handleDragOver}
                onDrop={() => handleDrop(stage.id)}>

                <div className="ab-col-header">
                  <div className="ab-col-dot" style={{ background: stage.color }} />
                  <span className="ab-col-label">{stage.label}</span>
                  <span className="ab-col-count">{stageCases.length}</span>
                </div>

                <div className="ab-col-body">
                  {stageCases.map(c => (
                    <CaseCard key={c.id} c={c}
                      onDragStart={() => handleDragStart(c.id)}
                      onClick={() => openDetail(c)} />
                  ))}
                  {stageCases.length === 0 && (
                    <div className="ab-col-empty">케이스 없음</div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* ── 상세 모달 ── */}
      {selectedCase && (
        <CaseModal
          c={selectedCase}
          onClose={() => setSelectedCase(null)}
          onSaveMemo={saveMemo}
          onChangeStage={changeStage}
          onChangeDueDate={changeDueDate}
        />
      )}
    </div>
  );
}

/* ═══ 케이스 카드 ═══ */
function CaseCard({ c, onDragStart, onClick }) {
  const t = TYPE_MAP[c.type] || { icon: "📄", name: "기타" };
  const p = PRIORITY_MAP[c.priority] || PRIORITY_MAP.normal;
  const dueDateStr = c.dueDate || "";
  const daysLeft = dueDateStr ? Math.ceil((new Date(dueDateStr) - new Date()) / 86400000) : null;

  return (
    <div className="ab-card" draggable onDragStart={onDragStart} onClick={onClick}>
      <div className="ab-card-top">
        <span className="ab-card-type">{t.icon} {t.name}</span>
        <span className="ab-card-priority" style={{ color: p.color, background: p.bg }}>{p.label}</span>
      </div>
      <div className="ab-card-name">{c.clientName || "(이름 없음)"}</div>
      <div className="ab-card-meta">
        <span className="ab-card-id">{c.id.slice(0, 8)}</span>
        {daysLeft !== null && (
          daysLeft > 0
            ? <span className={`ab-card-dday ${daysLeft <= 7 ? "urgent" : ""}`}>D-{daysLeft}</span>
            : <span className="ab-card-dday urgent">기한 경과</span>
        )}
      </div>
      {c.memo && <div className="ab-card-memo">💬 {c.memo.length > 20 ? c.memo.slice(0, 20) + "…" : c.memo}</div>}
      <div className="ab-card-date">{formatDate(c.createdAt)}</div>
    </div>
  );
}

/* ═══ 상세 모달 ═══ */
function CaseModal({ c, onClose, onSaveMemo, onChangeStage, onChangeDueDate }) {
  const [memo, setMemo] = useState(c.memo || "");
  const [dueDate, setDueDate] = useState(c.dueDate || "");
  const t = TYPE_MAP[c.type] || { icon: "📄", name: "기타" };
  const p = PRIORITY_MAP[c.priority] || PRIORITY_MAP.normal;

  return (
    <div className="ab-overlay" onClick={onClose}>
      <div className="ab-modal" onClick={e => e.stopPropagation()}>
        <button className="ab-modal-close" onClick={onClose}>✕</button>

        <div className="ab-modal-header">
          <div className="ab-modal-type">{t.icon} {t.name}</div>
          <h2 className="ab-modal-name">{c.clientName || "(이름 없음)"}</h2>
          <div className="ab-modal-id">{c.id}</div>
        </div>

        <div className="ab-modal-grid">
          <div className="ab-modal-item">
            <span className="ab-modal-label">진행 단계</span>
            <select className="ab-modal-select" value={c.stage}
              onChange={e => onChangeStage(c.id, e.target.value)}>
              {STAGES.map(s => <option key={s.id} value={s.id}>{s.label}</option>)}
            </select>
          </div>
          <div className="ab-modal-item">
            <span className="ab-modal-label">긴급도</span>
            <span className="ab-modal-badge" style={{ color: p.color, background: p.bg }}>{p.label}</span>
          </div>
          <div className="ab-modal-item">
            <span className="ab-modal-label">마감일</span>
            <input type="date" className="ab-modal-select" value={dueDate}
              onChange={e => { setDueDate(e.target.value); onChangeDueDate(c.id, e.target.value); }} />
          </div>
          <div className="ab-modal-item">
            <span className="ab-modal-label">연락처</span>
            <span>{c.phone || "-"}</span>
          </div>
          <div className="ab-modal-item">
            <span className="ab-modal-label">상담 방식</span>
            <span>{c.method === "phone" ? "유선" : c.method === "visit" ? "대면" : c.method === "online" ? "화상" : "-"}</span>
          </div>
          <div className="ab-modal-item">
            <span className="ab-modal-label">접수일</span>
            <span>{formatDate(c.createdAt)}</span>
          </div>
        </div>

        <div className="ab-modal-memo-section">
          <label className="ab-modal-label">내부 메모</label>
          <textarea className="ab-modal-memo" rows={3} placeholder="내부 메모를 입력하세요..."
            value={memo} onChange={e => setMemo(e.target.value)} />
          <button className="ab-modal-save"
            onClick={() => onSaveMemo(c.id, memo)}
            disabled={memo === (c.memo || "")}>
            메모 저장
          </button>
        </div>

        <div className="ab-modal-actions">
          <button className="ab-modal-action" onClick={() => {
            const url = `${window.location.origin}/r/${c.id}`;
            navigator.clipboard.writeText(url).then(() => alert("링크가 복사되었습니다:\n" + url));
          }}>
            🔗 자료요청 링크 복사
          </button>
          <button className="ab-modal-action" onClick={() => {
            const url = `${window.location.origin}/r/${c.id}`;
            alert(`고객에게 보낼 메시지:\n\n${c.clientName}님, 세무회계 민택스입니다.\n아래 링크에서 필요 서류를 확인하시고 업로드해주세요.\n${url}`);
          }}>
            📨 안내 메시지 생성
          </button>
        </div>
      </div>
    </div>
  );
}
