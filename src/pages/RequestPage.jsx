import { useState, useRef } from "react";
import { useParams } from "react-router-dom";
import "./RequestPage.css";

/* ═══ 더미 데이터 (나중에 Firestore에서 불러올 부분) ═══ */
const DUMMY_CASES = {
  "demo": {
    clientName: "홍길동",
    category: "inheritance",
    categoryName: "상속세",
    categoryIcon: "🏛️",
    status: "자료수집중",
    dueDate: "2026-06-30",
    taxAgent: "민OO 세무사",
    checklist: [
      { id: "1", title: "가족관계증명서 (상속인 전원)", required: true, status: "missing", desc: "상세증명서로 발급해주세요" },
      { id: "2", title: "기본증명서 (피상속인)", required: true, status: "missing", desc: "상세증명서로 발급" },
      { id: "3", title: "사망진단서 또는 사망일 확인자료", required: true, status: "missing", desc: "" },
      { id: "4", title: "부동산 등기부등본 (전체)", required: true, status: "missing", desc: "소유 부동산 모두" },
      { id: "5", title: "금융자산 내역 (은행/증권)", required: true, status: "missing", desc: "금감원 통합조회 결과" },
      { id: "6", title: "임대차계약서 / 전세보증금 자료", required: false, status: "missing", desc: "해당 시" },
      { id: "7", title: "채무자료 (대출/카드/미지급)", required: false, status: "missing", desc: "해당 시" },
      { id: "8", title: "사전증여 내역 (10년간)", required: false, status: "missing", desc: "신고서 사본 또는 송금내역" },
      { id: "9", title: "장례비 영수증", required: false, status: "missing", desc: "해당 시" },
    ],
    messages: [],
  },
};

/* ═══ 상태 라벨 ═══ */
const STATUS_MAP = {
  "신규접수": { color: "#64748b", bg: "#f1f5f9" },
  "사전검토": { color: "#0369a1", bg: "#e0f2fe" },
  "자료수집중": { color: "#b45309", bg: "#fef3c7" },
  "작성/검토": { color: "#7c3aed", bg: "#ede9fe" },
  "제출완료": { color: "#059669", bg: "#d1fae5" },
  "완료": { color: "#059669", bg: "#d1fae5" },
};

