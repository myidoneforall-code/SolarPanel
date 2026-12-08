import { BRAND } from "../data/sampleData.js";

// "io" blue, "TRI" black, "X" blue
function Logo({ name }) {
  if (name !== "ioTRIX") return name;
  return (<><span className="logo-blue">io</span><span className="logo-dark">TRI</span><span className="logo-blue">X</span></>);
}

export default function Brand({ big }) {
  return (
    <div className={"brand" + (big ? " big" : "")}>
      <span className="brand-logo"><Logo name={BRAND.name} /></span>
    </div>
  );
}
