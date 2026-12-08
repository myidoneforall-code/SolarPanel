// Shows a value and briefly flashes when it changes
export default function Live({ children }) {
  const text = String(children);
  return <span key={text} className="flash">{children}</span>;
}
