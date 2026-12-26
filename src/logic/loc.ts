import type { CauHoi, MucDo, TienDo } from "./kieu";
import { trangThai, type TrangThai } from "./lich";

/** Mảng rỗng nghĩa là không giới hạn theo tiêu chí đó. */
export type BoLoc = {
  chuong: number[];
  mucDo: MucDo[];
  chuDe: string;
  trangThai: TrangThai[];
  chiDanhDau: boolean;
};

export const BO_LOC_TRONG: BoLoc = { chuong: [], mucDo: [], chuDe: "", trangThai: [], chiDanhDau: false };

const khop = <T>(chon: T[], giaTri: T) => chon.length === 0 || chon.includes(giaTri);

export function locCau(tatCa: CauHoi[], loc: BoLoc, tienDo: TienDo): CauHoi[] {
  return tatCa.filter((c) => {
    const td = tienDo.cauHoi[c.id];
    return (
      khop(loc.chuong, c.chuong) &&
      khop(loc.mucDo, c.muc_do) &&
      (loc.chuDe === "" || c.chu_de === loc.chuDe) &&
      khop(loc.trangThai, trangThai(td)) &&
      (!loc.chiDanhDau || td?.danhDau === true)
    );
  });
}

/** Các chủ đề có trong những chương đang chọn, theo thứ tự xuất hiện. */
export const cacChuDe = (tatCa: CauHoi[], chuong: number[]): string[] => [
  ...new Set(tatCa.filter((c) => khop(chuong, c.chuong)).map((c) => c.chu_de)),
];
