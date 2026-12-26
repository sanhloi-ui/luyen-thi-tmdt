import { useMemo, useRef, useState } from "react";
import { CAC_CHUONG, CAC_MUC_DO, type TienDo } from "../logic/kieu";
import { chonOnHomNay, chuaDat, soNgayConLai, trangThai, tron } from "../logic/lich";
import { docTienDo, tienDoTrong } from "../logic/tien-do";
import { cacChuDe } from "../logic/loc";
import { useKho } from "../kho";
import { HoiLai } from "../giao-dien/chung";
import type { BatDau } from "./PhienLuyen";

const LOI_VAO = [
  { duong: "#/luot-nhanh", ten: "Lướt nhanh", mo_ta: "Chọn đúng hoặc sai, xem ngay hai ý cần nêu. Khoảng 30 giây một câu." },
  { duong: "#/giai-thich", ten: "Luyện giải thích", mo_ta: "Tự viết lý do rồi so với lời giải mẫu, chấm theo thang 0,5." },
  { duong: "#/thi-thu", ten: "Thi thử", mo_ta: "10 câu, 5 điểm, có đồng hồ. 12 đề sẵn và đề ngẫu nhiên." },
];

export function TrangChu({ batDau }: { batDau: BatDau }) {
  const { duLieu, tienDo } = useKho();
  const bayGio = new Date();
  const conLai = soNgayConLai(bayGio);
  const maCau = useMemo(() => duLieu.cau_hoi.map((c) => c.id), [duLieu]);
  const { onLai, moi, tongDenHan } = chonOnHomNay(maCau, tienDo, bayGio);
  const soCau = onLai.length + moi.length;
  const daVung = maCau.filter((id) => trangThai(tienDo.cauHoi[id]) === "da_vung").length;
  const soLoi = maCau.filter((id) => chuaDat(tienDo.cauHoi[id])).length;

  const loiNhac = [
    tongDenHan > onLai.length
      ? `Có ${tongDenHan} câu đến hạn, hôm nay ôn trước ${onLai.length} câu.`
      : onLai.length > 0
        ? `Có ${onLai.length} câu đến hạn ôn lại.`
        : null,
    moi.length > 0 ? `${onLai.length > 0 ? "Thêm" : "Học"} ${moi.length} câu mới.` : null,
    soCau === 0 ? "Không còn câu nào đến hạn. Bạn có thể thi thử một đề." : null,
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]">
      <div className="space-y-6">
        <section aria-labelledby="tieu-de">
          <h1 id="tieu-de" className="mb-3 text-2xl sm:text-3xl">
            Luyện câu đúng/sai Thương mại điện tử
          </h1>
          {/* Khung đầu bài như tờ giấy thi: ô bên trái là số lớn, ô bên phải là lời ghi */}
          <div className="grid grid-cols-[auto_minmax(0,1fr)] rounded-md border-2 border-muc bg-giay">
            <div className="border-r-2 border-muc px-4 py-3 text-center">
              {conLai > 0 ? (
                <>
                  <p>Còn</p>
                  <p className="font-tay text-5xl font-bold leading-tight text-sai">{conLai}</p>
                  <p>ngày</p>
                </>
              ) : (
                <p className="max-w-24 py-3 font-tay text-xl font-bold text-sai">
                  {conLai === 0 ? "Hôm nay thi" : "Đã qua ngày thi"}
                </p>
              )}
            </div>
            <div className="px-4 py-3">
              <p className="text-chu-phu">Thi ngày 18/01/2027</p>
              <p className="mt-1 text-lg font-semibold">{loiNhac}</p>
              <p className="mt-1">
                Đã vững {daVung} trên {maCau.length} câu.
              </p>
            </div>
          </div>
          <button
            type="button"
            className="nut nut-chinh mt-3 min-h-16 w-full text-xl"
            disabled={soCau === 0}
            onClick={() => batDau({ cheDo: "luot-nhanh", tieuDe: "Ôn hôm nay", ids: tron([...onLai, ...moi]) })}
          >
            Ôn hôm nay{soCau > 0 && ` (${soCau} câu)`}
          </button>
        </section>

        <nav aria-label="Chế độ luyện" className="to-giay divide-y divide-vien">
          {LOI_VAO.map((l) => (
            <a key={l.duong} href={l.duong} className="flex items-center gap-3 p-4 hover:bg-muc-nhat">
              <span className="flex-1">
                <span className="block font-tay text-xl font-bold text-muc">{l.ten}</span>
                <span className="block">{l.mo_ta}</span>
              </span>
              <svg viewBox="0 0 24 24" className="size-6 shrink-0 text-muc" fill="none" stroke="currentColor" strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                <path d="M9 5l7 7-7 7" />
              </svg>
            </a>
          ))}
        </nav>
        {soLoi > 0 && (
          <p>
            <a href="#/so-loi" className="font-semibold text-muc underline underline-offset-4">
              Xem {soLoi} câu trong sổ lỗi
            </a>
          </p>
        )}
      </div>

      <div className="space-y-6">
        <BangTienDo batDau={batDau} />
        <QuanLyTienDo />
      </div>
    </div>
  );
}

