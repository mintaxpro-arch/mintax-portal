import { useState, useRef } from "react";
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

/* ═══ 더미 데이터 ═══ */
const INITIAL_CASES = [
  { id: "C001", clientName: "김상속", type: "inheritance", stage: "intake",     priority: "urgent", dueDate: "2026-06-30", missingDocs: 5, totalDocs: 9,  phone: "010-1234-5678", memo: "사전증여 합산 확인 필요", updatedAt: "2026-03-01" },
  { id: "C002", clientName: "이증여", type: "gift",        stage: "collecting", priority: "soon",   dueDate: "2026-07-15", missingDocs: 2, totalDocs: 5,  phone: "010-2345-6789", memo: "감정평가 진행 중",       updatedAt: "2026-02-28" },
  { id: "C003", clientName: "박양도", type: "transfer",    stage: "drafting",   priority: "normal", dueDate: "2026-08-31", missingDocs: 0, totalDocs: 5,  phone: "010-3456-7890", memo: "",                       updatedAt: "2026-02-27" },
  { id: "C004", clientName: "최조사", type: "audit",       stage: "review",     priority: "urgent", dueDate: "2026-04-10", missingDocs: 3, totalDocs: 6,  phone: "010-4567-8901", memo: "조사 시작일 4/15 확인",   updatedAt: "2026-03-02" },
  { id: "C005", clientName: "정불복", type: "appeal",      stage: "submitted",  priority: "urgent", dueDate: "2026-04-05", missingDocs: 0, totalDocs: 5,  phone: "010-5678-9012", memo: "심판청구서 제출 완료",    updatedAt: "2026-03-01" },
  { id: "C006", clientName: "한기장", type: "bookkeeping", stage: "done",       priority: "normal", dueDate: "2026-03-25", missingDocs: 0, totalDocs: 4,  phone: "010-6789-0123", memo: "부가세 신고 완료",        updatedAt: "2026-02-25" },
  { id: "C007", clientName: "강상속", type: "inheritance", stage: "collecting", priority: "soon",   dueDate: "2026-07-20", missingDocs: 4, totalDocs: 9,  phone: "010-7890-1234", memo: "금융조회 결과 대기",      updatedAt: "2026-02-26" },
];

