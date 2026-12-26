import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import type { DuLieu, TienDo, TienDoCau } from "./kieu";
import { kiemTraDuLieu } from "./du-lieu";
import { baiLamTrong, congDiem, tinhDiemCau, tongKet, vietDiem } from "./diem";
import { capNhatSauLam, chonOnHomNay, HAN_CUOI, soNgayConLai, trangThai } from "./lich";
import { kiemTraDe, taoDeNgauNhien } from "./de-thi";
import { docTienDo, tienDoTrong } from "./tien-do";
import { BO_LOC_TRONG, locCau } from "./loc";

const tho = readFileSync("public/data/cau-hoi-dung-sai.json", "utf8");
const duLieu = JSON.parse(tho) as DuLieu;
const theoMa = new Map(duLieu.cau_hoi.map((c) => [c.id, c]));
const maCau = duLieu.cau_hoi.map((c) => c.id);
const ngay = (iso: string) => {
  const d = new Date(iso);
  return `${d.getDate()}/${d.getMonth() + 1}`;
};

describe("dữ liệu", () => {
  it("đủ 120 câu, 12 đề, đúng ma trận, không lỗi dấu", () => {
    expect(kiemTraDuLieu(duLieu)).toEqual([]);
    expect(tho).not.toMatch(/\uFFFD|Ã|áº|á»/);
    expect(tho).toBe(tho.normalize("NFC"));
  });
  it("báo lỗi thay vì ném ngoại lệ khi dữ liệu hỏng", () => {
    for (const x of [null, [], {}, { cau_hoi: [null], de_thi_thu: [null] }, { ...duLieu, de_thi_thu: [null] }])
      expect(kiemTraDuLieu(x).length).toBeGreaterThan(0);
    const thieu = { ...duLieu, cau_hoi: duLieu.cau_hoi.slice(1) };
    expect(kiemTraDuLieu(thieu).join()).toContain("120");
  });
});

describe("tính điểm", () => {
  it("theo bảng mục 4.3", () => {
    expect([0, 1, 2].map((n) => tinhDiemCau(true, n))).toEqual([0.1, 0.3, 0.5]);
    expect([0, 1, 2].map((n) => tinhDiemCau(false, n))).toEqual([0, 0, 0]);
  });
  it("cộng không lệch số thực", () => {
    expect(congDiem([0.1, 0.1, 0.1, 0.3])).toBe(0.6);
    expect(vietDiem(3.6)).toBe("3,6");
  });
  it("đề làm trọn vẹn được đúng 5 điểm, bỏ trống được 0", () => {
    for (const de of duLieu.de_thi_thu) {
      const cau = de.cau.map((id) => theoMa.get(id)!);
      const kq = tongKet(cau, cau.map((c) => ({ chon: c.dap_an, giaiThich: "", yNeu: [true, true] })));
      expect(kq.diem).toBe(5);
      expect(congDiem(Object.values(kq.diemTheoChuong))).toBe(5);
      expect(congDiem(Object.values(kq.diemTheoMucDo))).toBe(5);
      expect(tongKet(cau, cau.map(baiLamTrong)).diem).toBe(0);
    }
  });
});

