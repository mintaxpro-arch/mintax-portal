import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import "./ServicesPage.css";

/* ═══ 데이터 ═══ */
const CATEGORIES = [
  { id: "inheritance", icon: "🏛️", name: "상속세", desc: "상속재산 평가부터 신고·납부·연부연납까지 전 과정 대리",
    needs: [
      "피상속인 사망 후 6개월 이내 신고가 필요한 경우",
      "상속재산 규모가 크거나 복잡한 경우",
      "사전증여와 합산 이슈가 있는 경우",
      "상속인 간 분할 협의가 필요한 경우",
      "연부연납·물납을 검토하는 경우",
    ],
    docs: ["가족관계증명서 (상세)", "사망진단서", "부동산 등기부등본", "금융자산 내역서 (금감원 조회)", "사전증여 내역"],
    risks: [
      "신고 기한(6개월)을 넘기면 무신고 가산세가 부과됩니다.",
      "사전증여 합산 누락 시 추후 세무조사 대상이 될 수 있습니다.",
      "상속재산 평가 방법에 따라 세액이 크게 달라질 수 있습니다.",
    ],
    faqs: [
      { q: "상속세 신고 기한은?", a: "사망일이 속하는 달의 말일부터 6개월 이내입니다. 피상속인이 비거주자인 경우 9개월입니다." },
      { q: "배우자 상속공제는 얼마나?", a: "최소 5억원, 법정상속분 한도 내에서 실제 상속받은 금액(최대 30억원)까지 공제됩니다." },
      { q: "사전증여도 합산되나요?", a: "상속인에 대한 사전증여는 10년, 상속인 외의 자에 대한 증여는 5년 이내 것이 합산됩니다." },
      { q: "분납/연부연납이 가능한가요?", a: "납부세액이 1천만원 초과 시 분납, 2천만원 초과 시 연부연납(최대 5년)이 가능합니다." },
    ],
  },
  { id: "gift", icon: "🎁", name: "증여세", desc: "증여 계획 수립, 세액 시뮬레이션, 신고 대행",
    needs: [
      "자녀에게 부동산·현금을 증여하려는 경우",
      "절세를 위한 사전 증여 계획이 필요한 경우",
      "가업승계를 준비하는 경우",
      "부담부증여를 검토하는 경우",
      "혼인 증여재산공제를 활용하려는 경우",
    ],
    docs: ["증여계약서", "가족관계증명서", "부동산 등기부등본", "감정평가서 (해당 시)", "기증여 신고서 사본"],
    risks: [
      "증여 후 3개월 이내 신고하지 않으면 신고불성실 가산세가 부과됩니다.",
      "10년 내 동일인 증여는 합산 과세됩니다.",
      "시가와 기준시가 차이가 크면 평가 방법 선택이 중요합니다.",
    ],
    faqs: [
      { q: "증여세 면제한도는?", a: "배우자 6억원, 직계존비속 5천만원(미성년 2천만원), 기타 친족 1천만원이며 10년간 합산합니다." },
      { q: "부담부증여란?", a: "채무를 함께 이전하는 증여입니다. 채무 부분은 양도소득세, 나머지는 증여세가 과세됩니다." },
      { q: "혼인 증여재산공제는?", a: "2024년부터 혼인신고 전후 2년 이내 직계존속 증여 시 1억원 추가 공제됩니다." },
    ],
  },
  { id: "transfer", icon: "🏠", name: "양도소득세", desc: "비과세 판정, 양도 순서 전략, 신고 대행",
    needs: [
      "부동산 매도를 앞두고 세금 검토가 필요한 경우",
      "1세대 1주택 비과세 요건 확인이 필요한 경우",
      "다주택자 양도 순서 전략이 필요한 경우",
      "비거주자 양도세 검토가 필요한 경우",
      "분양권·입주권 양도 시 세금 검토가 필요한 경우",
    ],
    docs: ["매매계약서 (취득/양도)", "등기부등본", "주민등록초본 (전입이력)", "필요경비 영수증", "가족 보유 주택 현황"],
    risks: [
      "비과세 요건을 잘못 판단하면 예상치 못한 세금이 발생합니다.",
      "다주택자 중과세율 적용 여부를 반드시 사전에 검토해야 합니다.",
      "양도 시기에 따라 세율과 공제가 크게 달라질 수 있습니다.",
    ],
    faqs: [
      { q: "1세대 1주택 비과세 요건은?", a: "2년 이상 보유(조정대상지역은 2년 거주 포함)한 1세대 1주택이며, 양도가액 12억원 이하 시 전액 비과세입니다." },
      { q: "일시적 2주택 비과세는?", a: "종전 주택 취득 후 1년 지나 신규 주택 취득, 신규 취득 후 3년 내 종전 주택 양도 시 비과세됩니다." },
      { q: "장기보유특별공제는?", a: "3년 이상 보유 시 적용되며, 1세대 1주택은 보유·거주 기간에 따라 최대 80%까지 공제됩니다." },
    ],
  },
  { id: "audit", icon: "🔍", name: "세무조사 대응", desc: "사전통지 분석, 소명 전략, 조사 입회 대리",
    needs: [
      "세무조사 사전통지를 받은 경우",
      "조사관 대응 전략이 필요한 경우",
      "자료 준비 및 소명이 필요한 경우",
      "조사 결과에 대한 검토가 필요한 경우",
      "세무조사를 사전에 대비하고 싶은 경우",
    ],
    docs: ["세무조사 사전통지서", "최근 3년 세무신고서", "최근 3년 재무제표", "통장 거래내역", "세금계산서"],
    risks: [
      "조사 초기 대응이 최종 결과에 큰 영향을 미칩니다.",
      "불필요한 자료 제출은 추가 쟁점을 만들 수 있습니다.",
      "조사 결과에 불복하려면 기한(90일)을 반드시 지켜야 합니다.",
    ],
    faqs: [
      { q: "세무조사 통지를 받으면?", a: "당황하지 마시고 즉시 세무전문가와 상담하세요. 통지 후 조사 시작 전까지가 준비의 핵심 기간입니다." },
      { q: "조사 연기 신청이 가능한가요?", a: "천재지변, 질병, 장부 분실 등 정당한 사유가 있으면 연기 신청이 가능합니다." },
      { q: "조사 결과에 불복할 수 있나요?", a: "네. 과세예고통지 후 30일 내 과세전적부심사, 처분 후 90일 내 이의신청·심판청구가 가능합니다." },
    ],
  },
  { id: "appeal", icon: "⚖️", name: "불복 대응", desc: "이의신청·심판청구·행정소송 전 단계 수행",
    needs: [
      "과세처분에 이의가 있는 경우",
      "경정청구가 반려된 경우",
      "조세심판원 청구를 준비하는 경우",
      "행정소송을 검토하는 경우",
      "세무조사 결과에 대한 불복을 원하는 경우",
    ],
    docs: ["과세처분 통지서", "세무조사 결과통지서", "기존 불복 청구서/결정문", "관련 증빙자료", "납세자 주장 근거자료"],
    risks: [
      "불복 기한(90일)을 넘기면 더 이상 다툴 수 없습니다.",
      "쟁점 정리와 증빙 확보가 인용 여부를 좌우합니다.",
      "단계별 전략(이의→심판→소송)을 사전에 수립해야 합니다.",
    ],
    faqs: [
      { q: "불복 절차는?", a: "이의신청(처분청) → 심사/심판청구(국세청/조세심판원) → 행정소송(법원) 순서입니다." },
      { q: "불복 기한은?", a: "처분 통지를 받은 날부터 90일 이내에 청구해야 합니다. 기한 도과 시 불복이 불가합니다." },
      { q: "인용률은 어느 정도인가요?", a: "조세심판원 기준 약 20~25% 수준입니다. 쟁점 정리와 증빙 확보가 핵심입니다." },
    ],
  },
  { id: "bookkeeping", icon: "📋", name: "기장·세무자문", desc: "월 기장, 부가세·소득세·법인세 신고 대행",
    needs: [
      "신규 사업을 시작하는 경우",
      "기존 세무사에서 이관을 원하는 경우",
      "세무 이슈가 복잡해진 경우",
      "절세 전략 자문이 필요한 경우",
      "4대보험·급여 관리가 필요한 경우",
    ],
    docs: ["사업자등록증", "사업용 계좌/카드 내역", "매출자료", "매입 세금계산서", "급여/4대보험 자료"],
    risks: [
      "기장 누락이나 지연은 가산세의 원인이 됩니다.",
      "업종별 특수 세무 이슈를 사전에 파악해야 합니다.",
      "이관 시 기존 신고 내역 확인이 필수입니다.",
    ],
    faqs: [
      { q: "기장을 맡기면 어떤 서비스를?", a: "매월 장부 기장, 부가세·원천세 신고, 종합소득세/법인세 신고, 4대보험 처리 등을 대행합니다." },
      { q: "기장료는 얼마인가요?", a: "업종·매출 규모·거래 건수에 따라 다릅니다. 상담 시 정확한 견적을 안내드립니다." },
      { q: "기존 세무사에서 이관하려면?", a: "해지 의사를 밝히시고, 기존 장부/신고 자료를 전달받으면 됩니다. 이관 절차를 도와드립니다." },
    ],
  },
];

