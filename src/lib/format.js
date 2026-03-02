export function digitsOnly(v = "") {
  return String(v).replace(/[^\d]/g, "");
}

export function formatPhone(v = "") {
  const d = digitsOnly(v);
  if (d.length <= 3) return d;
  if (d.length <= 7) return `${d.slice(0,3)}-${d.slice(3)}`;
  if (d.length <= 10) return `${d.slice(0,3)}-${d.slice(3,6)}-${d.slice(6)}`;
  return `${d.slice(0,3)}-${d.slice(3,7)}-${d.slice(7,11)}`;
}

export function safeTrim(v) {
  const s = (v ?? "").toString().trim();
  return s.length ? s : null;
}

export function serviceLabel(serviceType) {
  switch (serviceType) {
    case "inheritance": return "상속";
    case "gift": return "증여";
    case "cgt": return "양도";
    case "audit": return "세무조사";
    case "appeal": return "불복";
    case "bookkeeping": return "기장";
    default: return serviceType || "-";
  }
}