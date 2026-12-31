"use client";
import { useEffect, useState } from "react";
import Art from "./Art";
import { canAutoplay } from "@/lib/sound";

export const OPEN_EVENT = "mo-thiep";

// Mỗi lần tải trang chỉ chào một lần, quay lại từ Album/Photobooth thì không hiện nữa.
let greeted = false;

// Bìa thiệp: trình duyệt chỉ cho phát tiếng sau một cú chạm, nên cú chạm mở thiệp lo việc đó.
export default function Cover() {
  const [show, setShow] = useState(() => !greeted);

  function open() {
    if (greeted) return;
    greeted = true;
    setShow(false);
    window.dispatchEvent(new Event(OPEN_EVENT)); // gọi ngay trong cú chạm để được phát tiếng
  }

  useEffect(() => {
    if (greeted) return;
    // Máy nào cho phép tự phát tiếng thì mở luôn, khỏi chạm.
    canAutoplay().then((ok) => ok && open());
  }, []);

  // Đang đậy bìa thì không cho cuộn trang phía sau.
  useEffect(() => {
    if (!show) return;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = "";
    };
  }, [show]);

  if (!show) return null;
  return (
    <button className="cover" onClick={open}>
      <span className="cover-card">
        <b className="hy">囍</b>
        <strong>Mèo rước Dê</strong>
        <span className="couple">
          <Art name="cat" />
          <Art name="goat" />
        </span>
        <span className="btn">💌 Chạm để mở thiệp</span>
      </span>
    </button>
  );
}
