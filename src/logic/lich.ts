import type { TienDo, TienDoCau } from "./kieu";

export const SO_CAU_MOI_NGAY = 20;
export const PHUT_GAP_LAI = 10;

/** Ngày thi 18/01/2027 và thời điểm cuối cùng được xếp lịch ôn (hết ngày 17/01), theo giờ máy. */
export const NGAY_THI = new Date(2027, 0, 18);
const DAU_NGAY_CUOI = new Date(2027, 0, 17);
export const HAN_CUOI = new Date(2027, 0, 17, 23, 59, 59);

export function dauNgay(d: Date, congNgay = 0): Date {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate() + congNgay);
}

export function soNgayConLai(bayGio: Date): number {
  return Math.round((NGAY_THI.getTime() - dauNgay(bayGio).getTime()) / 86_400_000);
}

/** Lịch đạt: tính theo đầu ngày, để ôn tối nay thì sáng ngày đến hạn đã có câu. */
function hanSauNgay(bayGio: Date, soNgay: number): Date {
  const han = dauNgay(bayGio, soNgay);
  if (han <= DAU_NGAY_CUOI) return han;
  // Đang là ngày 17 trở đi: dùng cuối ngày, nếu không câu vừa đạt sẽ đến hạn lại ngay.
  return bayGio >= DAU_NGAY_CUOI ? HAN_CUOI : DAU_NGAY_CUOI;
}

/**
 * Cập nhật tiến độ một câu sau khi làm.
 * Câu chưa đạt rồi gỡ lại được ngay trong ngày thì vẫn gặp lại vào ngày mai,
 * và chưa tính vào chuỗi đạt vì vừa xem lời giải.
 */
export function capNhatSauLam(
  cu: TienDoCau | undefined,
  dat: boolean,
  bayGio: Date,
  giaiThich?: string,
): TienDoCau {
  const daLam = cu !== undefined && cu.soLanLam > 0;
  const goLaiTrongNgay =
    daLam && !cu.datGanNhat && dauNgay(new Date(cu.onLaiLuc)).getTime() === dauNgay(bayGio).getTime();

  let chuoiDat = 0;
  let han: Date;
  if (!dat) {
    const sau10Phut = new Date(bayGio.getTime() + PHUT_GAP_LAI * 60_000);
    han = sau10Phut > HAN_CUOI ? HAN_CUOI : sau10Phut;
  } else if (goLaiTrongNgay) {
    han = hanSauNgay(bayGio, 1);
  } else {
    chuoiDat = (daLam ? cu.chuoiDat : 0) + 1;
    han = hanSauNgay(bayGio, chuoiDat >= 2 ? 7 : 3);
  }

  const ghiChu = giaiThich?.trim() || cu?.giaiThichGanNhat;
  return {
    soLanLam: (cu?.soLanLam ?? 0) + 1,
    datGanNhat: dat,
    chuoiDat,
    onLaiLuc: han.toISOString(),
    danhDau: cu?.danhDau ?? false,
    ...(ghiChu ? { giaiThichGanNhat: ghiChu.slice(0, 2000) } : {}),
  };
}

export type TrangThai = "chua_lam" | "chua_vung" | "da_vung";

export function trangThai(td: TienDoCau | undefined): TrangThai {
  if (!td || td.soLanLam === 0) return "chua_lam";
  return td.chuoiDat >= 2 ? "da_vung" : "chua_vung";
}

export const chuaDat = (td: TienDoCau | undefined): boolean =>
  td !== undefined && td.soLanLam > 0 && !td.datGanNhat;

export function tron<T>(ds: readonly T[], ngauNhien: () => number = Math.random): T[] {
  const kq = [...ds];
  for (let i = kq.length - 1; i > 0; i--) {
    const j = Math.floor(ngauNhien() * (i + 1));
    [kq[i], kq[j]] = [kq[j], kq[i]];
  }
  return kq;
}

export function cauDenHan(maCau: string[], tienDo: TienDo, bayGio: Date): string[] {
  return maCau.filter((id) => {
    const td = tienDo.cauHoi[id];
    return td !== undefined && td.soLanLam > 0 && new Date(td.onLaiLuc) <= bayGio;
  });
}

/** Câu đến hạn trước (chưa đạt lên đầu, rồi quá hạn lâu nhất), thiếu thì thêm câu mới cho đủ 20. */
export function chonOnHomNay(maCau: string[], tienDo: TienDo, bayGio: Date) {
  const denHan = tron(cauDenHan(maCau, tienDo, bayGio)).sort((a, b) => {
    const x = tienDo.cauHoi[a];
    const y = tienDo.cauHoi[b];
    return (
      Number(x.datGanNhat) - Number(y.datGanNhat) || Date.parse(x.onLaiLuc) - Date.parse(y.onLaiLuc)
    );
  });
  const onLai = denHan.slice(0, SO_CAU_MOI_NGAY);
  const moi = tron(maCau.filter((id) => trangThai(tienDo.cauHoi[id]) === "chua_lam")).slice(
    0,
    SO_CAU_MOI_NGAY - onLai.length,
  );
  return { onLai, moi, tongDenHan: denHan.length };
}
