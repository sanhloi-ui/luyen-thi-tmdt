import { CAC_CHUONG, CAC_MUC_DO, type DuLieu } from "./kieu";
import { kiemTraDe } from "./de-thi";

const SO_CAU_MOI_O = { nhan_biet: 4, thong_hieu: 9, van_dung: 7 } as const;

const laDoiTuong = (x: unknown): x is Record<string, unknown> =>
  typeof x === "object" && x !== null && !Array.isArray(x);
const laChuoi = (x: unknown): x is string => typeof x === "string" && x.trim() !== "";

/** Trả về danh sách lỗi; mảng rỗng nghĩa là dữ liệu hợp lệ. */
export function kiemTraDuLieu(x: unknown): string[] {
  if (!laDoiTuong(x)) return ["Tệp dữ liệu không đúng cấu trúc."];
  const loi: string[] = [];

  const thang = x.thang_diem;
  if (!laDoiTuong(thang) || thang.chi_dung_dap_an !== 0.1 || thang.dung_va_giai_thich !== 0.5)
    loi.push("Thang điểm phải là 0,1 và 0,5.");

  const mucDo = x.muc_do;
  if (!laDoiTuong(mucDo) || !CAC_MUC_DO.every((m) => laChuoi(mucDo[m]))) loi.push("Thiếu tên các mức độ.");

  if (!Array.isArray(x.cau_hoi)) return [...loi, "Thiếu danh sách câu hỏi."];
  if (!Array.isArray(x.de_thi_thu)) return [...loi, "Thiếu danh sách đề thi thử."];

  const ma = new Set<string>();
  x.cau_hoi.forEach((c: unknown, i: number) => {
    const ten = laDoiTuong(c) && laChuoi(c.id) ? c.id : `thứ ${i + 1}`;
    const hopLe =
      laDoiTuong(c) &&
      laChuoi(c.id) &&
      (CAC_CHUONG as readonly unknown[]).includes(c.chuong) &&
      laChuoi(c.chu_de) &&
      (CAC_MUC_DO as readonly unknown[]).includes(c.muc_do) &&
      laChuoi(c.nhan_dinh) &&
      (c.dap_an === "Đúng" || c.dap_an === "Sai") &&
      Array.isArray(c.y_chinh) &&
      c.y_chinh.length === 2 &&
      c.y_chinh.every(laChuoi) &&
      laChuoi(c.vi_du) &&
      (c.can_cu === null || laChuoi(c.can_cu)) &&
      laChuoi(c.giai_thich_mau);
    if (!hopLe) loi.push(`Câu ${ten} thiếu hoặc sai trường dữ liệu.`);
    if (ma.has(ten)) loi.push(`Câu ${ten} bị trùng mã.`);
    ma.add(ten);
  });
  if (loi.length > 0) return loi;

  const { cau_hoi, de_thi_thu } = x as unknown as DuLieu;
  if (cau_hoi.length !== 120) loi.push(`Cần 120 câu, tệp có ${cau_hoi.length} câu.`);
  for (const ch of CAC_CHUONG)
    for (const m of CAC_MUC_DO) {
      const n = cau_hoi.filter((c) => c.chuong === ch && c.muc_do === m).length;
      if (n !== SO_CAU_MOI_O[m]) loi.push(`Chương ${ch}, mức ${m}: cần ${SO_CAU_MOI_O[m]} câu, có ${n}.`);
    }

  if (de_thi_thu.length !== 12) loi.push(`Cần 12 đề, tệp có ${de_thi_thu.length} đề.`);
  const theoMa = new Map(cau_hoi.map((c) => [c.id, c]));
  const daDung = new Set<string>();
  de_thi_thu.forEach((de, i) => {
    if (!laDoiTuong(de) || typeof de.so_de !== "number" || !Array.isArray(de.cau)) {
      loi.push(`Đề thứ ${i + 1} sai cấu trúc.`);
      return;
    }
    const cau = de.cau.map((id) => theoMa.get(id));
    if (cau.some((c) => !c)) loi.push(`Đề ${de.so_de} có mã câu không tồn tại.`);
    else loi.push(...kiemTraDe(cau.map((c) => c!)).map((l) => `Đề ${de.so_de}: ${l}`));
    for (const id of de.cau) {
      if (daDung.has(id)) loi.push(`Câu ${id} nằm trong nhiều đề.`);
      daDung.add(id);
    }
  });
  return loi;
}

export class LoiDuLieu extends Error {
  chiTiet: string[];
  constructor(thongBao: string, chiTiet: string[] = []) {
    super(thongBao);
    this.chiTiet = chiTiet;
  }
}

export async function taiDuLieu(): Promise<DuLieu> {
  let phanHoi: Response;
  try {
    phanHoi = await fetch(`${import.meta.env.BASE_URL}data/cau-hoi-dung-sai.json`);
  } catch {
    throw new LoiDuLieu("Không tải được bộ câu hỏi. Kiểm tra kết nối mạng rồi bấm Tải lại.");
  }
  if (!phanHoi.ok) throw new LoiDuLieu(`Không tìm thấy tệp câu hỏi (mã lỗi ${phanHoi.status}).`);
  let tho: unknown;
  try {
    tho = await phanHoi.json();
  } catch {
    throw new LoiDuLieu("Tệp câu hỏi bị hỏng, không đọc được định dạng JSON.");
  }
  const loi = kiemTraDuLieu(tho);
  if (loi.length > 0) throw new LoiDuLieu("Bộ câu hỏi có lỗi nên chưa mở được bài luyện.", loi);
  return tho as DuLieu;
}
