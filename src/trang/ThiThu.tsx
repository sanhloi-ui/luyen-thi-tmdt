import { useEffect, useRef, useState } from "react";
import { CAC_CHUONG, CAC_MUC_DO, type CauHoi, type LanThiThu } from "../logic/kieu";
import { baiLamTrong, congDiem, DIEM_TOI_DA_CAU, diemBaiLam, tongKet, vietDiem, type BaiLamCau } from "../logic/diem";
import { SO_CAU_MOT_DE, taoDeNgauNhien } from "../logic/de-thi";
import { capNhatSauLam } from "../logic/lich";
import { docKho, ghiKho } from "../logic/tien-do";
import { useKho } from "../kho";
import { HoiLai, KetQua, NutDungSai, ThanhDuoi, ToBai } from "../giao-dien/chung";
import { InDapAn, InDe, useIn } from "../giao-dien/ban-in";
import { ChamY, GhiChuDiem, type BatDau } from "./PhienLuyen";
import { The } from "./ChonCau";

/** Bài đang làm được lưu riêng để lỡ tải lại trang không mất. */
const KHOA_BAI = "tmdt-bai-dang-lam";
type BaiThi = {
  soDe: number | null;
  cau: string[];
  ketThuc: number;
  trenGiay: boolean;
  bai: BaiLamCau[];
  daNop: boolean;
};

function docBai(maHopLe: Set<string>): BaiThi | null {
  try {
    const b = JSON.parse(docKho(KHOA_BAI) ?? "null") as BaiThi | null;
    const hopLe =
      b !== null &&
      (b.soDe === null || typeof b.soDe === "number") &&
      typeof b.ketThuc === "number" &&
      b.cau.length === SO_CAU_MOT_DE &&
      b.cau.every((id) => maHopLe.has(id)) &&
      b.bai.length === SO_CAU_MOT_DE &&
      b.bai.every((x) => typeof x.giaiThich === "string" && x.yNeu.length === 2);
    return hopLe ? b : null;
  } catch {
    return null;
  }
}

const tenDe = (soDe: number | null) => (soDe === null ? "Đề ngẫu nhiên" : `Đề ${soDe}`);

export function ThiThu({ batDau }: { batDau: BatDau }) {
  const { maHopLe, layCau, datTienDo } = useKho();
  const [baiThi, setBaiThi] = useState<BaiThi | null>(() => docBai(maHopLe));
  const [ketQua, setKetQua] = useState<{ lan: LanThiThu; tungCau: number[] } | null>(null);

  useEffect(() => {
    ghiKho(KHOA_BAI, baiThi ? JSON.stringify(baiThi) : null);
  }, [baiThi]);
  const giaiDoan = ketQua ? "ket-qua" : baiThi ? (baiThi.daNop ? "cham" : "lam") : "chon";
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [giaiDoan]);

  if (ketQua) return <KetQuaThi {...ketQua} batDau={batDau} onDong={() => setKetQua(null)} />;
  if (!baiThi) return <ChonDe onBatDau={setBaiThi} />;

  const cau = baiThi.cau.map(layCau);
  const suaCau = (i: number, sua: Partial<BaiLamCau>) =>
    setBaiThi((b) => b && { ...b, bai: b.bai.map((x, j) => (j === i ? { ...x, ...sua } : x)) });

  if (!baiThi.daNop)
    return (
      <LamBai
        baiThi={baiThi}
        cau={cau}
        suaCau={suaCau}
        onNop={() => setBaiThi((b) => b && { ...b, daNop: true })}
        onHuy={() => setBaiThi(null)}
      />
    );

  const luu = () => {
    const { tungCau, ...tong } = tongKet(cau, baiThi.bai);
    const bayGio = new Date();
    const lan: LanThiThu = { luc: bayGio.toISOString(), soDe: baiThi.soDe, cau: baiThi.cau, ...tong };
    datTienDo((cu) => {
      const cauHoi = { ...cu.cauHoi };
      baiThi.cau.forEach((id, i) => {
        cauHoi[id] = capNhatSauLam(cauHoi[id], tungCau[i] === DIEM_TOI_DA_CAU, bayGio, baiThi.bai[i].giaiThich);
      });
      return { ...cu, cauHoi, thiThu: [...cu.thiThu, lan] };
    });
    setKetQua({ lan, tungCau });
    setBaiThi(null);
  };
  return <ChamBai baiThi={baiThi} cau={cau} suaCau={suaCau} onLuu={luu} />;
}

