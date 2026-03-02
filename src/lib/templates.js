import { BRAND_NAME } from "../config";
import { serviceLabel } from "./format";

export const SERVICE_TYPES = [
  { value: "inheritance", label: "상속" },
  { value: "gift", label: "증여" },
  { value: "cgt", label: "양도" },
  { value: "audit", label: "세무조사" },
  { value: "appeal", label: "불복" },
  { value: "bookkeeping", label: "기장" },
];

export function getIntakeQuestions(serviceType) {
  switch (serviceType) {
    case "inheritance":
      return [
        { key: "deathDate", label: "사망일(대략)", type: "text", placeholder: "예: 2026-02-10" },
        { key: "heirsCount", label: "상속인 수", type: "text", placeholder: "예: 3명" },
        { key: "assets", label: "주요 자산(부동산/금융/법인 등)", type: "textarea", placeholder: "예: 아파트 1채, 예금 2억…" },
        { key: "deadline", label: "긴급도", type: "select", options: [
          { value: "within_2w", label: "2주 이내" },
          { value: "within_1m", label: "1개월 이내" },
          { value: "within_3m", label: "3개월 이내" },
          { value: "later", label: "여유 있음" },
        ]},
      ];
    case "audit":
      return [
        { key: "notice", label: "통지서/과세예고/출석요구 등 서류가 있나요?", type: "select", options: [
          { value: "yes", label: "있음" },
          { value: "no", label: "없음" },
        ]},
        { key: "issue", label: "쟁점 요약(무엇이 문제인지)", type: "textarea", placeholder: "예: 가공경비 지적, 매출누락…" },
        { key: "due", label: "기한(있다면)", type: "text", placeholder: "예: 3/15까지 의견 제출" },
      ];
    case "appeal":
      return [
        { key: "dispositionDate", label: "처분통지일(있다면)", type: "text", placeholder: "예: 2026-02-20" },
        { key: "stage", label: "현재 단계", type: "select", options: [
          { value: "objection", label: "이의신청" },
          { value: "appeal", label: "심사/심판" },
          { value: "lawsuit", label: "행정소송" },
        ]},
        { key: "issue", label: "쟁점 요약(핵심만)", type: "textarea", placeholder: "예: 필요경비 부인, 과세표준 산정 오류…" },
      ];
    default:
      return [
        { key: "issue", label: "상황 요약(핵심만)", type: "textarea", placeholder: "예: 부동산 양도 예정, 절세 상담…" },
      ];
  }
}

export function getDocsChecklist(templateKey) {
  if (templateKey?.startsWith("inheritance")) {
    return {
      required: [
        "가족관계증명서/기본증명서(상속인 전원)",
        "사망일 확인자료(사망진단서 등)",
        "부동산 등기부등본(해당되는 경우)",
      ],
      optional: [
        "금융자산 내역(은행/증권)",
        "임대차계약서(전세/월세)",
        "채무자료(대출/미지급금)",
        "사전증여 내역(최근 10년, 해당 시)",
      ],
    };
  }
  if (templateKey?.startsWith("audit")) {
    return {
      required: [
        "조사/통지 관련 서류(통지서, 과세예고, 출석요구 등)",
        "쟁점 요약(간단 메모도 OK)",
      ],
      optional: [
        "관련 계약서/거래내역",
        "증빙자료(세금계산서/통장/메신저 대화 등)",
      ],
    };
  }
  if (templateKey?.startsWith("appeal")) {
    return {
      required: [
        "처분통지서/결정문(과세 근거 서류)",
        "쟁점 요약(무엇이 억울한지 핵심)",
      ],
      optional: [
        "증빙자료(쟁점별로 정리되면 더 좋음)",
        "유사사례/판례(있다면)",
      ],
    };
  }
  return {
    required: ["상황 요약(간단 메모)", "관련 계약서/증빙(있다면)"],
    optional: ["추가 자료는 검토 후 안내드립니다."],
  };
}

export function buildDocsRequestMessage({ link, clientName, serviceType }) {
  const svc = serviceLabel(serviceType);
  const name = clientName ? `${clientName}님` : "고객님";
  return [
    `[${BRAND_NAME}] ${name}`,
    `${svc} 관련 자료 요청 링크입니다.`,
    link,
    "",
    "✔ 자료는 카톡으로 사진 찍어 보내주셔도 됩니다.",
    "✔ PC가 편하시면 이메일로 보내셔도 됩니다.",
    "",
    "※ 개인정보 보호를 위해 필요한 범위에서만 요청드립니다.",
  ].join("\n");
}