import { CAC_CHUONG, type CauHoi } from "./kieu";
import { tron } from "./lich";

export const SO_CAU_MOT_DE = 10;

/** Trả về các điểm sai ma trận của một đề; mảng rỗng nghĩa là đúng. */
export function kiemTraDe(cau: CauHoi[]): string[] {
  const loi: string[] = [];
  if (cau.length !== SO_CAU_MOT_DE || new Set(cau.map((c) => c.id)).size !== SO_CAU_MOT_DE)
    loi.push("phải có 10 câu khác nhau.");
  if (cau.filter((c) => c.muc_do === "nhan_biet").length !== 2) loi.push("phải có đúng 2 câu nhận biết.");
  for (const ch of CAC_CHUONG) {
    const n = cau.filter((c) => c.chuong === ch).length;
    if (n < 1 || n > 2) loi.push(`chương ${ch} phải có 1 hoặc 2 câu.`);
  }
  const dung = cau.filter((c) => c.dap_an === "Đúng").length;
  if (dung < 4 || dung > 6) loi.push("phải có 4 đến 6 câu đáp án Đúng.");
  return loi;
}

export function taoDeNgauNhien(tatCa: CauHoi[], ngauNhien: () => number = Math.random): string[] {
  for (let lan = 0; lan < 1000; lan++) {
    // Mỗi chương 1 câu, thêm 4 chương có câu thứ hai; 2 chỗ đầu tiên dành cho nhận biết.
    const cho = tron([...CAC_CHUONG, ...tron(CAC_CHUONG, ngauNhien).slice(0, 4)], ngauNhien);
    const de: CauHoi[] = [];
    cho.forEach((chuong, i) => {
      const ungVien = tatCa.filter(
        (c) => c.chuong === chuong && (c.muc_do === "nhan_biet") === i < 2 && !de.includes(c),
      );
      const chon = ungVien[Math.floor(ngauNhien() * ungVien.length)];
      if (chon) de.push(chon);
    });
    if (kiemTraDe(de).length === 0) return tron(de, ngauNhien).map((c) => c.id);
  }
  throw new Error("Không tạo được đề đúng ma trận từ bộ câu hỏi này.");
}
