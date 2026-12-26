import { CAC_CHUONG, CAC_MUC_DO, type LanThiThu, type MucDo, type TienDo, type TienDoCau } from "./kieu";
import { HAN_CUOI } from "./lich";

export const KHOA_TIEN_DO = "tmdt-dung-sai-v2";
export const tienDoTrong = (): TienDo => ({ phienBan: 2, cauHoi: {}, thiThu: [] });

const laDoiTuong = (x: unknown): x is Record<string, unknown> =>
  typeof x === "object" && x !== null && !Array.isArray(x);
const laSoDem = (x: unknown): x is number => typeof x === "number" && Number.isInteger(x) && x >= 0;
const laDiem = (x: unknown): x is number => typeof x === "number" && x >= 0 && x <= 5;
const laNgay = (x: unknown): x is string => typeof x === "string" && !Number.isNaN(Date.parse(x));

function docCau(x: unknown): TienDoCau | null {
  if (!laDoiTuong(x) || !laSoDem(x.soLanLam) || !laSoDem(x.chuoiDat)) return null;
  if (typeof x.datGanNhat !== "boolean" || typeof x.danhDau !== "boolean") return null;
  if (x.soLanLam > 0 && !laNgay(x.onLaiLuc)) return null;
  const han = x.soLanLam > 0 ? new Date(x.onLaiLuc as string) : null;
  return {
    soLanLam: x.soLanLam,
    datGanNhat: x.datGanNhat,
    chuoiDat: x.chuoiDat,
    onLaiLuc: han ? (han > HAN_CUOI ? HAN_CUOI : han).toISOString() : "",
    danhDau: x.danhDau,
    ...(typeof x.giaiThichGanNhat === "string" && x.giaiThichGanNhat
      ? { giaiThichGanNhat: x.giaiThichGanNhat.slice(0, 2000) }
      : {}),
  };
}

function docLanThi(x: unknown, maHopLe: Set<string>): LanThiThu | null {
  if (!laDoiTuong(x) || !laNgay(x.luc) || !laDiem(x.diem) || !Array.isArray(x.cau)) return null;
  if (x.soDe !== null && !laSoDem(x.soDe)) return null;
  if (!x.cau.every((id) => typeof id === "string" && maHopLe.has(id))) return null;
  const { diemTheoChuong: ch, diemTheoMucDo: md } = x;
  if (!laDoiTuong(ch) || !laDoiTuong(md)) return null;
  if (!CAC_CHUONG.every((c) => laDiem(ch[c])) || !CAC_MUC_DO.every((m) => laDiem(md[m]))) return null;
  return {
    luc: x.luc,
    soDe: x.soDe as number | null,
    cau: x.cau as string[],
    diem: x.diem,
    diemTheoChuong: Object.fromEntries(CAC_CHUONG.map((c) => [c, ch[c]])) as Record<number, number>,
    diemTheoMucDo: Object.fromEntries(CAC_MUC_DO.map((m) => [m, md[m]])) as Record<MucDo, number>,
  };
}

/** Đọc tiến độ từ chuỗi JSON. Trả về null nếu không phải tệp tiến độ của web; bỏ qua từng mục hỏng. */
export function docTienDo(tho: string, maHopLe: Set<string>): TienDo | null {
  let x: unknown;
  try {
    x = JSON.parse(tho);
  } catch {
    return null;
  }
  if (!laDoiTuong(x) || x.phienBan !== 2 || !laDoiTuong(x.cauHoi) || !Array.isArray(x.thiThu)) return null;
  const cauHoi: Record<string, TienDoCau> = {};
  for (const [id, c] of Object.entries(x.cauHoi)) {
    const td = maHopLe.has(id) ? docCau(c) : null;
    if (td) cauHoi[id] = td;
  }
  return {
    phienBan: 2,
    cauHoi,
    thiThu: x.thiThu.map((l) => docLanThi(l, maHopLe)).filter((l) => l !== null),
  };
}

export function docKho(khoa: string): string | null {
  try {
    return localStorage.getItem(khoa);
  } catch {
    return null;
  }
}

/** Trả về false nếu trình duyệt không cho lưu. */
export function ghiKho(khoa: string, giaTri: string | null): boolean {
  try {
    if (giaTri === null) localStorage.removeItem(khoa);
    else localStorage.setItem(khoa, giaTri);
    return true;
  } catch {
    return false;
  }
}
