import { CAC_CHUONG, CAC_MUC_DO } from "../logic/kieu";
import { chuaDat, tron } from "../logic/lich";
import { useKho } from "../kho";
import { InSoLoi, useIn } from "../giao-dien/ban-in";
import type { BatDau } from "./PhienLuyen";

export function SoLoi({ batDau }: { batDau: BatDau }) {
  const { duLieu, tienDo } = useKho();
  const [inRa, banIn] = useIn();
  const loi = duLieu.cau_hoi.filter((c) => chuaDat(tienDo.cauHoi[c.id]));
  const nhom = CAC_CHUONG.flatMap((ch) =>
    CAC_MUC_DO.map((m) => ({
      ten: `Chương ${ch}, ${duLieu.muc_do[m].toLowerCase()}`,
      cau: loi.filter((c) => c.chuong === ch && c.muc_do === m),
    })),
  ).filter((n) => n.cau.length > 0);

  if (loi.length === 0)
    return (
      <div className="to-giay mx-auto max-w-2xl p-5 sm:p-6">
        <h1 className="text-2xl">Sổ lỗi đang trống</h1>
        <p className="mt-2">Câu nào bạn chọn sai hoặc chưa giải thích được sẽ tự vào đây, kèm lời giải mẫu để in ra.</p>
        <a href="#/luot-nhanh" className="nut nut-chinh mt-5">
          Bắt đầu lướt nhanh
        </a>
      </div>
    );

  return (
    <div className="mx-auto max-w-2xl">
      <h1 className="text-2xl sm:text-3xl">Sổ lỗi</h1>
      <p className="mt-1">
        {loi.length} câu chưa đạt. Phòng thi cho mang tài liệu giấy, nên bạn có thể in ra mang theo.
      </p>
      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        <button
          type="button"
          className="nut nut-chinh"
          onClick={() => batDau({ cheDo: "luot-nhanh", tieuDe: "Ôn sổ lỗi", ids: tron(loi.map((c) => c.id)) })}
        >
          Ôn ngay {loi.length} câu
        </button>
        <button type="button" className="nut" onClick={() => inRa(<InSoLoi nhom={nhom} />)}>
          In sổ lỗi
        </button>
      </div>
      {nhom.map((n) => (
        <section key={n.ten} className="mt-6">
          <h2 className="text-xl">{n.ten}</h2>
          <ul className="to-giay mt-2 divide-y divide-vien">
            {n.cau.map((c) => {
              const ghi = tienDo.cauHoi[c.id]?.giaiThichGanNhat;
              return (
                <li key={c.id} className="space-y-2 p-4">
                  <p className="text-lg font-semibold">{c.nhan_dinh}</p>
                  <p>{c.giai_thich_mau}</p>
                  {ghi && <p className="whitespace-pre-wrap text-chu-phu">Bạn từng viết: {ghi}</p>}
                </li>
              );
            })}
          </ul>
        </section>
      ))}
      {banIn}
    </div>
  );
}
