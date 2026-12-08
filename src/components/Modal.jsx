import { useEffect } from "react";

export default function Modal({ title, onClose, children, wide }) {
  useEffect(() => {
    const onKey = (e) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <div className="modal-bg" onClick={onClose}>
      <div className={"modal card" + (wide ? " wide" : "")} onClick={(e) => e.stopPropagation()}>
        <h2>{title}<button className="close" onClick={onClose} aria-label="Close">✕</button></h2>
        <div className="modal-body">{children}</div>
      </div>
    </div>
  );
}
