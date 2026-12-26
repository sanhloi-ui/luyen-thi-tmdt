import { useCallback, useEffect, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import type { CauHoi } from "../logic/kieu";

const CHAN = "Câu hỏi dự đoán để luyện tập, không phải đề thi thật.";

/** Trả về [hàm in, phần tử cần đặt trong trang]. Nội dung chỉ tồn tại trong lúc in. */
export function useIn(): [(noiDung: ReactNode) => void, ReactNode] {
  const [noiDung, setNoiDung] = useState<ReactNode>(null);
  useEffect(() => {
    if (!noiDung) return;
    const xong = () => setNoiDung(null);
    window.addEventListener("afterprint", xong);
    let huy = false;
    document.fonts.ready.then(() => {
      if (!huy) window.print();
    });
    return () => {
      huy = true;
      window.removeEventListener("afterprint", xong);
    };
  }, [noiDung]);
  const inRa = useCallback((nd: ReactNode) => setNoiDung(nd), []);
  return [inRa, noiDung ? createPortal(<div className="ban-in">{noiDung}</div>, document.body) : null];
}

const tenDe = (soDe: number | null) => (soDe === null ? "Đề ngẫu nhiên" : `Đề số ${soDe}`);

export function InDe({ soDe, cau }: { soDe: number | null; cau: CauHoi[] }) {
  return (
    <>
      <h1>Thi thử Thương mại điện tử: {tenDe(soDe)}</h1>
      <p>Họ tên: ................................................................ Điểm: .............. / 5</p>
      <p>Mỗi nhận định dưới đây đúng hay sai? Giải thích vì sao.</p>
      <ol>
        {cau.map((c, i) => (
          <li key={c.id}>
            <strong>Câu {i + 1}.</strong> {c.nhan_dinh} <span style={{ whiteSpace: "nowrap" }}>☐ Đúng ☐ Sai</span>
            <div className="dong-ke" />
            <div className="dong-ke" />
          </li>
        ))}
      </ol>
      <p className="chan">{CHAN}</p>
    </>
  );
}

export function InDapAn({ soDe, cau }: { soDe: number | null; cau: CauHoi[] }) {
  return (
    <>
      <h1>Đáp án: {tenDe(soDe)}</h1>
      <ol>
        {cau.map((c, i) => (
          <li key={c.id}>
            <strong>Câu {i + 1}.</strong> {c.nhan_dinh}
            <br />
            {c.giai_thich_mau}
          </li>
        ))}
      </ol>
      <p className="chan">{CHAN}</p>
    </>
  );
}

export function InSoLoi({ nhom }: { nhom: { ten: string; cau: CauHoi[] }[] }) {
  return (
    <>
      <h1>Sổ lỗi Thương mại điện tử</h1>
      {nhom.map((n) => (
        <section key={n.ten}>
          <h2>{n.ten}</h2>
          <ul>
            {n.cau.map((c) => (
              <li key={c.id}>
                <strong>{c.nhan_dinh}</strong>
                <br />
                {c.giai_thich_mau}
              </li>
            ))}
          </ul>
        </section>
      ))}
      <p className="chan">{CHAN}</p>
    </>
  );
}
