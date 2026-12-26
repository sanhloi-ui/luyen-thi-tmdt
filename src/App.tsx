import { useCallback, useEffect, useState } from "react";
import type { DuLieu } from "./logic/kieu";
import { LoiDuLieu, taiDuLieu } from "./logic/du-lieu";
import { ghiKho } from "./logic/tien-do";
import { BO_LOC_TRONG, type BoLoc } from "./logic/loc";
import { KhoTienDo, useKho } from "./kho";
import { TrangChu } from "./trang/TrangChu";
import { ChonCau } from "./trang/ChonCau";
import { PhienLuyen, type Phien } from "./trang/PhienLuyen";
import { ThiThu } from "./trang/ThiThu";
import { SoLoi } from "./trang/SoLoi";

export function App() {
  const [duLieu, setDuLieu] = useState<DuLieu | null>(null);
  const [loi, setLoi] = useState<{ thongBao: string; chiTiet: string[] } | null>(null);

  useEffect(() => {
    taiDuLieu().then(setDuLieu, (e: unknown) =>
      setLoi(
        e instanceof LoiDuLieu
          ? { thongBao: e.message, chiTiet: e.chiTiet }
          : { thongBao: "Có lỗi khi mở bộ câu hỏi.", chiTiet: [String(e)] },
      ),
    );
  }, []);

  if (loi)
    return (
      <main role="alert" className="mx-auto max-w-xl p-4 pt-16">
        <div className="to-giay p-5">
          <h1 className="text-2xl">Chưa mở được bộ câu hỏi</h1>
          <p className="mt-2">{loi.thongBao}</p>
          {loi.chiTiet.length > 0 && (
            <ul className="mt-3 list-disc pl-6">
              {loi.chiTiet.slice(0, 10).map((l) => (
                <li key={l}>{l}</li>
              ))}
            </ul>
          )}
          <button type="button" className="nut nut-chinh mt-5" onClick={() => location.reload()}>
            Tải lại
          </button>
        </div>
      </main>
    );
  if (!duLieu)
    return (
      <p role="status" className="p-8 text-center">
        Đang mở bộ câu hỏi…
      </p>
    );
  return (
    <KhoTienDo duLieu={duLieu}>
      <Khung />
    </KhoTienDo>
  );
}

const docDuong = () => location.hash.replace(/^#\/?/, "");

function Khung() {
  const { canhBao } = useKho();
  const [duong, setDuong] = useState(docDuong);
  const [phien, setPhien] = useState<Phien | null>(null);
  const [boLoc, setBoLoc] = useState<BoLoc>(BO_LOC_TRONG);

  useEffect(() => {
    const nghe = () => {
      setDuong(docDuong());
      window.scrollTo(0, 0);
    };
    window.addEventListener("hashchange", nghe);
    return () => window.removeEventListener("hashchange", nghe);
  }, []);

  const batDau = useCallback((p: Omit<Phien, "khoa">) => {
    setPhien({ ...p, khoa: Date.now() });
    location.hash = "#/luyen";
  }, []);

  let trang = <TrangChu batDau={batDau} />;
  if (duong === "luot-nhanh" || duong === "giai-thich")
    trang = <ChonCau key={duong} cheDo={duong} boLoc={boLoc} setBoLoc={setBoLoc} batDau={batDau} />;
  else if (duong === "luyen" && phien) trang = <PhienLuyen key={phien.khoa} phien={phien} />;
  else if (duong === "thi-thu") trang = <ThiThu batDau={batDau} />;
  else if (duong === "so-loi") trang = <SoLoi batDau={batDau} />;

  return (
    <div className="mx-auto flex min-h-dvh max-w-5xl flex-col px-4">
      <header className="flex items-center justify-between gap-2 py-3">
        <a href="#/" className="flex min-h-12 items-center font-tay text-lg font-bold leading-tight text-muc">
          Đúng sai TMĐT
        </a>
        <nav className="flex items-center gap-1" aria-label="Điều hướng">
          <a href="#/so-loi" className="flex min-h-12 items-center px-2 font-semibold underline underline-offset-4">
            Sổ lỗi
          </a>
          <NutGiaoDien />
        </nav>
      </header>
      {canhBao && (
        <p role="alert" className="mb-4 rounded-md border-2 border-sai bg-giay p-3">
          {canhBao}
        </p>
      )}
      <main className="flex flex-1 flex-col *:w-full">{trang}</main>
      <footer className="py-6 text-center text-chu-phu">
        Câu hỏi dự đoán để luyện tập, không phải đề thi thật.
      </footer>
    </div>
  );
}

function NutGiaoDien() {
  const [toi, setToi] = useState(document.documentElement.dataset.giaoDien === "toi");
  const doi = () => {
    const moi = toi ? "sang" : "toi";
    document.documentElement.dataset.giaoDien = moi;
    ghiKho("tmdt-giao-dien", moi);
    setToi(!toi);
  };
  return (
    <button
      type="button"
      onClick={doi}
      aria-label={toi ? "Chuyển sang giao diện sáng" : "Chuyển sang giao diện tối"}
      className="grid size-12 place-items-center rounded-lg text-muc"
    >
      <svg viewBox="0 0 24 24" className="size-6" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
        {toi ? (
          <>
            <circle cx="12" cy="12" r="4" />
            <path d="M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.4 1.4M17.6 17.6L19 19M5 19l1.4-1.4M17.6 6.4L19 5" />
          </>
        ) : (
          <path d="M20 14.5A8.5 8.5 0 0 1 9.5 4 8.5 8.5 0 1 0 20 14.5z" />
        )}
      </svg>
    </button>
  );
}
