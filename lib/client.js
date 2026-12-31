"use client";
import { useCallback, useEffect, useState } from "react";

export async function api(path, options) {
  const res = await fetch(path, options);
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || "Có lỗi, thử lại nhé");
  return data;
}

// Lấy danh sách và tự làm mới mỗi 20 giây khi tab đang mở.
export function useEntries(query) {
  const [list, setList] = useState(null);
  const [error, setError] = useState("");
  const reload = useCallback(
    () =>
      api(`/api/entries?${query}`)
        .then((data) => {
          setList(data);
          setError("");
        })
        .catch((err) => setError(err.message)),
    [query]
  );
  useEffect(() => {
    reload();
    const timer = setInterval(() => !document.hidden && reload(), 20000);
    return () => clearInterval(timer);
  }, [reload]);
  return { list, error, reload };
}

export function loadImage(src) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}

export const svgImage = (svg) => loadImage("data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg));
