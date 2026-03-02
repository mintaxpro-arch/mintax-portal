import {
  collection, doc, addDoc, getDoc, getDocs, updateDoc, deleteDoc,
  query, where, orderBy, serverTimestamp, Timestamp,
} from "firebase/firestore";
import { ref, uploadBytes, getDownloadURL } from "firebase/storage";
import { db, storage } from "../firebase.js";

/* ═══════════════════════════════════════
   1. 상담 예약 (IntakePage → Firestore)
═══════════════════════════════════════ */

/** 상담 예약 제출 → consultations 컬렉션에 저장 + cases 컬렉션에 케이스 자동 생성 */
export async function submitConsultation(formData) {
  // 1) consultations에 원본 폼 데이터 저장
  const consultRef = await addDoc(collection(db, "consultations"), {
    ...formData,
    createdAt: serverTimestamp(),
  });

  // 2) cases에 케이스 자동 생성
  const caseRef = await addDoc(collection(db, "cases"), {
    consultationId: consultRef.id,
    clientName: formData.name,
    phone: formData.phone,
    email: formData.email || "",
    type: formData.category,
    stage: "intake",
    priority: formData.urgency || "normal",
    method: formData.method || "phone",
    dueDate: "",
    memo: "",
    missingDocs: 0,
    totalDocs: 0,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });

  return { consultationId: consultRef.id, caseId: caseRef.id };
}

/* ═══════════════════════════════════════
   2. 케이스 관리 (AdminBoard)
═══════════════════════════════════════ */

/** 모든 케이스 조회 */
export async function getAllCases() {
  const q = query(collection(db, "cases"), orderBy("createdAt", "desc"));
  const snap = await getDocs(q);
  return snap.docs.map(d => ({ id: d.id, ...d.data() }));
}

/** 케이스 단계 변경 */
export async function updateCaseStage(caseId, newStage) {
  await updateDoc(doc(db, "cases", caseId), {
    stage: newStage,
    updatedAt: serverTimestamp(),
  });
}

/** 케이스 메모 저장 */
export async function updateCaseMemo(caseId, memo) {
  await updateDoc(doc(db, "cases", caseId), {
    memo,
    updatedAt: serverTimestamp(),
  });
}

/** 케이스 필드 업데이트 (범용) */
export async function updateCase(caseId, fields) {
  await updateDoc(doc(db, "cases", caseId), {
    ...fields,
    updatedAt: serverTimestamp(),
  });
}

/** 케이스 1개 조회 (토큰/ID로) */
export async function getCaseById(caseId) {
  const snap = await getDoc(doc(db, "cases", caseId));
  if (!snap.exists()) return null;
  return { id: snap.id, ...snap.data() };
}

/* ═══════════════════════════════════════
   3. 체크리스트 (RequestPage)
═══════════════════════════════════════ */

/** 케이스의 체크리스트 조회 */
export async function getChecklist(caseId) {
  const q = query(collection(db, "checklists"), where("caseId", "==", caseId));
  const snap = await getDocs(q);
  return snap.docs.map(d => ({ id: d.id, ...d.data() }));
}

/** 체크리스트 항목 여러 개 생성 (케이스 생성 시 템플릿에서) */
export async function createChecklist(caseId, items) {
  const promises = items.map(item =>
    addDoc(collection(db, "checklists"), {
      caseId,
      title: item.title,
      required: item.required,
      desc: item.desc || "",
      status: "missing",
      fileURL: "",
      fileName: "",
      createdAt: serverTimestamp(),
    })
  );
  return Promise.all(promises);
}

/** 체크리스트 항목 상태 업데이트 (업로드 완료 등) */
export async function updateChecklistItem(itemId, fields) {
  await updateDoc(doc(db, "checklists", itemId), {
    ...fields,
    updatedAt: serverTimestamp(),
  });
}

/* ═══════════════════════════════════════
   4. 파일 업로드 (Storage)
═══════════════════════════════════════ */

/** 파일 업로드 → Storage에 저장 + URL 반환 */
export async function uploadFile(caseId, file, itemId) {
  const path = `cases/${caseId}/${itemId}_${file.name}`;
  const storageRef = ref(storage, path);
  await uploadBytes(storageRef, file);
  const url = await getDownloadURL(storageRef);
  return { url, path };
}

/* ═══════════════════════════════════════
   5. 메시지 (Q&A)
═══════════════════════════════════════ */

/** 메시지 목록 조회 */
export async function getMessages(caseId) {
  const q = query(
    collection(db, "messages"),
    where("caseId", "==", caseId),
    orderBy("createdAt", "asc")
  );
  const snap = await getDocs(q);
  return snap.docs.map(d => ({ id: d.id, ...d.data() }));
}

/** 메시지 전송 */
export async function sendMessage(caseId, from, content) {
  return addDoc(collection(db, "messages"), {
    caseId,
    from,       // "client" 또는 "staff"
    content,
    createdAt: serverTimestamp(),
  });
}