/* ═══ FAQ 아코디언 ═══ */
function FAQItem({ q, a }) {
  const [open, setOpen] = useState(false);
  return (
    <div className={`sp-faq-item ${open ? "open" : ""}`} onClick={() => setOpen(!open)}>
      <div className="sp-faq-q">
        <span>{q}</span>
        <span className="sp-faq-toggle">{open ? "−" : "+"}</span>
      </div>
      {open && <div className="sp-faq-a">{a}</div>}
    </div>
  );
}

/* ═══ 메인 컴포넌트 ═══ */
export default function ServicesPage() {
  const { id } = useParams();
  const nav = useNavigate();
  const [activeId, setActiveId] = useState(id || "inheritance");

  // URL 파라미터 변경 시 탭 동기화
  useEffect(() => {
    if (id && CATEGORIES.find(c => c.id === id)) {
      setActiveId(id);
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  }, [id]);

  const cat = CATEGORIES.find(c => c.id === activeId);

  const handleTabClick = (catId) => {
    setActiveId(catId);
    nav(`/services/${catId}`, { replace: true });
  };

  return (
    <div className="sp-page">
      {/* ── 페이지 헤더 ── */}
      <section className="sp-hero">
        <h1 className="sp-hero-title">전문 분야</h1>
        <p className="sp-hero-desc">분야를 선택하시면 상세 내용을 확인하실 수 있습니다</p>
      </section>

      <section className="sp-section">
        <div className="sp-inner">
          {/* ── 탭 ── */}
          <div className="sp-tabs">
            {CATEGORIES.map(c => (
              <button key={c.id}
                className={`sp-tab ${activeId === c.id ? "on" : ""}`}
                onClick={() => handleTabClick(c.id)}>
                <span>{c.icon}</span>
                <span>{c.name}</span>
              </button>
            ))}
          </div>

          {/* ── 상세 내용 ── */}
          {cat && (
            <div className="sp-detail" key={cat.id}>
              {/* 헤더 */}
              <div className="sp-detail-header">
                <span className="sp-detail-icon">{cat.icon}</span>
                <div>
                  <h2 className="sp-detail-name">{cat.name}</h2>
                  <p className="sp-detail-desc">{cat.desc}</p>
                </div>
              </div>

              {/* 카드 2열 */}
              <div className="sp-cards">
                <div className="sp-card">
                  <h3 className="sp-card-title">💡 이런 경우에 상담이 필요합니다</h3>
                  <ul className="sp-card-list">
                    {cat.needs.map((n, i) => <li key={i}>{n}</li>)}
                  </ul>
                </div>
                <div className="sp-card">
                  <h3 className="sp-card-title">📎 준비하면 좋은 자료</h3>
                  <ul className="sp-card-list">
                    {cat.docs.map((d, i) => <li key={i}>{d}</li>)}
                  </ul>
                </div>
              </div>

              {/* 리스크/주의사항 */}
              <div className="sp-risk">
                <h3 className="sp-risk-title">⚠️ 주의사항</h3>
                <ul className="sp-risk-list">
                  {cat.risks.map((r, i) => <li key={i}>{r}</li>)}
                </ul>
              </div>

              {/* FAQ */}
              {cat.faqs.length > 0 && (
                <div className="sp-faq-section">
                  <h3 className="sp-card-title">❓ 자주 묻는 질문</h3>
                  {cat.faqs.map((f, i) => <FAQItem key={i} q={f.q} a={f.a} />)}
                </div>
              )}

              {/* CTA */}
              <div className="sp-cta">
                <button className="sp-cta-btn" onClick={() => nav("/intake")}>
                  {cat.icon} {cat.name} 상담 예약하기
                </button>
              </div>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
