"use client";

import { useEffect, useState } from "react";

export function Toast() {
  const [msg, setMsg] = useState("");
  const [show, setShow] = useState(false);

  useEffect(() => {
    let t = 0;
    const onToast = (e: Event) => {
      setMsg((e as CustomEvent<string>).detail);
      setShow(true);
      window.clearTimeout(t);
      t = window.setTimeout(() => setShow(false), 2400);
    };
    window.addEventListener("invite:toast", onToast);
    return () => {
      window.removeEventListener("invite:toast", onToast);
      window.clearTimeout(t);
    };
  }, []);

  return (
    <div className={`toast${show ? " show" : ""}`} role="status">
      {msg}
    </div>
  );
}