function ChonDe({ onBatDau }: { onBatDau: (b: BaiThi) => void }) {
  const { duLieu, tienDo, layCau } = useKho();
  const [de, setDe] = useState<{ soDe: number | null; cau: string[] } | null>(null);
  const [phut, setPhut] = useState(40);
  const [trenGiay, setTrenGiay] = useState(false);
  const [inRa, banIn] = useIn();

  const caoNhat = (soDe: number) => {
    const diem = tienDo.thiThu.filter((l) => l.soDe === soDe).map((l) => l.diem);
    return diem.length > 0 ? Math.max(...diem) : null;
  };

  return (
    <div className="mx-auto max-w-2xl">
      <h1 className="text-2xl sm:text-3xl">Thi thử</h1>
      <p className="mt-1">Mỗi đề 10 câu, tối đa 5 điểm, phủ đủ 6 chương.</p>
      <div className="to-giay my-5 space-y-5 p-4 sm:p-6">
        <fieldset>
          <legend className="mb-2 font-semibold">Chọn đề</legend>
          <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
            {duLieu.de_thi_thu.map((d) => {
              const diem = caoNhat(d.so_de);
              return (
                <button
                  key={d.so_de}
                  type="button"
                  className="nut min-h-16 flex-col gap-0 px-1 leading-snug"
                  aria-pressed={de?.soDe === d.so_de}
                  onClick={() => setDe({ soDe: d.so_de, cau: d.cau })}
                >
                  Đề {d.so_de}
                  <span className="font-normal">{diem === null ? "chưa làm" : `${vietDiem(diem)}/5`}</span>
                </button>
              );
            })}
            <button
              type="button"
              className="nut col-span-3 min-h-14 sm:col-span-4"
              aria-pressed={de?.soDe === null}
              onClick={() => setDe({ soDe: null, cau: taoDeNgauNhien(duLieu.cau_hoi) })}
            >
              Đề ngẫu nhiên
            </button>
          </div>
        </fieldset>
        <fieldset>
          <legend className="mb-2 font-semibold">Thời gian</legend>
          <div className="flex flex-wrap gap-2">
            {[30, 40, 50].map((p) => (
              <The key={p} bat={phut === p} onDoi={() => setPhut(p)}>
                {p} phút
              </The>
            ))}
          </div>
          <p className="mt-2 text-chu-phu">Đây là thời gian luyện. Thời lượng thi thật chưa rõ.</p>
        </fieldset>
        <label className="flex min-h-12 cursor-pointer items-center gap-3">
          <input
            type="checkbox"
            className="size-6 shrink-0 accent-muc"
            checked={trenGiay}
            onChange={(e) => setTrenGiay(e.target.checked)}
          />
          Viết giải thích trên giấy, ẩn ô nhập chữ
        </label>
      </div>
      <ThanhDuoi>
        <div className="grid grid-cols-2 gap-3">
          <button
            type="button"
            className="nut min-h-14"
            disabled={!de}
            onClick={() => de && inRa(<InDe soDe={de.soDe} cau={de.cau.map(layCau)} />)}
          >
            In đề
          </button>
          <button
            type="button"
            className="nut nut-chinh min-h-14"
            disabled={!de}
            onClick={() =>
              de &&
              onBatDau({
                ...de,
                trenGiay,
                ketThuc: Date.now() + phut * 60_000,
                bai: de.cau.map(baiLamTrong),
                daNop: false,
              })
            }
          >
            {de ? "Bắt đầu làm bài" : "Chọn một đề"}
          </button>
        </div>
      </ThanhDuoi>
      {banIn}
    </div>
  );
}

function DongHo({ ketThuc, onHetGio }: { ketThuc: number; onHetGio: () => void }) {
  const [con, setCon] = useState(() => Math.max(0, ketThuc - Date.now()));
  const hetGio = useRef(onHetGio);
  useEffect(() => {
    hetGio.current = onHetGio;
  });
  useEffect(() => {
    const dem = () => {
      const c = Math.max(0, ketThuc - Date.now());
      setCon(c);
      if (c === 0) {
        clearInterval(hen);
        hetGio.current();
      }
    };
    const hen = setInterval(dem, 500);
    return () => clearInterval(hen);
  }, [ketThuc]);
  const giay = Math.ceil(con / 1000);
  const sapHet = giay <= 300;
  return (
    <p className={`text-lg font-bold tabular-nums ${sapHet ? "text-sai" : ""}`} role="timer">
      {sapHet && "Sắp hết giờ: "}
      {Math.floor(giay / 60)}:{String(giay % 60).padStart(2, "0")}
    </p>
  );
}

type SuaCau = (i: number, sua: Partial<BaiLamCau>) => void;

