import { useEffect, useRef, useState } from "react";
import type { CauHoi, DapAn } from "../logic/kieu";
import { PHUT_GAP_LAI } from "../logic/lich";
import { tinhDiemCau, vietDiem } from "../logic/diem";
import { useKho } from "../kho";
import { KetQua, LoiGiai, NhanCau, NutDungSai, ThanhDuoi, ToBai, usePhimTat } from "../giao-dien/chung";

export type CheDo = "luot-nhanh" | "giai-thich";
export type Phien = { cheDo: CheDo; tieuDe: string; ids: string[]; khoa: number };
export type BatDau = (p: Omit<Phien, "khoa">) => void;

type Hang = {
  hienTai: string | null;
  conLai: string[];
  /** Câu chưa đạt, gặp lại trong phiên sau 10 phút. */
  choLai: { id: string; luc: number }[];
  luot: number;
  dat: number;
};

export function PhienLuyen({ phien }: { phien: Phien }) {
  const { layCau } = useKho();
  const [hang, setHang] = useState<Hang>({
    hienTai: phien.ids[0] ?? null,
    conLai: phien.ids.slice(1),
    choLai: [],
    luot: 0,
    dat: 0,
  });

  const tiep = (dat: boolean) => {
    const bayGio = Date.now();
    setHang((h) => {
      let choLai = h.choLai;
      if (!dat && h.hienTai) choLai = [...choLai, { id: h.hienTai, luc: bayGio + PHUT_GAP_LAI * 60_000 }];
      const chung = { luot: h.luot + 1, dat: h.dat + Number(dat) };
      if (choLai[0] && choLai[0].luc <= bayGio)
        return { ...chung, hienTai: choLai[0].id, conLai: h.conLai, choLai: choLai.slice(1) };
      return { ...chung, hienTai: h.conLai[0] ?? null, conLai: h.conLai.slice(1), choLai };
    });
    window.scrollTo(0, 0);
  };

  const lamLai = () =>
    setHang((h) => ({
      ...h,
      hienTai: h.choLai[0]?.id ?? null,
      conLai: h.choLai.slice(1).map((c) => c.id),
      choLai: [],
    }));

  if (hang.hienTai === null) {
    const gio = hang.choLai[0] && new Date(hang.choLai[0].luc);
    return (
      <div className="to-giay mx-auto max-w-2xl p-5 sm:p-6">
        <h1 className="text-2xl">Xong phần {phien.tieuDe}</h1>
        <p className="mt-2 text-lg">
          Đạt {hang.dat} trên {hang.luot} lượt làm.
        </p>
        {gio && (
          <p className="mt-1">
            Còn {hang.choLai.length} câu chưa đạt. Nên nghỉ một chút rồi làm lại từ{" "}
            {gio.toLocaleTimeString("vi-VN", { hour: "2-digit", minute: "2-digit" })}, hoặc làm lại ngay.
          </p>
        )}
        <div className="mt-5 grid gap-3 sm:grid-cols-2">
          {gio && (
            <button type="button" className="nut nut-chinh" onClick={lamLai}>
              Làm lại {hang.choLai.length} câu chưa đạt
            </button>
          )}
          <a href="#/" className="nut">
            Về trang chủ
          </a>
        </div>
      </div>
    );
  }

  const tong = hang.luot + 1 + hang.conLai.length;
  const cau = layCau(hang.hienTai);
  const Khung = phien.cheDo === "luot-nhanh" ? LuotNhanh : LuyenGiaiThich;
  return (
    <div className="mx-auto flex max-w-2xl flex-1 flex-col">
      <div className="mb-3">
        <div className="flex items-baseline justify-between gap-3">
          <h1 className="text-lg">{phien.tieuDe}</h1>
          <p className="shrink-0">
            Câu {hang.luot + 1}/{tong}
          </p>
        </div>
        <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-muc-nhat" aria-hidden>
          <div className="h-full bg-muc" style={{ width: `${(hang.luot / tong) * 100}%` }} />
        </div>
      </div>
      <Khung key={hang.luot} cau={cau} tiep={tiep} />
    </div>
  );
}

