import { CAC_CHUONG, CAC_MUC_DO, type CauHoi, type DapAn, type MucDo } from "./kieu";

export const DIEM_TOI_DA_CAU = 0.5;

/** Mức 0,3 là quy ước của web, không phải barem của giảng viên. */
export function tinhDiemCau(dungDapAn: boolean, soYNeuDuoc: number): number {
  if (!dungDapAn) return 0;
  if (soYNeuDuoc >= 2) return 0.5;
  return soYNeuDuoc === 1 ? 0.3 : 0.1;
}

/** Cộng theo phần mười để tránh sai số số thực (0,1 + 0,2). */
export const congDiem = (ds: number[]): number =>
  ds.reduce((tong, d) => tong + Math.round(d * 10), 0) / 10;

export const vietDiem = (d: number): string => d.toFixed(1).replace(".", ",");

export type BaiLamCau = { chon: DapAn | null; giaiThich: string; yNeu: [boolean, boolean] };

export const baiLamTrong = (): BaiLamCau => ({ chon: null, giaiThich: "", yNeu: [false, false] });

export const diemBaiLam = (cau: CauHoi, bai: BaiLamCau): number =>
  tinhDiemCau(bai.chon === cau.dap_an, bai.yNeu.filter(Boolean).length);

export function tongKet(cau: CauHoi[], bai: BaiLamCau[]) {
  const diem = cau.map((c, i) => diemBaiLam(c, bai[i]));
  const loc = (dk: (c: CauHoi) => boolean) => congDiem(diem.filter((_, i) => dk(cau[i])));
  return {
    diem: congDiem(diem),
    tungCau: diem,
    diemTheoChuong: Object.fromEntries(
      CAC_CHUONG.map((ch) => [ch, loc((c) => c.chuong === ch)]),
    ) as Record<number, number>,
    diemTheoMucDo: Object.fromEntries(
      CAC_MUC_DO.map((m) => [m, loc((c) => c.muc_do === m)]),
    ) as Record<MucDo, number>,
  };
}
