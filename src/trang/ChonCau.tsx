import type { ReactNode } from "react";
import { CAC_CHUONG, CAC_MUC_DO } from "../logic/kieu";
import { tron, type TrangThai } from "../logic/lich";
import { BO_LOC_TRONG, cacChuDe, locCau, type BoLoc } from "../logic/loc";
import { useKho } from "../kho";
import { ThanhDuoi } from "../giao-dien/chung";
import type { BatDau, CheDo } from "./PhienLuyen";

const TRANG_THAI: Record<TrangThai, string> = {
  chua_lam: "Chưa làm",
  chua_vung: "Chưa vững",
  da_vung: "Đã vững",
};

const THONG_TIN: Record<CheDo, { ten: string; mo_ta: string }> = {
  "luot-nhanh": {
    ten: "Lướt nhanh",
    mo_ta: "Chọn đúng hoặc sai, đọc hai ý cần nêu, rồi tự nhận mình giải thích được hay chưa.",
  },
  "giai-thich": {
    ten: "Luyện giải thích",
    mo_ta: "Chọn đáp án và viết lý do. Lời giải mẫu chỉ hiện sau khi bạn viết xong.",
  },
};

export function ChonCau({
  cheDo,
  boLoc,
  setBoLoc,
  batDau,
}: {
  cheDo: CheDo;
  boLoc: BoLoc;
  setBoLoc: (b: BoLoc) => void;
  batDau: BatDau;
}) {
  const { duLieu, tienDo } = useKho();
  const cau = locCau(duLieu.cau_hoi, boLoc, tienDo);
  const { ten, mo_ta } = THONG_TIN[cheDo];
  const chuDe = cacChuDe(duLieu.cau_hoi, boLoc.chuong);

  const doi = <T,>(ds: T[], x: T) => (ds.includes(x) ? ds.filter((y) => y !== x) : [...ds, x]);

  return (
    <div className="mx-auto max-w-2xl">
      <h1 className="text-2xl sm:text-3xl">{ten}</h1>
      <p className="mt-1 mb-5">{mo_ta}</p>
      <div className="to-giay mb-5 space-y-5 p-4 sm:p-6">
        <Nhom ten="Chương" deu>
          {CAC_CHUONG.map((ch) => (
            <The
              key={ch}
              bat={boLoc.chuong.includes(ch)}
              nhan={`Chương ${ch}`}
              onDoi={() => {
                const chuong = doi(boLoc.chuong, ch);
                const con = cacChuDe(duLieu.cau_hoi, chuong).includes(boLoc.chuDe);
                setBoLoc({ ...boLoc, chuong, chuDe: con ? boLoc.chuDe : "" });
              }}
            >
              {ch}
            </The>
          ))}
        </Nhom>
        <Nhom ten="Mức độ">
          {CAC_MUC_DO.map((m) => (
            <The key={m} bat={boLoc.mucDo.includes(m)} onDoi={() => setBoLoc({ ...boLoc, mucDo: doi(boLoc.mucDo, m) })}>
              {duLieu.muc_do[m]}
            </The>
          ))}
        </Nhom>
        <Nhom ten="Trạng thái">
          {(Object.keys(TRANG_THAI) as TrangThai[]).map((t) => (
            <The
              key={t}
              bat={boLoc.trangThai.includes(t)}
              onDoi={() => setBoLoc({ ...boLoc, trangThai: doi(boLoc.trangThai, t) })}
            >
              {TRANG_THAI[t]}
            </The>
          ))}
          <The bat={boLoc.chiDanhDau} onDoi={() => setBoLoc({ ...boLoc, chiDanhDau: !boLoc.chiDanhDau })}>
            Có dấu sao
          </The>
        </Nhom>
        <label className="block">
          <span className="mb-2 block font-semibold">Chủ đề</span>
          <select
            className="o-nhap min-h-12"
            value={boLoc.chuDe}
            onChange={(e) => setBoLoc({ ...boLoc, chuDe: e.target.value })}
          >
            <option value="">Tất cả chủ đề</option>
            {chuDe.map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
        </label>
        <p className="text-chu-phu">Không chọn gì trong một nhóm nghĩa là lấy tất cả.</p>
      </div>
      <ThanhDuoi>
        {cau.length === 0 ? (
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p>Không có câu nào khớp bộ lọc.</p>
            <button type="button" className="nut" onClick={() => setBoLoc(BO_LOC_TRONG)}>
              Bỏ hết bộ lọc
            </button>
          </div>
        ) : (
          <button
            type="button"
            className="nut nut-chinh min-h-14 w-full text-lg"
            onClick={() => batDau({ cheDo, tieuDe: ten, ids: tron(cau.map((c) => c.id)) })}
          >
            Luyện {cau.length} câu
          </button>
        )}
      </ThanhDuoi>
    </div>
  );
}

function Nhom({ ten, deu = false, children }: { ten: string; deu?: boolean; children: ReactNode }) {
  return (
    <fieldset>
      <legend className="mb-2 font-semibold">{ten}</legend>
      <div className={deu ? "grid grid-cols-6 gap-1.5 sm:gap-2" : "flex flex-wrap gap-2"}>{children}</div>
    </fieldset>
  );
}

export function The({
  bat,
  onDoi,
  nhan,
  children,
}: {
  bat: boolean;
  onDoi: () => void;
  nhan?: string;
  children: ReactNode;
}) {
  return (
    <button type="button" className="nut px-3" aria-pressed={bat} aria-label={nhan} onClick={onDoi}>
      {children}
    </button>
  );
}
