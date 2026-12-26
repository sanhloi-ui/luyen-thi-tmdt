import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import type { CauHoi, DuLieu, TienDo } from "./logic/kieu";
import { docKho, docTienDo, ghiKho, KHOA_TIEN_DO, tienDoTrong } from "./logic/tien-do";
import { capNhatSauLam } from "./logic/lich";

type Kho = {
  duLieu: DuLieu;
  layCau: (id: string) => CauHoi;
  maHopLe: Set<string>;
  tienDo: TienDo;
  datTienDo: (doi: (cu: TienDo) => TienDo) => void;
  ghiKetQua: (id: string, dat: boolean, giaiThich?: string) => void;
  doiDanhDau: (id: string) => void;
  canhBao: string | null;
};

const NguCanh = createContext<Kho | null>(null);

export function useKho(): Kho {
  const kho = useContext(NguCanh);
  if (!kho) throw new Error("useKho phải nằm trong KhoTienDo");
  return kho;
}

export function KhoTienDo({ duLieu, children }: { duLieu: DuLieu; children: ReactNode }) {
  const theoMa = useMemo(() => new Map(duLieu.cau_hoi.map((c) => [c.id, c])), [duLieu]);
  const maHopLe = useMemo(() => new Set(theoMa.keys()), [theoMa]);

  const [{ banDau, hong }] = useState(() => {
    const tho = docKho(KHOA_TIEN_DO);
    const td = tho === null ? null : docTienDo(tho, maHopLe);
    // Giữ lại bản không đọc được thay vì ghi đè mất
    if (tho !== null && td === null) ghiKho(`${KHOA_TIEN_DO}-hong`, tho);
    return { banDau: td ?? tienDoTrong(), hong: tho !== null && td === null };
  });
  const [tienDo, setTienDo] = useState(banDau);
  const [luuDuoc, setLuuDuoc] = useState(true);

  useEffect(() => {
    if (tienDo !== banDau) setLuuDuoc(ghiKho(KHOA_TIEN_DO, JSON.stringify(tienDo)));
  }, [tienDo, banDau]);

  // Đồng bộ khi mở web ở hai thẻ cùng lúc
  useEffect(() => {
    const nghe = (e: StorageEvent) => {
      if (e.key !== KHOA_TIEN_DO || e.newValue === null) return;
      const moi = docTienDo(e.newValue, maHopLe);
      if (moi) setTienDo((cu) => (JSON.stringify(cu) === JSON.stringify(moi) ? cu : moi));
    };
    window.addEventListener("storage", nghe);
    return () => window.removeEventListener("storage", nghe);
  }, [maHopLe]);

  const ghiKetQua = useCallback((id: string, dat: boolean, giaiThich?: string) => {
    const bayGio = new Date();
    setTienDo((cu) => ({
      ...cu,
      cauHoi: { ...cu.cauHoi, [id]: capNhatSauLam(cu.cauHoi[id], dat, bayGio, giaiThich) },
    }));
  }, []);

  const doiDanhDau = useCallback((id: string) => {
    setTienDo((cu) => {
      const td = cu.cauHoi[id] ?? { soLanLam: 0, datGanNhat: false, chuoiDat: 0, onLaiLuc: "", danhDau: false };
      return { ...cu, cauHoi: { ...cu.cauHoi, [id]: { ...td, danhDau: !td.danhDau } } };
    });
  }, []);

  const canhBao = !luuDuoc
    ? "Trình duyệt không cho lưu tiến độ. Hãy tắt chế độ ẩn danh hoặc xuất tiến độ ra tệp trước khi đóng trang."
    : hong
      ? "Tiến độ cũ không đọc được nên web bắt đầu lại từ đầu. Nếu có tệp đã xuất, bạn nhập lại ở trang chủ."
      : null;

  const giaTri = useMemo<Kho>(
    () => ({
      duLieu,
      layCau: (id) => theoMa.get(id)!,
      maHopLe,
      tienDo,
      datTienDo: setTienDo,
      ghiKetQua,
      doiDanhDau,
      canhBao,
    }),
    [duLieu, theoMa, maHopLe, tienDo, ghiKetQua, doiDanhDau, canhBao],
  );
  return <NguCanh value={giaTri}>{children}</NguCanh>;
}
