import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { submitConsultation } from "../lib/firestore.js";
import "./IntakePage.css";

/* ═══ 세목별 사전질문 데이터 ═══ */
const CATEGORIES = [
  { id: "inheritance", icon: "🏛️", name: "상속세" },
  { id: "gift",        icon: "🎁", name: "증여세" },
  { id: "transfer",    icon: "🏠", name: "양도소득세" },
  { id: "audit",       icon: "🔍", name: "세무조사 대응" },
  { id: "appeal",      icon: "⚖️", name: "불복 대응" },
  { id: "bookkeeping", icon: "📋", name: "기장·세무자문" },
];

const QUESTIONS = {
  inheritance: [
    { id: "deathDate",  label: "피상속인 사망일",           type: "date",   required: true },
    { id: "heirCount",  label: "상속인 수",                type: "number", required: true, placeholder: "예: 3" },
    { id: "assetTypes", label: "주요 상속재산 (복수선택)",   type: "multi",  required: true, options: ["부동산","금융자산","사업체/법인","보험","기타"] },
    { id: "assetScale", label: "총 재산 규모 (대략)",       type: "select", required: false, options: ["5억 미만","5~10억","10~30억","30억 이상"] },
    { id: "priorGift",  label: "10년 내 사전증여 여부",     type: "select", required: true,  options: ["있음","없음","모름"] },
    { id: "dispute",    label: "상속분쟁 여부",            type: "select", required: false, options: ["없음","있음","가능성 있음"] },
  ],
  gift: [
    { id: "relation",    label: "증여자 ↔ 수증자 관계",    type: "select", required: true,  options: ["부모→자녀","조부모→손자녀","배우자 간","기타"] },
    { id: "giftType",    label: "증여 재산 종류 (복수선택)", type: "multi",  required: true,  options: ["부동산","현금","주식(상장)","주식(비상장)","기타"] },
    { id: "giftAmount",  label: "증여 예정 금액 (만원)",    type: "number", required: true,  placeholder: "예: 50000" },
    { id: "priorGift10", label: "10년 내 기증여 여부",      type: "select", required: true,  options: ["있음","없음"] },
    { id: "giftPurpose", label: "증여 목적",               type: "select", required: false, options: ["절세","가업승계","결혼자금","부동산 취득","기타"] },
  ],
  transfer: [
    { id: "assetType",   label: "양도 대상",               type: "select", required: true,  options: ["아파트","단독주택","토지","상가","오피스텔","기타"] },
    { id: "houseCount",  label: "보유 주택 수 (세대 기준)", type: "select", required: true,  options: ["1채","2채","3채 이상"] },
    { id: "acqYear",     label: "취득 시기",               type: "select", required: true,  options: ["2025년","2024년","2023년","2022년","2021년","2020년 이전"] },
    { id: "saleDate",    label: "양도 예정일",             type: "date",   required: true },
    { id: "saleAmount",  label: "양도 예정 금액 (만원)",    type: "number", required: false, placeholder: "예: 90000" },
    { id: "nonResident", label: "비거주자 여부",            type: "select", required: true,  options: ["아니오","예"] },
  ],
  audit: [
    { id: "notified",  label: "조사 통지 받으셨나요?",      type: "select", required: true,  options: ["예 (통지서 있음)","아니오 (사전 상담)"] },
    { id: "auditType", label: "조사 종류",                 type: "select", required: false, options: ["정기조사","비정기조사","모름"] },
    { id: "taxType",   label: "조사 세목 (복수선택)",       type: "multi",  required: true,  options: ["소득세","법인세","부가세","상속·증여세","기타"] },
    { id: "auditDate", label: "조사 시작(예정)일",          type: "date",   required: false },
    { id: "hasAgent",  label: "현재 세무대리인 유무",       type: "select", required: true,  options: ["있음","없음"] },
  ],
  appeal: [
    { id: "stage",         label: "현재 단계",             type: "select", required: true,  options: ["과세예고통지","경정청구 반려","이의신청","심사·심판청구","행정소송 검토"] },
    { id: "appealTax",     label: "세목",                 type: "select", required: true,  options: ["소득세","법인세","상속·증여세","양도소득세","부가세","기타"] },
    { id: "disputeAmount", label: "쟁점 금액 (만원)",      type: "number", required: true,  placeholder: "예: 30000" },
    { id: "deadline",      label: "불복 기한",             type: "date",   required: true },
    { id: "priorAgent",    label: "기존 세무대리인",        type: "select", required: true,  options: ["있음 (교체 희망)","없음"] },
  ],
  bookkeeping: [
    { id: "bizType",       label: "사업 형태",             type: "select", required: true,  options: ["개인사업자","법인"] },
    { id: "industry",      label: "업종",                 type: "text",   required: true,  placeholder: "예: 온라인 쇼핑몰" },
    { id: "revenue",       label: "연 매출 규모",          type: "select", required: true,  options: ["1억 미만","1~5억","5~10억","10억 이상"] },
    { id: "employees",     label: "직원 수",              type: "number", required: true,  placeholder: "예: 5" },
    { id: "currentStatus", label: "현재 기장 상태",        type: "select", required: true,  options: ["기장 없음 (신규)","다른 세무사에서 이관","직접 기장 중"] },
  ],
};