type PropsCau = { cau: CauHoi; tiep: (dat: boolean) => void };

function LuotNhanh({ cau, tiep }: PropsCau) {
  const { ghiKetQua } = useKho();
  const [chon, setChon] = useState<DapAn | null>(null);
  const dung = chon === cau.dap_an;

  const traLoi = (d: DapAn) => {
    if (chon) return;
    setChon(d);
    if (d !== cau.dap_an) ghiKetQua(cau.id, false);
  };
  const tuDanhGia = (dat: boolean) => {
    ghiKetQua(cau.id, dat);
    tiep(dat);
  };

  usePhimTat(
    chon === null
      ? { d: () => traLoi("Đúng"), s: () => traLoi("Sai") }
      : dung
        ? { Enter: () => tuDanhGia(true), c: () => tuDanhGia(false) }
        : { Enter: () => tiep(false) },
  );

  return (
    <>
      <div className="mb-4 max-sm:flex-1">
        <ToBai dau={chon && dung}>
          <NhanCau cau={cau} />
          <p className="mt-1 text-xl font-semibold leading-relaxed sm:text-2xl sm:leading-relaxed">{cau.nhan_dinh}</p>
          {chon && (
            <div className="mt-5 space-y-3 border-t border-vien pt-4">
              <KetQua dung={dung} dapAn={cau.dap_an} />
              <LoiGiai cau={cau} />
            </div>
          )}
        </ToBai>
      </div>
      <ThanhDuoi>
        {chon === null ? (
          <NutDungSai chon={null} onChon={traLoi} hienPhim />
        ) : dung ? (
          <>
            <p className="mb-2 text-center">Bạn có tự nêu được hai ý trên không?</p>
            <div className="grid grid-cols-2 gap-3">
              <button type="button" className="nut min-h-16 px-2 leading-tight" onClick={() => tuDanhGia(false)}>
                Chưa giải thích được <kbd className="phim">C</kbd>
              </button>
              <button type="button" className="nut min-h-16 px-2 leading-tight" onClick={() => tuDanhGia(true)}>
                Giải thích được <kbd className="phim">Enter</kbd>
              </button>
            </div>
          </>
        ) : (
          <button type="button" className="nut nut-chinh min-h-16 w-full text-lg" onClick={() => tiep(false)}>
            Câu tiếp theo <kbd className="phim">Enter</kbd>
          </button>
        )}
      </ThanhDuoi>
    </>
  );
}

const KY_TU_TOI_THIEU = 15;

