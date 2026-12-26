import { Component, type ReactNode } from "react";

/** Lỗi bất ngờ thì hiện hướng dẫn thay vì trang trắng. */
export class BatLoi extends Component<{ children: ReactNode }, { loi: boolean }> {
  state = { loi: false };
  static getDerivedStateFromError() {
    return { loi: true };
  }
  render() {
    if (!this.state.loi) return this.props.children;
    return (
      <main role="alert" className="mx-auto max-w-xl p-4 pt-16">
        <div className="to-giay p-5">
          <h1 className="text-2xl">Trang gặp lỗi</h1>
          <p className="mt-2">Tiến độ đã lưu vẫn còn. Về trang chủ để tiếp tục.</p>
          <button
            type="button"
            className="nut nut-chinh mt-5"
            onClick={() => {
              location.hash = "#/";
              location.reload();
            }}
          >
            Về trang chủ
          </button>
        </div>
      </main>
    );
  }
}
