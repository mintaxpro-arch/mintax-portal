import { useState } from "react";
import { useNavigate } from "react-router-dom";
import "./Home.css";

/* ═══ 데이터 ═══ */
const SERVICES = [
  { id: "inheritance", icon: "🏛️", name: "상속세",       desc: "상속재산 평가부터 신고·납부·연부연납까지 전 과정 대리" },
  { id: "gift",        icon: "🎁", name: "증여세",       desc: "증여 계획 수립, 세액 시뮬레이션, 신고 대행" },
  { id: "transfer",    icon: "🏠", name: "양도소득세",    desc: "비과세 판정, 양도 순서 전략, 신고 대행" },
  { id: "audit",       icon: "🔍", name: "세무조사 대응", desc: "사전통지 분석, 소명 전략, 조사 입회 대리" },
  { id: "appeal",      icon: "⚖️", name: "불복 대응",    desc: "이의신청·심판청구·행정소송 전 단계 수행" },
  { id: "bookkeeping", icon: "📋", name: "기장·세무자문", desc: "월 기장, 부가세·소득세·법인세 신고 대행" },
];

const STEPS = [
  { num: "01", icon: "📝", title: "상담 예약",  desc: "온라인 사전질문으로\n핵심 쟁점 사전 파악" },
  { num: "02", icon: "💬", title: "맞춤 상담",  desc: "유선·대면·화상 중\n편한 방식으로 상담" },
  { num: "03", icon: "📎", title: "자료 수집",  desc: "전용 링크로\n필요 서류 안내·업로드" },
  { num: "04", icon: "⚡", title: "업무 수행",  desc: "신고·조사 대응·\n불복 등 업무 진행" },
  { num: "05", icon: "📋", title: "결과 안내",  desc: "보고서·납부 안내를\n링크 하나로 전달" },
];

const STRENGTHS = [
  { icon: "🎯", title: "사전 분석 중심",       desc: "상담 전 사전질문으로 쟁점을 파악하여 첫 상담부터 핵심에 집중합니다" },
  { icon: "📂", title: "체계적 자료 관리",     desc: "업무별 체크리스트와 전용 업로드 링크로 누락 없이 자료를 수집합니다" },
  { icon: "🔗", title: "링크 하나로 끝",       desc: "진행상황, 결과, 납부 안내를 하나의 링크로 제공합니다" },
  { icon: "🛡️", title: "상속·조사·불복 전문", desc: "고부가가치 업무에 집중하여 깊이 있는 전문성을 제공합니다" },
];

/* ═══ 메인 컴포넌트 ═══ */
export default function Home() {
  const nav = useNavigate();

  return (
    <div className="mt-home">

      {/* ══════ HERO ══════ */}
      <section className="mt-hero">
        <div className="mt-hero-bg" />
        <div className="mt-hero-inner">
          <div className="mt-hero-badge">상속 · 증여 · 양도 · 세무조사 · 불복 · 기장</div>
          <h1 className="mt-hero-title">복잡한 세금,<br/>명쾌한 해답</h1>
          <p className="mt-hero-desc">
            정확한 사전 분석과 체계적인 업무 프로세스로<br/>
            최적의 세무 솔루션을 제공합니다
          </p>
          <div className="mt-hero-ctas">
            <button className="mt-btn-primary" onClick={() => nav("/intake")}>상담 예약하기</button>
            <button className="mt-btn-ghost" onClick={() => nav("/services")}>전문분야 보기</button>
          </div>
        </div>
      </section>

      {/* ══════ 전문 분야 ══════ */}
      <section className="mt-section">
        <div className="mt-inner">
          <h2 className="mt-sec-title">전문 분야</h2>
          <p className="mt-sec-desc">각 분야별 풍부한 경험을 바탕으로 맞춤 서비스를 제공합니다</p>
          <div className="mt-svc-grid">
            {SERVICES.map(s => (
              <div key={s.id} className="mt-svc-card" onClick={() => nav(`/services/${s.id}`)}>
                <div className="mt-svc-icon">{s.icon}</div>
                <div className="mt-svc-name">{s.name}</div>
                <div className="mt-svc-desc">{s.desc}</div>
                <span className="mt-svc-arrow">→</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ══════ 진행 방식 ══════ */}
      <section className="mt-section mt-white">
        <div className="mt-inner">
          <h2 className="mt-sec-title">진행 방식</h2>
          <p className="mt-sec-desc">상담부터 결과 안내까지, 체계적으로 진행합니다</p>
          <div className="mt-steps">
            {STEPS.map((s) => (
              <div key={s.num} className="mt-step">
                <div className="mt-step-num">{s.num}</div>
                <div className="mt-step-icon">{s.icon}</div>
                <div className="mt-step-title">{s.title}</div>
                <div className="mt-step-desc">{s.desc}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ══════ 왜 민택스 ══════ */}
      <section className="mt-section">
        <div className="mt-inner">
          <h2 className="mt-sec-title">왜 민택스인가</h2>
          <div className="mt-str-grid">
            {STRENGTHS.map((s, i) => (
              <div key={i} className="mt-str-card">
                <div className="mt-str-icon">{s.icon}</div>
                <div className="mt-str-title">{s.title}</div>
                <div className="mt-str-desc">{s.desc}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ══════ 수수료 ══════ */}
      <section className="mt-section mt-white">
        <div className="mt-inner">
          <h2 className="mt-sec-title">수수료 안내</h2>
          <p className="mt-sec-desc">업무 범위와 비용을 투명하게 안내드립니다</p>
          <div className="mt-fee-grid">
            <div className="mt-fee-card">
              <div className="mt-fee-label">✅ 포함</div>
              <ul className="mt-fee-list">
                <li>신고서 작성 및 제출</li>
                <li>관할 세무서 보완요구 대응 (1~2회)</li>
                <li>납부 안내 및 분납/연부연납 안내</li>
                <li>진행상황 수시 공유</li>
              </ul>
            </div>
            <div className="mt-fee-card">
              <div className="mt-fee-label sep">📌 별도</div>
              <ul className="mt-fee-list">
                <li>수정신고 / 경정청구</li>
                <li>세무조사 대응 (별도 수임)</li>
                <li>불복 청구 (별도 수임)</li>
                <li>감정평가 / 제증명 등 실비</li>
              </ul>
            </div>
          </div>
          <p className="mt-fee-note">※ 구체적인 수수료는 업무 유형과 복잡도에 따라 상담 시 안내드립니다.</p>
        </div>
      </section>

      {/* ══════ 하단 CTA ══════ */}
      <section className="mt-cta">
        <div className="mt-cta-inner">
          <h2 className="mt-cta-title">세금 고민, 지금 바로 상담받으세요</h2>
          <p className="mt-cta-desc">
            온라인 예약으로 사전질문을 미리 제출하시면<br/>
            더 정확하고 효율적인 상담이 가능합니다
          </p>
          <div className="mt-cta-btns">
            <button className="mt-btn-white" onClick={() => nav("/intake")}>상담 예약하기</button>
            <a className="mt-btn-ghost-w" href="tel:02-0000-0000">📞 02-0000-0000</a>
          </div>
        </div>
      </section>
    </div>
  );
}