const STEP_LABELS = ["기본 정보", "사전 질문", "확인 및 제출"];

/* ═══ 메인 컴포넌트 ═══ */
export default function IntakePage() {
  const nav = useNavigate();
  const [step, setStep] = useState(1);
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [form, setForm] = useState({
    name: "", phone: "", email: "",
    category: "",
    method: "phone",
    urgency: "normal",
    preferredDate: "",
    description: "",
    answers: {},
  });

  const up = (k, v) => setForm(p => ({ ...p, [k]: v }));
  const upA = (k, v) => setForm(p => ({ ...p, answers: { ...p.answers, [k]: v } }));
  const cat = CATEGORIES.find(c => c.id === form.category);
  const qs = QUESTIONS[form.category] || [];

  /* 유효성 */
  const canStep2 = form.name.trim() && form.phone.trim() && form.category;
  const canStep3 = qs.filter(q => q.required).every(q => {
    const v = form.answers[q.id];
    if (!v) return false;
    return Array.isArray(v) ? v.length > 0 : String(v).trim() !== "";
  });

  /* ── 제출 (Firebase 저장) ── */
  const handleSubmit = async () => {
    setSubmitting(true);
    setError("");
    try {
      const result = await submitConsultation(form);
      console.log("✅ 저장 완료:", result);
      setSubmitted(true);
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (err) {
      console.error("❌ 저장 실패:", err);
      setError("저장 중 오류가 발생했습니다. 다시 시도해주세요.");
    } finally {
      setSubmitting(false);
    }
  };

  /* ── 제출 완료 ── */
  if (submitted) {
    return (
      <div className="ip-page">
        <section className="ip-hero">
          <h1 className="ip-hero-title">상담 예약</h1>
        </section>
        <section className="ip-section">
          <div className="ip-inner ip-narrow">
            <div className="ip-done">
              <div className="ip-done-icon">✅</div>
              <h2 className="ip-done-title">예약이 접수되었습니다</h2>
              <p className="ip-done-desc">
                입력하신 연락처로 확인 안내를 드리겠습니다.<br />
                영업일 기준 1일 이내 연락드립니다.
              </p>
              <button className="ip-btn-primary lg" onClick={() => nav("/")} style={{ marginTop: 24 }}>
                홈으로 돌아가기
              </button>
            </div>
          </div>
        </section>
      </div>
    );
  }

  return (
    <div className="ip-page">
      {/* ── 페이지 헤더 ── */}
      <section className="ip-hero">
        <h1 className="ip-hero-title">상담 예약</h1>
        <p className="ip-hero-desc">사전질문을 미리 작성해주시면 더 정확한 상담이 가능합니다</p>
      </section>

      <section className="ip-section">
        <div className="ip-inner ip-narrow">

          {/* ── Progress Bar ── */}
          <div className="ip-progress">
            {STEP_LABELS.map((label, i) => (
              <div key={i} className={`ip-prog-step ${step === i + 1 ? "active" : ""} ${step > i + 1 ? "done" : ""}`}>
                <div className="ip-prog-dot">{step > i + 1 ? "✓" : i + 1}</div>
                <div className="ip-prog-label">{label}</div>
              </div>
            ))}
          </div>

          {/* ════════════════════════════
             STEP 1: 기본 정보
          ════════════════════════════ */}
          {step === 1 && (
            <div className="ip-form-step ip-fade">
              <h2 className="ip-step-title">기본 정보</h2>

              <Field label="이름" required>
                <input className="ip-input" placeholder="홍길동" value={form.name} onChange={e => up("name", e.target.value)} />
              </Field>

              <Field label="연락처" required>
                <input className="ip-input" placeholder="010-0000-0000" value={form.phone} onChange={e => up("phone", e.target.value)} />
              </Field>

              <Field label="이메일" optional>
                <input className="ip-input" placeholder="email@example.com" value={form.email} onChange={e => up("email", e.target.value)} />
              </Field>

              <Field label="상담 분야" required>
                <div className="ip-cat-grid">
                  {CATEGORIES.map(c => (
                    <button key={c.id}
                      className={`ip-cat-btn ${form.category === c.id ? "on" : ""}`}
                      onClick={() => up("category", c.id)}>
                      <span className="ip-cat-icon">{c.icon}</span>
                      <span>{c.name}</span>
                    </button>
                  ))}
                </div>
              </Field>

              <Field label="희망 상담 방식">
                <div className="ip-pill-row">
                  {[["phone", "📞 유선"], ["visit", "🏢 대면"], ["online", "💻 화상"]].map(([v, l]) => (
                    <label key={v} className={`ip-pill ${form.method === v ? "on" : ""}`}>
                      <input type="radio" name="method" value={v} checked={form.method === v} onChange={() => up("method", v)} />
                      {l}
                    </label>
                  ))}
                </div>
              </Field>

              <Field label="긴급도">
                <div className="ip-pill-row">
                  {[["normal", "여유 있음"], ["soon", "1개월 내"], ["urgent", "2주 내 급함"]].map(([v, l]) => (
                    <label key={v} className={`ip-pill ${form.urgency === v ? "on" : ""}`}>
                      <input type="radio" name="urgency" value={v} checked={form.urgency === v} onChange={() => up("urgency", v)} />
                      {l}
                    </label>
                  ))}
                </div>
              </Field>

              <Field label="희망 상담 일시" optional>
                <input type="datetime-local" className="ip-input" value={form.preferredDate} onChange={e => up("preferredDate", e.target.value)} />
              </Field>

              <div className="ip-nav">
                <div />
                <button className="ip-btn-primary" disabled={!canStep2} onClick={() => { setStep(2); window.scrollTo({ top: 0, behavior: "smooth" }); }}>
                  다음 →
                </button>
              </div>
            </div>
          )}

          {/* ════════════════════════════
             STEP 2: 사전 질문
          ════════════════════════════ */}
          {step === 2 && (
            <div className="ip-form-step ip-fade">
              <h2 className="ip-step-title">{cat?.icon} {cat?.name} — 사전 질문</h2>
              <p className="ip-step-desc">아래 질문에 답변해주시면 더 정확한 상담이 가능합니다</p>

              {qs.map(q => (
                <Field key={q.id} label={q.label} required={q.required} optional={!q.required}>
                  {q.type === "text" && (
                    <input className="ip-input" placeholder={q.placeholder || ""} value={form.answers[q.id] || ""} onChange={e => upA(q.id, e.target.value)} />
                  )}
                  {q.type === "number" && (
                    <input className="ip-input" type="number" placeholder={q.placeholder || ""} value={form.answers[q.id] || ""} onChange={e => upA(q.id, e.target.value)} />
                  )}
                  {q.type === "date" && (
                    <input className="ip-input" type="date" value={form.answers[q.id] || ""} onChange={e => upA(q.id, e.target.value)} />
                  )}
                  {q.type === "select" && (
                    <select className="ip-input" value={form.answers[q.id] || ""} onChange={e => upA(q.id, e.target.value)}>
                      <option value="">선택해주세요</option>
                      {q.options.map(o => <option key={o} value={o}>{o}</option>)}
                    </select>
                  )}
                  {q.type === "multi" && (
                    <div className="ip-multi-row">
                      {q.options.map(o => {
                        const sel = form.answers[q.id] || [];
                        const on = sel.includes(o);
                        return (
                          <button key={o} type="button"
                            className={`ip-multi-btn ${on ? "on" : ""}`}
                            onClick={() => upA(q.id, on ? sel.filter(x => x !== o) : [...sel, o])}>
                            {o}
                          </button>
                        );
                      })}
                    </div>
                  )}
                </Field>
              ))}

              <Field label="간단한 상황 설명" optional>
                <textarea className="ip-input ip-textarea" rows={4} placeholder="상담받고 싶은 내용을 자유롭게 적어주세요"
                  value={form.description} onChange={e => up("description", e.target.value)} />
              </Field>

              <div className="ip-nav">
                <button className="ip-btn-outline" onClick={() => { setStep(1); window.scrollTo({ top: 0, behavior: "smooth" }); }}>← 이전</button>
                <button className="ip-btn-primary" disabled={!canStep3} onClick={() => { setStep(3); window.scrollTo({ top: 0, behavior: "smooth" }); }}>다음 →</button>
              </div>
            </div>
          )}

          {/* ════════════════════════════
             STEP 3: 확인 및 제출
          ════════════════════════════ */}
          {step === 3 && (
            <div className="ip-form-step ip-fade">
              <h2 className="ip-step-title">확인 및 제출</h2>

              <div className="ip-review">
                {/* 기본 정보 */}
                <div className="ip-review-sec">
                  <div className="ip-review-label">기본 정보</div>
                  <Row l="이름" r={form.name} />
                  <Row l="연락처" r={form.phone} />
                  {form.email && <Row l="이메일" r={form.email} />}
                  <Row l="상담 분야" r={`${cat?.icon} ${cat?.name}`} />
                  <Row l="상담 방식" r={form.method === "phone" ? "유선" : form.method === "visit" ? "대면" : "화상"} />
                  <Row l="긴급도" r={form.urgency === "normal" ? "여유 있음" : form.urgency === "soon" ? "1개월 내" : "2주 내 급함"} />
                  {form.preferredDate && <Row l="희망 일시" r={form.preferredDate.replace("T", " ")} />}
                </div>

                {/* 사전 질문 답변 */}
                {Object.keys(form.answers).length > 0 && (
                  <div className="ip-review-sec">
                    <div className="ip-review-label">사전 질문 답변</div>
                    {qs.map(q => {
                      const v = form.answers[q.id];
                      if (!v || (Array.isArray(v) && !v.length)) return null;
                      return <Row key={q.id} l={q.label} r={Array.isArray(v) ? v.join(", ") : v} />;
                    })}
                  </div>
                )}

                {/* 상황 설명 */}
                {form.description && (
                  <div className="ip-review-sec">
                    <div className="ip-review-label">상황 설명</div>
                    <p className="ip-review-desc">{form.description}</p>
                  </div>
                )}
              </div>

              <div className="ip-consent">
                제출하신 정보는 상담 목적으로만 사용되며, 상담 종료 후 안전하게 관리됩니다.
              </div>

              {error && <div className="ip-error">{error}</div>}

              <div className="ip-nav">
                <button className="ip-btn-outline" onClick={() => { setStep(2); window.scrollTo({ top: 0, behavior: "smooth" }); }}>← 이전</button>
                <button className="ip-btn-primary lg" onClick={handleSubmit} disabled={submitting}>
                  {submitting ? "제출 중..." : "상담 예약 제출"}
                </button>
              </div>
            </div>
          )}

        </div>
      </section>
    </div>
  );
}

/* ═══ 서브 컴포넌트 ═══ */
function Field({ label, required, optional, children }) {
  return (
    <div className="ip-field">
      <label className="ip-label">
        {label}
        {required && <span className="ip-req"> *</span>}
        {optional && <span className="ip-opt"> (선택)</span>}
      </label>
      {children}
    </div>
  );
}

function Row({ l, r }) {
  return (
    <div className="ip-review-row">
      <span className="ip-review-row-l">{l}</span>
      <span className="ip-review-row-r">{r}</span>
    </div>
  );
}