function LuyenGiaiThich({ cau, tiep }: PropsCau) {
  const { ghiKetQua } = useKho();
  const [chon, setChon] = useState<DapAn | null>(null);
  const [viet, setViet] = useState("");
  const [xem, setXem] = useState<"viet" | "giay" | null>(null);
  const [yNeu, setYNeu] = useState<[boolean, boolean]>([false, false]);
  const oKetQua = useRef<HTMLDivElement>(null);

  const dung = chon === cau.dap_an;
  const diem = tinhDiemCau(dung, yNeu.filter(Boolean).length);
  const thieu = KY_TU_TOI_THIEU - viet.trim().length;

  useEffect(() => {
    if (xem) oKetQua.current?.scrollIntoView({ block: "start" });
  }, [xem]);

  const xong = () => {
    const dat = diem === 0.5;
    ghiKetQua(cau.id, dat, xem === "viet" ? viet : undefined);
    tiep(dat);
  };

  usePhimTat(
    xem ? { Enter: xong } : { d: () => setChon("Đúng"), s: () => setChon("Sai") },
  );

  return (
    <>
      <div className="mb-4 space-y-4 max-sm:flex-1">
        <ToBai dau={xem && dung}>
          <NhanCau cau={cau} />
          <p className="mt-1 text-xl font-semibold leading-relaxed">{cau.nhan_dinh}</p>
          {!xem && (
            <div className="mt-5 space-y-4">
              <NutDungSai chon={chon} onChon={setChon} hienPhim />
              <label className="block">
                <span className="mb-1 block font-semibold">Vì sao?</span>
                <textarea
                  className="o-nhap min-h-32"
                  value={viet}
                  maxLength={2000}
                  onChange={(e) => setViet(e.target.value)}
                  placeholder="Nêu hai ý, thêm ví dụ nếu có"
                />
              </label>
            </div>
          )}
        </ToBai>

        {xem && (
          <div ref={oKetQua} className="scroll-mt-2 space-y-4">
            <div className="to-giay p-4">
              <KetQua dung={dung} dapAn={cau.dap_an} />
              <div className="mt-3 grid gap-4 sm:grid-cols-2">
                <div>
                  <h2 className="text-lg">Bài của bạn</h2>
                  <p className="mt-1 whitespace-pre-wrap">{xem === "viet" ? viet : "Bạn viết ra giấy. Đặt tờ giấy cạnh lời giải mẫu để so."}</p>
                </div>
                <div>
                  <h2 className="text-lg">Lời giải mẫu</h2>
                  <p className="mt-1">{cau.giai_thich_mau}</p>
                </div>
              </div>
            </div>
            {dung ? (
              <div className="to-giay p-4">
                <ChamY cau={cau} yNeu={yNeu} setYNeu={setYNeu} />
                <GhiChuDiem />
              </div>
            ) : (
              <p>Sai đáp án nên câu này 0 điểm, kể cả khi lời giải thích có ý đúng.</p>
            )}
          </div>
        )}
      </div>

      <ThanhDuoi>
        {!xem ? (
          <>
            <p className="mb-2 text-center" aria-live="polite">
              {chon === null ? "Chọn Đúng hoặc Sai trước." : thieu > 0 ? `Viết thêm ${thieu} ký tự, hoặc làm trên giấy.` : "Đủ rồi, xem lời giải được."}
            </p>
            <div className="grid grid-cols-2 gap-3">
              <button type="button" className="nut min-h-14 px-2 leading-tight" disabled={!chon} onClick={() => setXem("giay")}>
                Tôi viết ra giấy
              </button>
              <button
                type="button"
                className="nut nut-chinh min-h-14 px-2 leading-tight"
                disabled={!chon || thieu > 0}
                onClick={() => setXem("viet")}
              >
                Xem lời giải mẫu
              </button>
            </div>
          </>
        ) : (
          <button type="button" className="nut nut-chinh min-h-14 w-full text-lg" onClick={xong}>
            Ghi {vietDiem(diem)} điểm, câu tiếp theo <kbd className="phim">Enter</kbd>
          </button>
        )}
      </ThanhDuoi>
    </>
  );
}

export function ChamY({
  cau,
  yNeu,
  setYNeu,
}: {
  cau: CauHoi;
  yNeu: [boolean, boolean];
  setYNeu: (y: [boolean, boolean]) => void;
}) {
  return (
    <fieldset>
      <legend className="font-semibold">Bạn đã nêu được ý nào?</legend>
      {cau.y_chinh.map((y, i) => (
        <label key={y} className="flex min-h-12 cursor-pointer items-start gap-3 py-2">
          <input
            type="checkbox"
            className="mt-0.5 size-6 shrink-0 accent-muc"
            checked={yNeu[i]}
            onChange={(e) => setYNeu(i === 0 ? [e.target.checked, yNeu[1]] : [yNeu[0], e.target.checked])}
          />
          <span>{y}</span>
        </label>
      ))}
    </fieldset>
  );
}

export const GhiChuDiem = () => (
  <p className="mt-2 text-chu-phu">
    Đúng đáp án được 0,1. Nêu 1 ý được 0,3, đủ 2 ý được 0,5. Mức 0,3 là quy ước của web, không phải barem của cô.
  </p>
);