function LamBai({
  baiThi,
  cau,
  suaCau,
  onNop,
  onHuy,
}: {
  baiThi: BaiThi;
  cau: CauHoi[];
  suaCau: SuaCau;
  onNop: () => void;
  onHuy: () => void;
}) {
  const [hoi, setHoi] = useState<"nop" | "huy" | null>(null);
  const [inRa, banIn] = useIn();
  const chuaChon = baiThi.bai.flatMap((b, i) => (b.chon === null ? [i + 1] : []));

  return (
    <div className="mx-auto max-w-2xl">
      <div className="sticky top-0 z-10 -mx-4 flex items-center justify-between gap-3 border-b border-vien bg-nen px-4 py-2">
        <h1 className="text-xl">{tenDe(baiThi.soDe)}</h1>
        <DongHo ketThuc={baiThi.ketThuc} onHetGio={onNop} />
      </div>
      <p className="my-4">Mỗi nhận định đúng hay sai? Giải thích vì sao.</p>
      <ol className="mb-5 space-y-4">
        {cau.map((c, i) => (
          <li key={c.id}>
            <ToBai>
              <p className="text-lg font-semibold">
                Câu {i + 1}. {c.nhan_dinh}
              </p>
              <div className="mt-4 space-y-3">
                <NutDungSai nhan={`Câu ${i + 1} đúng hay sai?`} chon={baiThi.bai[i].chon} onChon={(d) => suaCau(i, { chon: d })} />
                {!baiThi.trenGiay && (
                  <textarea
                    className="o-nhap min-h-24"
                    aria-label={`Giải thích câu ${i + 1}`}
                    placeholder="Giải thích"
                    maxLength={2000}
                    value={baiThi.bai[i].giaiThich}
                    onChange={(e) => suaCau(i, { giaiThich: e.target.value })}
                  />
                )}
              </div>
            </ToBai>
          </li>
        ))}
      </ol>
      <div className="mb-5 flex flex-wrap gap-3">
        <button type="button" className="nut" onClick={() => inRa(<InDe soDe={baiThi.soDe} cau={cau} />)}>
          In đề
        </button>
        <button type="button" className="nut nut-nguy" onClick={() => setHoi("huy")}>
          Bỏ bài này
        </button>
      </div>
      <ThanhDuoi>
        <div className="flex items-center justify-between gap-3">
          <p>Đã chọn {SO_CAU_MOT_DE - chuaChon.length}/10 câu</p>
          <button type="button" className="nut nut-chinh min-h-14 px-6" onClick={() => (chuaChon.length > 0 ? setHoi("nop") : onNop())}>
            Nộp bài
          </button>
        </div>
      </ThanhDuoi>
      {hoi === "nop" && (
        <HoiLai tieuDe="Nộp khi còn câu bỏ trống?" nutLam="Nộp bài" onDong={() => setHoi(null)} onLam={onNop}>
          <p>Bạn chưa chọn đáp án câu {chuaChon.join(", ")}. Câu bỏ trống được 0 điểm.</p>
        </HoiLai>
      )}
      {hoi === "huy" && (
        <HoiLai tieuDe="Bỏ bài đang làm?" nutLam="Bỏ bài này" nguyHiem onDong={() => setHoi(null)} onLam={onHuy}>
          <p>Phần đã làm sẽ mất và không tính vào tiến độ.</p>
        </HoiLai>
      )}
      {banIn}
    </div>
  );
}

function ChamBai({ baiThi, cau, suaCau, onLuu }: { baiThi: BaiThi; cau: CauHoi[]; suaCau: SuaCau; onLuu: () => void }) {
  const diem = cau.map((c, i) => diemBaiLam(c, baiThi.bai[i]));
  return (
    <div className="mx-auto max-w-2xl">
      <h1 className="text-2xl sm:text-3xl">Chấm bài: {tenDe(baiThi.soDe)}</h1>
      <p className="mt-1">So bài của bạn với lời giải mẫu và đánh dấu những ý đã nêu được.</p>
      <GhiChuDiem />
      <ol className="my-5 space-y-4">
        {cau.map((c, i) => {
          const b = baiThi.bai[i];
          const dung = b.chon === c.dap_an;
          return (
            <li key={c.id}>
              <ToBai dau={dung}>
                <p className="text-lg font-semibold">
                  Câu {i + 1}. {c.nhan_dinh}
                </p>
                <div className="mt-3 space-y-3">
                  {b.chon === null ? (
                    <p className="text-lg font-bold text-sai">Bỏ trống. Đáp án: {c.dap_an}.</p>
                  ) : (
                    <KetQua dung={dung} dapAn={c.dap_an} />
                  )}
                  {b.giaiThich.trim() && (
                    <p className="whitespace-pre-wrap">
                      <strong>Bài của bạn:</strong> {b.giaiThich}
                    </p>
                  )}
                  <p>
                    <strong>Lời giải mẫu:</strong> {c.giai_thich_mau}
                  </p>
                  {dung && <ChamY cau={c} yNeu={b.yNeu} setYNeu={(yNeu) => suaCau(i, { yNeu })} />}
                  <p className="font-semibold">{vietDiem(diem[i])} / 0,5 điểm</p>
                </div>
              </ToBai>
            </li>
          );
        })}
      </ol>
      <ThanhDuoi>
        <div className="flex items-center justify-between gap-3">
          <p className="text-lg">
            Tổng <strong>{vietDiem(congDiem(diem))}</strong>/5
          </p>
          <button type="button" className="nut nut-chinh min-h-14 px-6" onClick={onLuu}>
            Lưu kết quả
          </button>
        </div>
      </ThanhDuoi>
    </div>
  );
}