describe("xếp lịch ôn", () => {
  const luc = new Date(2026, 11, 26, 20, 0);
  it("chưa đạt: 10 phút; gỡ lại trong ngày: ngày mai, chưa tính chuỗi", () => {
    const truot = capNhatSauLam(undefined, false, luc);
    expect(Date.parse(truot.onLaiLuc) - luc.getTime()).toBe(600_000);
    const go = capNhatSauLam(truot, true, new Date(2026, 11, 26, 20, 11));
    expect([ngay(go.onLaiLuc), go.chuoiDat, go.datGanNhat]).toEqual(["27/12", 0, true]);
    const homSau = capNhatSauLam(go, true, new Date(2026, 11, 27, 8, 0));
    expect([ngay(homSau.onLaiLuc), homSau.chuoiDat]).toEqual(["30/12", 1]);
  });
  it("đạt lần đầu 3 ngày, lần hai 7 ngày và đã vững; trượt thì về 0", () => {
    const l1 = capNhatSauLam(undefined, true, luc);
    expect([ngay(l1.onLaiLuc), trangThai(l1)]).toEqual(["29/12", "chua_vung"]);
    const l2 = capNhatSauLam(l1, true, new Date(2026, 11, 29, 8, 0));
    expect([ngay(l2.onLaiLuc), trangThai(l2)]).toEqual(["5/1", "da_vung"]);
    expect(capNhatSauLam(l2, false, luc).chuoiDat).toBe(0);
  });
  it("không bao giờ xếp quá 17/01/2027", () => {
    for (let d = 0; d < 30; d++)
      for (const [gio, phut] of [[0, 0], [12, 0], [23, 55]]) {
        const bayGio = new Date(2026, 11, 26 + d, gio, phut);
        let td: TienDoCau | undefined;
        for (const dat of [true, true, true, false, true, true]) {
          td = capNhatSauLam(td, dat, bayGio);
          expect(new Date(td.onLaiLuc) <= HAN_CUOI).toBe(true);
        }
      }
    expect(ngay(capNhatSauLam(undefined, true, new Date(2027, 0, 16, 9)).onLaiLuc)).toBe("17/1");
  });
  it("câu vừa đạt trong ngày 17/01 không đến hạn lại ngay", () => {
    const bayGio = new Date(2027, 0, 17, 9);
    expect(new Date(capNhatSauLam(undefined, true, bayGio).onLaiLuc) > bayGio).toBe(true);
  });
  it("đếm ngày còn lại", () => {
    expect(soNgayConLai(luc)).toBe(23);
    expect(soNgayConLai(new Date(2027, 0, 18, 7))).toBe(0);
  });
  it("ôn hôm nay: đến hạn trước, thêm câu mới cho đủ 20", () => {
    const td: TienDo = tienDoTrong();
    expect(chonOnHomNay(maCau, td, luc).moi).toHaveLength(20);
    for (const id of maCau.slice(0, 5)) td.cauHoi[id] = capNhatSauLam(undefined, true, new Date(2026, 11, 20));
    td.cauHoi[maCau[5]] = capNhatSauLam(undefined, true, luc);
    const kq = chonOnHomNay(maCau, td, luc);
    expect([...kq.onLai].sort()).toEqual(maCau.slice(0, 5).sort());
    expect(kq.moi).toHaveLength(15);
    expect(kq.moi).not.toContain(maCau[5]);
  });
});

describe("đề ngẫu nhiên", () => {
  it("100 đề đều đúng ma trận", () => {
    const khac = new Set<string>();
    for (let i = 0; i < 100; i++) {
      const de = taoDeNgauNhien(duLieu.cau_hoi);
      expect(kiemTraDe(de.map((id) => theoMa.get(id)!))).toEqual([]);
      khac.add([...de].sort().join());
    }
    expect(khac.size).toBeGreaterThan(90);
  });
});

describe("tiến độ và bộ lọc", () => {
  const ma = new Set(maCau);
  it("xuất rồi nhập giữ nguyên", () => {
    const td = tienDoTrong();
    td.cauHoi["C1-01"] = capNhatSauLam(undefined, false, new Date(2026, 11, 26), "vì là dịch vụ");
    td.cauHoi["C1-02"] = { soLanLam: 0, datGanNhat: false, chuoiDat: 0, onLaiLuc: "", danhDau: true };
    expect(docTienDo(JSON.stringify(td), ma)).toEqual(td);
  });
  it("từ chối tệp lạ, bỏ mục hỏng, kéo lịch quá hạn về 17/01", () => {
    for (const x of ["", "{", "[]", "{}", '{"phienBan":1,"cauHoi":{},"thiThu":[]}']) expect(docTienDo(x, ma)).toBeNull();
    const cau = { soLanLam: 1, datGanNhat: true, chuoiDat: 1, onLaiLuc: "2027-03-01T00:00:00Z", danhDau: false };
    const kq = docTienDo(
      JSON.stringify({ phienBan: 2, cauHoi: { "C1-01": cau, "C1-02": { soLanLam: "x" }, la: cau }, thiThu: [{}] }),
      ma,
    )!;
    expect(Object.keys(kq.cauHoi)).toEqual(["C1-01"]);
    expect(kq.cauHoi["C1-01"].onLaiLuc).toBe(HAN_CUOI.toISOString());
    expect(kq.thiThu).toEqual([]);
  });
  it("lọc kết hợp nhiều tiêu chí", () => {
    const td = tienDoTrong();
    td.cauHoi["C2-01"] = { ...capNhatSauLam(undefined, true, new Date()), danhDau: true };
    expect(locCau(duLieu.cau_hoi, BO_LOC_TRONG, td)).toHaveLength(120);
    expect(locCau(duLieu.cau_hoi, { ...BO_LOC_TRONG, chuong: [2], mucDo: ["nhan_biet"] }, td)).toHaveLength(4);
    expect(locCau(duLieu.cau_hoi, { ...BO_LOC_TRONG, trangThai: ["chua_lam"] }, td)).toHaveLength(119);
    expect(locCau(duLieu.cau_hoi, { ...BO_LOC_TRONG, chiDanhDau: true }, td).map((c) => c.id)).toEqual(["C2-01"]);
  });
});
