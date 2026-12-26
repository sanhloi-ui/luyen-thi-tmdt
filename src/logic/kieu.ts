export type MucDo = "nhan_biet" | "thong_hieu" | "van_dung";
export type DapAn = "Đúng" | "Sai";

export type CauHoi = {
  id: string;
  chuong: number;
  chu_de: string;
  muc_do: MucDo;
  nhan_dinh: string;
  dap_an: DapAn;
  y_chinh: [string, string];
  vi_du: string;
  can_cu: string | null;
  nguon: "slide" | "giao_trinh" | "luat";
  giai_thich_mau: string;
};

export type DeThi = { so_de: number; cau: string[] };

export type DuLieu = {
  thang_diem: { chi_dung_dap_an: number; dung_va_giai_thich: number };
  muc_do: Record<MucDo, string>;
  cau_hoi: CauHoi[];
  de_thi_thu: DeThi[];
};

export type TienDoCau = {
  soLanLam: number;
  datGanNhat: boolean;
  /** Số lần đạt liên tiếp, từ 2 là "đã vững". */
  chuoiDat: number;
  /** ISO 8601; chuỗi rỗng nếu mới chỉ đánh dấu sao, chưa làm lần nào. */
  onLaiLuc: string;
  danhDau: boolean;
  giaiThichGanNhat?: string;
};

export type LanThiThu = {
  luc: string;
  soDe: number | null;
  cau: string[];
  diem: number;
  diemTheoChuong: Record<number, number>;
  diemTheoMucDo: Record<MucDo, number>;
};

export type TienDo = {
  phienBan: 2;
  cauHoi: Record<string, TienDoCau>;
  thiThu: LanThiThu[];
};

export const CAC_CHUONG = [1, 2, 3, 4, 5, 6] as const;
export const CAC_MUC_DO: readonly MucDo[] = ["nhan_biet", "thong_hieu", "van_dung"];
