import { useEffect, useId, useRef, type ReactNode } from "react";
import type { CauHoi, DapAn } from "../logic/kieu";
import { useKho } from "../kho";

const DUONG_DUNG = ["M4 13l5.5 6L20 4"];
const DUONG_SAI = ["M5 5l14 14", "M19 5L5 19"];

export function DauDungSai({ dung, className = "size-6" }: { dung: boolean; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      {(dung ? DUONG_DUNG : DUONG_SAI).map((d) => (
        <path key={d} d={d} pathLength={1} />
      ))}
    </svg>
  );
}

/** Tờ bài có lề đỏ như vở học sinh; lề là chỗ hiện dấu chấm. */
export function ToBai({ dau, children }: { dau?: boolean | null; children: ReactNode }) {
  return (
    <div className="to-giay grid grid-cols-[2.75rem_minmax(0,1fr)] sm:grid-cols-[4rem_minmax(0,1fr)]">
      <div className="border-r-2 border-le pt-4">
        {dau != null && (
          <div className={`net-but mx-auto w-fit ${dau ? "text-dung" : "text-sai"}`}>
            <DauDungSai dung={dau} className="size-8 sm:size-11" />
          </div>
        )}
      </div>
      <div className="p-4 sm:p-6">{children}</div>
    </div>
  );
}

export function NutSao({ id }: { id: string }) {
  const { tienDo, doiDanhDau } = useKho();
  const bat = tienDo.cauHoi[id]?.danhDau ?? false;
  return (
    <button
      type="button"
      aria-pressed={bat}
      aria-label="Đánh dấu sao câu này"
      onClick={() => doiDanhDau(id)}
      className="-mr-2 -mt-2 grid size-12 shrink-0 place-items-center rounded-lg text-muc"
    >
      <svg viewBox="0 0 24 24" className="size-7" fill={bat ? "currentColor" : "none"} stroke="currentColor" strokeWidth={2} strokeLinejoin="round" aria-hidden>
        <path d="M12 3l2.8 5.8 6.2.9-4.5 4.4 1.1 6.3L12 17.4 6.4 20.4l1.1-6.3L3 9.7l6.2-.9z" />
      </svg>
    </button>
  );
}

export function NhanCau({ cau }: { cau: CauHoi }) {
  const { duLieu } = useKho();
  return (
    <div className="flex items-start justify-between gap-2">
      <p className="text-chu-phu">
        Chương {cau.chuong}, {duLieu.muc_do[cau.muc_do].toLowerCase()}
      </p>
      <NutSao id={cau.id} />
    </div>
  );
}

/** Hai nút giống hệt nhau về màu và cỡ để không gợi ý đáp án. */
export function NutDungSai({
  chon,
  onChon,
  hienPhim = false,
  nhan = "Nhận định này đúng hay sai?",
}: {
  chon: DapAn | null;
  onChon: (d: DapAn) => void;
  hienPhim?: boolean;
  nhan?: string;
}) {
  return (
    <div role="group" aria-label={nhan} className="grid grid-cols-2 gap-3">
      {(["Đúng", "Sai"] as const).map((d) => (
        <button key={d} type="button" className="nut min-h-16 text-xl" aria-pressed={chon === d} onClick={() => onChon(d)}>
          <DauDungSai dung={d === "Đúng"} />
          {d}
          {hienPhim && <kbd className="phim">{d === "Đúng" ? "D" : "S"}</kbd>}
        </button>
      ))}
    </div>
  );
}

export function KetQua({ dung, dapAn }: { dung: boolean; dapAn: DapAn }) {
  return (
    <p role="status" className={`flex items-center gap-2 text-lg font-bold ${dung ? "text-dung" : "text-sai"}`}>
      <DauDungSai dung={dung} className="size-6 shrink-0" />
      <span>
        {dung ? "Bạn trả lời đúng." : "Bạn trả lời chưa đúng."} Đáp án: {dapAn}.
      </span>
    </p>
  );
}

export function LoiGiai({ cau }: { cau: CauHoi }) {
  return (
    <div className="space-y-3">
      <div>
        <h3 className="text-lg">Hai ý cần nêu</h3>
        <ol className="mt-1 list-decimal space-y-1 pl-6 text-lg">
          {cau.y_chinh.map((y) => (
            <li key={y}>{y}</li>
          ))}
        </ol>
      </div>
      <p>
        <strong>Ví dụ, lưu ý:</strong> {cau.vi_du}
      </p>
      {cau.can_cu && (
        <p>
          <strong>Căn cứ:</strong> <span className="bg-da-quang px-1">{cau.can_cu}</span>
        </p>
      )}
    </div>
  );
}

export function ThanhDuoi({ children }: { children: ReactNode }) {
  return (
    <div className="sticky bottom-0 z-10 -mx-4 border-t border-vien bg-nen px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
      {children}
    </div>
  );
}

export function HoiLai({
  tieuDe,
  children,
  nutLam,
  nguyHiem = false,
  onLam,
  onDong,
}: {
  tieuDe: string;
  children: ReactNode;
  nutLam: string;
  nguyHiem?: boolean;
  onLam: () => void;
  onDong: () => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const idTieuDe = useId();
  useEffect(() => {
    const hop = ref.current!;
    hop.showModal();
    return () => hop.close();
  }, []);
  return (
    <dialog
      ref={ref}
      aria-labelledby={idTieuDe}
      onCancel={(e) => {
        e.preventDefault();
        onDong();
      }}
      className="to-giay m-auto w-[min(28rem,calc(100vw-2rem))] p-5 text-chu"
    >
      <h2 id={idTieuDe} className="text-xl">
        {tieuDe}
      </h2>
      <div className="mt-2">{children}</div>
      <div className="mt-5 grid gap-3 sm:grid-cols-2">
        <button type="button" className="nut" onClick={onDong}>
          Quay lại
        </button>
        <button type="button" className={`nut ${nguyHiem ? "nut-nguy" : "nut-chinh"}`} onClick={onLam}>
          {nutLam}
        </button>
      </div>
    </dialog>
  );
}

/** Phím tắt toàn trang. Tắt khi đang gõ chữ, khi có hộp thoại, hoặc khi giữ phím bổ trợ. */
export function usePhimTat(phim: Partial<Record<"d" | "s" | "c" | "Enter", (() => void) | undefined>>) {
  const moiNhat = useRef(phim);
  useEffect(() => {
    moiNhat.current = phim;
  });
  useEffect(() => {
    const nghe = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey || e.repeat || e.isComposing) return;
      const dich = e.target as HTMLElement;
      if (dich.closest("input, textarea, select, [contenteditable], dialog")) return;
      // Enter trên một nút đang được chọn thì để nút đó tự xử lý
      if (e.key === "Enter" && dich.closest("button, a, summary, label")) return;
      const ten = e.key === "Enter" ? "Enter" : e.key.toLowerCase();
      const lam = moiNhat.current[ten as "d"];
      if (lam) {
        e.preventDefault();
        lam();
      }
    };
    window.addEventListener("keydown", nghe);
    return () => window.removeEventListener("keydown", nghe);
  }, []);
}