/* ═══ 메인 컴포넌트 ═══ */
export default function AdminBoard() {
  const [cases, setCases] = useState(INITIAL_CASES);
  const [filter, setFilter] = useState("all");
  const [search, setSearch] = useState("");
  const [selectedCase, setSelectedCase] = useState(null);
  const dragItem = useRef(null);
  const dragOverStage = useRef(null);

  /* 필터 & 검색 */
  const filtered = cases.filter(c => {
    if (filter !== "all" && c.type !== filter) return false;
    if (search && !c.clientName.includes(search) && !c.id.includes(search)) return false;
    return true;
  });

  /* 드래그 & 드롭 */
  const handleDragStart = (caseId) => {
    dragItem.current = caseId;
  };

  const handleDragOver = (e, stageId) => {
    e.preventDefault();
    dragOverStage.current = stageId;
  };

  const handleDrop = (stageId) => {
    if (dragItem.current) {
      setCases(prev => prev.map(c =>
        c.id === dragItem.current ? { ...c, stage: stageId, updatedAt: new Date().toISOString().slice(0, 10) } : c
      ));
      dragItem.current = null;
      dragOverStage.current = null;
    }
  };

  /* 카드 클릭 → 상세 모달 */
  const openDetail = (c) => setSelectedCase({ ...c });

  /* 메모 저장 */
  const saveMemo = (id, memo) => {
    setCases(prev => prev.map(c => c.id === id ? { ...c, memo, updatedAt: new Date().toISOString().slice(0, 10) } : c));
    setSelectedCase(prev => prev ? { ...prev, memo } : null);
  };

  /* 단계 변경 (모달에서) */
  const changeStage = (id, newStage) => {
    setCases(prev => prev.map(c => c.id === id ? { ...c, stage: newStage, updatedAt: new Date().toISOString().slice(0, 10) } : c));
    setSelectedCase(prev => prev ? { ...prev, stage: newStage } : null);
  };

  /* 통계 */
  const totalCases = cases.length;
  const urgentCases = cases.filter(c => c.priority === "urgent" && c.stage !== "done").length;
  const missingTotal = cases.filter(c => c.stage !== "done").reduce((s, c) => s + c.missingDocs, 0);

  return (
    <div className="ab-page">
      {/* ── 상단 바 ── */}
      <div className="ab-topbar">
        <div className="ab-topbar-left">
          <h1 className="ab-title">📊 케이스 관리</h1>
          <div className="ab-stats">
            <span className="ab-stat">전체 <b>{totalCases}</b></span>
            <span className="ab-stat urgent">긴급 <b>{urgentCases}</b></span>
            <span className="ab-stat warn">미수집 <b>{missingTotal}</b>건</span>
          </div>
        </div>
        <div className="ab-topbar-right">
          <input className="ab-search" placeholder="고객명/케이스번호 검색..."
            value={search} onChange={e => setSearch(e.target.value)} />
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
      <div className="ab-board">
        {STAGES.map(stage => {
          const stageCases = filtered.filter(c => c.stage === stage.id);
          return (
            <div key={stage.id} className="ab-column"
              onDragOver={e => handleDragOver(e, stage.id)}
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

      {/* ── 상세 모달 ── */}
      {selectedCase && (
        <CaseModal
          c={selectedCase}
          onClose={() => setSelectedCase(null)}
          onSaveMemo={saveMemo}
          onChangeStage={changeStage}
        />
      )}
    </div>
  );
}

/* ═══ 케이스 카드 ═══ */
function CaseCard({ c, onDragStart, onClick }) {
  const t = TYPE_MAP[c.type] || {};
  const p = PRIORITY_MAP[c.priority] || PRIORITY_MAP.normal;
  const daysLeft = Math.ceil((new Date(c.dueDate) - new Date()) / 86400000);

  return (
    <div className="ab-card" draggable onDragStart={onDragStart} onClick={onClick}>
      <div className="ab-card-top">
        <span className="ab-card-type">{t.icon} {t.name}</span>
        <span className="ab-card-priority" style={{ color: p.color, background: p.bg }}>{p.label}</span>
      </div>
      <div className="ab-card-name">{c.clientName}</div>
      <div className="ab-card-meta">
        <span className="ab-card-id">{c.id}</span>
        {daysLeft > 0 ? (
          <span className={`ab-card-dday ${daysLeft <= 7 ? "urgent" : ""}`}>D-{daysLeft}</span>
        ) : (
          <span className="ab-card-dday urgent">기한 경과</span>
        )}
      </div>
      {c.missingDocs > 0 && (
        <div className="ab-card-missing">📎 미수집 {c.missingDocs}/{c.totalDocs}</div>
      )}
      {c.memo && <div className="ab-card-memo">💬 {c.memo.length > 20 ? c.memo.slice(0, 20) + "…" : c.memo}</div>}
    </div>
  );
}

/* ═══ 상세 모달 ═══ */
function CaseModal({ c, onClose, onSaveMemo, onChangeStage }) {
  const [memo, setMemo] = useState(c.memo || "");
  const t = TYPE_MAP[c.type] || {};
  const p = PRIORITY_MAP[c.priority] || PRIORITY_MAP.normal;
  const stage = STAGES.find(s => s.id === c.stage);
  const daysLeft = Math.ceil((new Date(c.dueDate) - new Date()) / 86400000);

  return (
    <div className="ab-overlay" onClick={onClose}>
      <div className="ab-modal" onClick={e => e.stopPropagation()}>
        <button className="ab-modal-close" onClick={onClose}>✕</button>

        <div className="ab-modal-header">
          <div className="ab-modal-type">{t.icon} {t.name}</div>
          <h2 className="ab-modal-name">{c.clientName}</h2>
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
            <span>{c.dueDate} {daysLeft > 0 ? `(D-${daysLeft})` : "(기한 경과)"}</span>
          </div>
          <div className="ab-modal-item">
            <span className="ab-modal-label">연락처</span>
            <span>{c.phone}</span>
          </div>
          <div className="ab-modal-item">
            <span className="ab-modal-label">자료 현황</span>
            <span>{c.missingDocs > 0 ? `미수집 ${c.missingDocs}/${c.totalDocs}` : `전체 수집 완료 (${c.totalDocs}건)`}</span>
          </div>
          <div className="ab-modal-item">
            <span className="ab-modal-label">최근 업데이트</span>
            <span>{c.updatedAt}</span>
          </div>
        </div>

        <div className="ab-modal-memo-section">
          <label className="ab-modal-label">내부 메모</label>
          <textarea className="ab-modal-memo" rows={3} placeholder="내부 메모를 입력하세요..."
            value={memo} onChange={e => setMemo(e.target.value)} />
          <button className="ab-modal-save"
            onClick={() => onSaveMemo(c.id, memo)}
            disabled={memo === c.memo}>
            메모 저장
          </button>
        </div>

        <div className="ab-modal-actions">
          <button className="ab-modal-action" onClick={() => window.open(`/r/${c.id.toLowerCase()}`, "_blank")}>
            🔗 고객 자료요청 링크
          </button>
          <button className="ab-modal-action" onClick={() => alert(`${c.clientName}님에게 알림을 보냅니다 (TODO)`)}>
            📨 누락 자료 알림
          </button>
        </div>
      </div>
    </div>
  );
}