/* ═══ 메인 컴포넌트 ═══ */
export default function RequestPage() {
  const { token } = useParams();
  const [tab, setTab] = useState("checklist");

  // TODO: Firestore에서 token으로 케이스 조회
  const caseData = DUMMY_CASES[token];

  if (!caseData) {
    return (
      <div className="rp-page">
        <div className="rp-empty">
          <div className="rp-empty-icon">🔒</div>
          <h2 className="rp-empty-title">유효하지 않은 링크입니다</h2>
          <p className="rp-empty-desc">링크가 만료되었거나 잘못된 주소입니다.<br />담당 세무사에게 문의해주세요.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="rp-page">
      {/* ── 상단 정보 ── */}
      <CaseHeader caseData={caseData} />

      {/* ── 탭 ── */}
      <div className="rp-tabs">
        <button className={`rp-tab ${tab === "checklist" ? "on" : ""}`} onClick={() => setTab("checklist")}>
          📋 체크리스트
        </button>
        <button className={`rp-tab ${tab === "files" ? "on" : ""}`} onClick={() => setTab("files")}>
          📁 업로드한 파일
        </button>
        <button className={`rp-tab ${tab === "messages" ? "on" : ""}`} onClick={() => setTab("messages")}>
          💬 문의
        </button>
        <button className={`rp-tab ${tab === "result" ? "on" : ""}`} onClick={() => setTab("result")}>
          📄 결과/납부안내
        </button>
      </div>

      {/* ── 탭 내용 ── */}
      <div className="rp-content">
        {tab === "checklist" && <ChecklistTab caseData={caseData} />}
        {tab === "files" && <FilesTab />}
        {tab === "messages" && <MessagesTab />}
        {tab === "result" && <ResultTab />}
      </div>

      {/* ── 하단 안내 ── */}
      <div className="rp-footer-info">
        <div className="rp-send-info">
          <b>보내는 방법</b>
          <ol>
            <li>각 항목의 <b>파일 선택</b> 버튼을 눌러 업로드</li>
            <li>카톡으로 사진 찍어 보내기도 가능합니다 (가장 쉬움)</li>
            <li>PC가 편하시면 이메일로 보내셔도 됩니다.</li>
          </ol>
          <p className="rp-privacy">※ 개인정보 보호를 위해 필요한 범위에서만 요청드립니다.</p>
        </div>
      </div>
    </div>
  );
}

/* ═══ 케이스 헤더 ═══ */
function CaseHeader({ caseData }) {
  const { clientName, categoryIcon, categoryName, status, dueDate, taxAgent, checklist } = caseData;
  const uploaded = checklist.filter(c => c.status === "uploaded" || c.status === "approved").length;
  const required = checklist.filter(c => c.required).length;
  const requiredDone = checklist.filter(c => c.required && (c.status === "uploaded" || c.status === "approved")).length;
  const pct = checklist.length > 0 ? Math.round((uploaded / checklist.length) * 100) : 0;
  const st = STATUS_MAP[status] || { color: "#64748b", bg: "#f1f5f9" };

  const daysLeft = Math.ceil((new Date(dueDate) - new Date()) / (1000 * 60 * 60 * 24));

  return (
    <div className="rp-header">
      <div className="rp-header-top">
        <div>
          <div className="rp-header-cat">{categoryIcon} {categoryName}</div>
          <h1 className="rp-header-name">{clientName}님 자료 제출</h1>
        </div>
        <div className="rp-header-badge" style={{ color: st.color, background: st.bg }}>{status}</div>
      </div>

      <div className="rp-header-meta">
        <span>📅 마감일: <b>{dueDate}</b></span>
        {daysLeft > 0 && <span className={`rp-dday ${daysLeft <= 7 ? "urgent" : ""}`}>D-{daysLeft}</span>}
        {daysLeft <= 0 && <span className="rp-dday urgent">기한 경과</span>}
        <span>👤 담당: {taxAgent}</span>
      </div>

      <div className="rp-progress-section">
        <div className="rp-progress-info">
          <span>자료 제출 진행률</span>
          <span className="rp-progress-pct">{pct}%</span>
        </div>
        <div className="rp-progress-bar">
          <div className="rp-progress-fill" style={{ width: `${pct}%` }} />
        </div>
        <div className="rp-progress-detail">
          전체 {checklist.length}건 중 {uploaded}건 완료 · 필수 {required}건 중 {requiredDone}건 완료
        </div>
      </div>
    </div>
  );
}

/* ═══ 체크리스트 탭 ═══ */
function ChecklistTab({ caseData }) {
  const [items, setItems] = useState(caseData.checklist);
  const requiredItems = items.filter(c => c.required);
  const optionalItems = items.filter(c => !c.required);

  const handleUpload = (id, file) => {
    // TODO: Firebase Storage에 업로드 + Firestore 상태 업데이트
    console.log("📎 업로드:", id, file.name);
    setItems(prev => prev.map(c => c.id === id ? { ...c, status: "uploaded", fileName: file.name } : c));
  };

  return (
    <div className="rp-checklist">
      {/* 필수 */}
      <div className="rp-cl-group">
        <div className="rp-cl-group-title">필수 서류 <span className="rp-cl-count">{requiredItems.filter(c => c.status !== "missing").length}/{requiredItems.length}</span></div>
        {requiredItems.map(item => (
          <ChecklistItem key={item.id} item={item} onUpload={handleUpload} />
        ))}
      </div>

      {/* 선택 */}
      {optionalItems.length > 0 && (
        <div className="rp-cl-group">
          <div className="rp-cl-group-title opt">선택 서류 (해당 시 제출) <span className="rp-cl-count">{optionalItems.filter(c => c.status !== "missing").length}/{optionalItems.length}</span></div>
          {optionalItems.map(item => (
            <ChecklistItem key={item.id} item={item} onUpload={handleUpload} />
          ))}
        </div>
      )}
    </div>
  );
}

/* ═══ 체크리스트 아이템 ═══ */
function ChecklistItem({ item, onUpload }) {
  const fileRef = useRef(null);
  const isMissing = item.status === "missing";
  const isUploaded = item.status === "uploaded" || item.status === "approved";

  return (
    <div className={`rp-cl-item ${isUploaded ? "done" : ""}`}>
      <div className="rp-cl-check">{isUploaded ? "✅" : "⬜"}</div>
      <div className="rp-cl-info">
        <div className="rp-cl-title">
          {item.title}
          {item.required && <span className="rp-cl-req">필수</span>}
        </div>
        {item.desc && <div className="rp-cl-desc">{item.desc}</div>}
        {item.fileName && <div className="rp-cl-file">📎 {item.fileName}</div>}
      </div>
      <div className="rp-cl-action">
        {isMissing ? (
          <>
            <input type="file" ref={fileRef} style={{ display: "none" }}
              onChange={e => { if (e.target.files[0]) onUpload(item.id, e.target.files[0]); }} />
            <button className="rp-cl-upload-btn" onClick={() => fileRef.current?.click()}>
              파일 선택
            </button>
          </>
        ) : (
          <>
            <input type="file" ref={fileRef} style={{ display: "none" }}
              onChange={e => { if (e.target.files[0]) onUpload(item.id, e.target.files[0]); }} />
            <button className="rp-cl-reupload" onClick={() => fileRef.current?.click()}>
              재업로드
            </button>
          </>
        )}
      </div>
    </div>
  );
}

/* ═══ 파일 탭 ═══ */
function FilesTab() {
  return (
    <div className="rp-placeholder">
      <div className="rp-placeholder-icon">📁</div>
      <p className="rp-placeholder-text">업로드한 파일이 여기에 표시됩니다.</p>
      <p className="rp-placeholder-sub">체크리스트에서 파일을 업로드하면 자동으로 정리됩니다.</p>
    </div>
  );
}

/* ═══ 문의 탭 ═══ */
function MessagesTab() {
  const [msg, setMsg] = useState("");

  return (
    <div className="rp-messages">
      <div className="rp-msg-list">
        <div className="rp-placeholder">
          <div className="rp-placeholder-icon">💬</div>
          <p className="rp-placeholder-text">궁금한 점이 있으면 아래에 남겨주세요.</p>
          <p className="rp-placeholder-sub">담당 세무사가 확인 후 답변드립니다.</p>
        </div>
      </div>
      <div className="rp-msg-input">
        <input className="rp-msg-field" placeholder="질문을 입력하세요..."
          value={msg} onChange={e => setMsg(e.target.value)}
          onKeyDown={e => { if (e.key === "Enter" && msg.trim()) { console.log("메시지:", msg); setMsg(""); } }} />
        <button className="rp-msg-send" disabled={!msg.trim()} onClick={() => { console.log("메시지:", msg); setMsg(""); }}>
          전송
        </button>
      </div>
    </div>
  );
}

/* ═══ 결과/납부안내 탭 ═══ */
function ResultTab() {
  return (
    <div className="rp-placeholder">
      <div className="rp-placeholder-icon">📄</div>
      <p className="rp-placeholder-text">업무가 완료되면 결과물이 여기에 표시됩니다.</p>
      <p className="rp-placeholder-sub">보고서, 납부안내, 신고서 사본 등을 다운로드할 수 있습니다.</p>
    </div>
  );
}