function KetQuaThi({
  lan,
  tungCau,
  batDau,
  onDong,
}: {
  lan: LanThiThu;
  tungCau: number[];
  batDau: BatDau;
  onDong: () => void;
}) {
  const { duLieu, layCau } = useKho();
  const [inRa, banIn] = useIn();
  const cau = lan.cau.map(layCau);
  const chuaDat = lan.cau.filter((_, i) => tungCau[i] < DIEM_TOI_DA_CAU);
  const theoChuong = CAC_CHUONG.map((ch) => ({
    ten: `Chương ${ch}`,
    diem: lan.diemTheoChuong[ch],
    toiDa: cau.filter((c) => c.chuong === ch).length * DIEM_TOI_DA_CAU,
  }));
  const theoMucDo = CAC_MUC_DO.map((m) => ({
    ten: duLieu.muc_do[m],
    diem: lan.diemTheoMucDo[m],
    toiDa: cau.filter((c) => c.muc_do === m).length * DIEM_TOI_DA_CAU,
  }));

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div className="grid grid-cols-[auto_minmax(0,1fr)] rounded-md border-2 border-muc bg-giay">
        <div className="border-r-2 border-muc px-5 py-3 text-center">
          <p>Điểm</p>
          <p className="font-tay text-5xl font-bold leading-tight text-sai">{vietDiem(lan.diem)}</p>
          <p>trên 5</p>
        </div>
        <div className="px-4 py-3">
          <h1 className="text-xl">{tenDe(lan.soDe)}</h1>
          <p className="mt-1">
            {chuaDat.length === 0
              ? "Cả 10 câu đều đủ hai ý."
              : `${10 - chuaDat.length} câu đạt trọn điểm, ${chuaDat.length} câu cần ôn lại.`}
          </p>
        </div>
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        {chuaDat.length > 0 && (
          <button
            type="button"
            className="nut nut-chinh"
            onClick={() => batDau({ cheDo: "luot-nhanh", tieuDe: "Câu chưa đạt", ids: chuaDat })}
          >
            Ôn lại câu chưa đạt
          </button>
        )}
        <button type="button" className="nut" onClick={() => inRa(<InDapAn soDe={lan.soDe} cau={cau} />)}>
          In đáp án
        </button>
        <button type="button" className="nut" onClick={() => inRa(<InDe soDe={lan.soDe} cau={cau} />)}>
          In đề
        </button>
        <button type="button" className="nut" onClick={onDong}>
          Chọn đề khác
        </button>
      </div>
      <BangDiem ten="Điểm theo chương" dong={theoChuong} />
      <BangDiem ten="Điểm theo mức độ" dong={theoMucDo} />
      {banIn}
    </div>
  );
}

function BangDiem({ ten, dong }: { ten: string; dong: { ten: string; diem: number; toiDa: number }[] }) {
  return (
    <section>
      <h2 className="mb-2 text-xl">{ten}</h2>
      <ul className="to-giay space-y-3 p-4">
        {dong.map((d) => (
          <li key={d.ten} className="grid grid-cols-[7rem_minmax(0,1fr)_auto] items-center gap-3">
            <span>{d.ten}</span>
            <span className="h-3 overflow-hidden rounded-full bg-muc-nhat" aria-hidden>
              <span className="block h-full bg-muc" style={{ width: `${d.toiDa > 0 ? (d.diem / d.toiDa) * 100 : 0}%` }} />
            </span>
            <span className="tabular-nums">
              {vietDiem(d.diem)}/{vietDiem(d.toiDa)}
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}