function BangTienDo({ batDau }: { batDau: BatDau }) {
  const { duLieu, tienDo } = useKho();
  return (
    <section aria-labelledby="bang-tien-do">
      <h2 id="bang-tien-do" className="text-xl">
        Số câu đã vững
      </h2>
      <p className="mb-3">Bấm vào một ô để luyện đúng nhóm đó.</p>
      <div className="to-giay p-2 sm:p-4">
        <table className="w-full table-fixed border-separate border-spacing-1">
          <thead>
            <tr>
              <th className="w-[30%] sm:w-[34%]">
                <span className="sr-only">Chương</span>
              </th>
              {CAC_MUC_DO.map((m) => (
                <th key={m} scope="col" className="align-bottom font-semibold leading-tight">
                  {duLieu.muc_do[m]}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {CAC_CHUONG.map((ch) => (
              <tr key={ch}>
                <th scope="row" className="whitespace-nowrap pr-1 text-left font-semibold leading-tight">
                  Chương {ch}
                  <span className="hidden truncate font-normal text-chu-phu sm:block">
                    {cacChuDe(duLieu.cau_hoi, [ch]).slice(0, 2).join(", ")}
                  </span>
                </th>
                {CAC_MUC_DO.map((m) => {
                  const nhom = duLieu.cau_hoi.filter((c) => c.chuong === ch && c.muc_do === m);
                  const vung = nhom.filter((c) => trangThai(tienDo.cauHoi[c.id]) === "da_vung").length;
                  const ten = `Chương ${ch}, ${duLieu.muc_do[m].toLowerCase()}`;
                  return (
                    <td key={m}>
                      <button
                        type="button"
                        aria-label={`${ten}: đã vững ${vung} trên ${nhom.length} câu. Luyện nhóm này`}
                        onClick={() => batDau({ cheDo: "luot-nhanh", tieuDe: ten, ids: tron(nhom.map((c) => c.id)) })}
                        className="relative h-14 w-full overflow-hidden rounded border border-vien bg-giay text-lg font-semibold hover:border-muc"
                      >
                        <span
                          className="absolute inset-x-0 bottom-0 bg-muc-nhat"
                          style={{ height: `${(vung / nhom.length) * 100}%` }}
                        />
                        <span className="relative">
                          {vung}/{nhom.length}
                        </span>
                      </button>
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

function QuanLyTienDo() {
  const { tienDo, datTienDo, maHopLe } = useKho();
  const [hoiXoa, setHoiXoa] = useState(false);
  const [choNhap, setChoNhap] = useState<TienDo | null>(null);
  const [tin, setTin] = useState("");
  const oTep = useRef<HTMLInputElement>(null);

  const demDaLam = (td: TienDo) => Object.values(td.cauHoi).filter((c) => c.soLanLam > 0).length;

  const xuat = () => {
    const url = URL.createObjectURL(new Blob([JSON.stringify(tienDo, null, 2)], { type: "application/json" }));
    const a = document.createElement("a");
    const d = new Date();
    const hai = (n: number) => String(n).padStart(2, "0");
    a.href = url;
    a.download = `tien-do-tmdt-${d.getFullYear()}-${hai(d.getMonth() + 1)}-${hai(d.getDate())}.json`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    setTin("Đã xuất tiến độ ra tệp.");
  };

  const chonTep = async (tep: File | undefined) => {
    if (!tep) return;
    const td = docTienDo(await tep.text().catch(() => ""), maHopLe);
    if (oTep.current) oTep.current.value = "";
    if (td) setChoNhap(td);
    else setTin("Tệp này không phải tệp tiến độ của web. Hãy chọn tệp có tên bắt đầu bằng tien-do-tmdt.");
  };

  return (
    <section aria-labelledby="quan-ly">
      <h2 id="quan-ly" className="text-xl">
        Tiến độ của bạn
      </h2>
      <p>Tiến độ chỉ lưu trên máy này. Xuất ra tệp để chuyển sang điện thoại hoặc máy tính khác.</p>
      <div className="mt-3 flex flex-wrap gap-3">
        <button type="button" className="nut" onClick={xuat}>
          Xuất tiến độ
        </button>
        <button type="button" className="nut" onClick={() => oTep.current?.click()}>
          Nhập tiến độ
        </button>
        <button type="button" className="nut nut-nguy" onClick={() => setHoiXoa(true)}>
          Xóa tiến độ
        </button>
        <input
          ref={oTep}
          type="file"
          accept="application/json,.json"
          hidden
          onChange={(e) => void chonTep(e.target.files?.[0])}
        />
      </div>
      <p role="status" className="mt-2">
        {tin}
      </p>
      {hoiXoa && (
        <HoiLai
          tieuDe="Xóa toàn bộ tiến độ?"
          nutLam="Xóa tiến độ"
          nguyHiem
          onDong={() => setHoiXoa(false)}
          onLam={() => {
            datTienDo(tienDoTrong);
            setHoiXoa(false);
            setTin("Đã xóa tiến độ.");
          }}
        >
          <p>
            {demDaLam(tienDo)} câu đã làm, {tienDo.thiThu.length} lần thi thử và mọi dấu sao sẽ mất, không lấy lại
            được.
          </p>
        </HoiLai>
      )}
      {choNhap && (
        <HoiLai
          tieuDe="Thay tiến độ trên máy này?"
          nutLam="Nhập tiến độ"
          onDong={() => setChoNhap(null)}
          onLam={() => {
            datTienDo(() => choNhap);
            setChoNhap(null);
            setTin("Đã nhập tiến độ.");
          }}
        >
          <p>
            Tệp có {demDaLam(choNhap)} câu đã làm, {choNhap.thiThu.length} lần thi thử. Máy này đang có{" "}
            {demDaLam(tienDo)} câu đã làm, {tienDo.thiThu.length} lần thi thử và sẽ bị thay thế.
          </p>
        </HoiLai>
      )}
    </section>
  );
}
