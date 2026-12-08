import { useState } from "react";
import KpiCards from "../components/KpiCards.jsx";
import LiveGeneration from "../components/LiveGeneration.jsx";
import TrendChart from "../components/TrendChart.jsx";
import EnergyFlow from "../components/EnergyFlow.jsx";
import Performance from "../components/Performance.jsx";
import InverterStatus from "../components/InverterStatus.jsx";
import BlockTable from "../components/BlockTable.jsx";
import Modal from "../components/Modal.jsx";
import InverterTable from "../components/InverterTable.jsx";
import MeterTable from "../components/MeterTable.jsx";
import BlockBars from "../components/BlockBars.jsx";
import { fmt } from "../utils.js";

export default function Overview({ live, plant, todayKWh, go }) {
  const [modal, setModal] = useState(null);
  const selfUse = Math.min(todayKWh * 0.006, 80);

  const openKpi = (target) => (target === "alarms" ? go("Alarms & Events") : setModal({ kind: target }));

  let content = null;
  if (modal?.kind === "plant") {
    content = (
      <Modal title="Plant Details" onClose={() => setModal(null)}>
        <ul className="stats perf">
          <li><span>Plant Name</span><b>{plant.name}</b></li>
          <li><span>Location</span><b>{plant.location}</b></li>
          <li><span>Total PV Panels</span><b>{fmt(plant.totalPanels)} Nos.</b></li>
          <li><span>Panel Rating</span><b>{fmt((plant.capacityMWp * 1e6) / plant.totalPanels)} Wp</b></li>
          <li><span>Installed DC Capacity</span><b>{plant.capacityMWp.toFixed(2)} MWp</b></li>
          <li><span>AC Capacity</span><b>{fmt(live.blocks.reduce((a, b) => a + b.ac, 0))} kW</b></li>
          <li><span>Blocks</span><b>{live.blocks.length}</b></li>
          <li><span>Live Utilisation</span><b>{fmt((live.liveKW / (plant.capacityMWp * 10)), 1)} %</b></li>
        </ul>
      </Modal>
    );
  } else if (modal?.kind === "inverters") {
    content = <Modal wide title="All Inverters (live)" onClose={() => setModal(null)}><InverterTable inverters={live.inverters} /></Modal>;
  } else if (modal?.kind === "meters") {
    content = <Modal wide title="EB Check Meters (live)" onClose={() => setModal(null)}><MeterTable inverters={live.inverters} /></Modal>;
  } else if (modal?.kind === "status") {
    const list = live.inverters.filter((i) => (live.night && i.status === "Running" ? "Standby" : i.status) === modal.status);
    content = <Modal wide title={`${modal.status} Inverters (${list.length})`} onClose={() => setModal(null)}><InverterTable inverters={list} /></Modal>;
  } else if (modal?.kind === "block") {
    const list = live.inverters.filter((i) => i.block === modal.block);
    content = <Modal wide title={`${modal.block} — Inverters`} onClose={() => setModal(null)}><InverterTable inverters={list} /></Modal>;
  } else if (modal?.kind === "live") {
    content = (
      <Modal wide title="Live Power by Block (kW)" onClose={() => setModal(null)}>
        <BlockBars blocks={live.blocks} />
      </Modal>
    );
  }

  return (
    <>
      <KpiCards plant={plant} inverterCount={live.inverters.length} counts={live.statusCounts} night={live.night} onOpen={openKpi} />
      <section className="row r2">
        <LiveGeneration plant={plant} liveKW={live.liveKW} todayKWh={todayKWh} onOpen={() => setModal({ kind: "live" })} />
        <TrendChart points={live.trend} />
      </section>
      <section className="row r3">
        <EnergyFlow gridImport={live.gridImport} solar={todayKWh} gridExport={Math.max(0, todayKWh - selfUse)} />
        <Performance pr={live.pr} efficiency={live.efficiency} irradiation={live.irradiation} />
        <InverterStatus status={live.statusCounts} onSelect={(s) => setModal({ kind: "status", status: s })} />
      </section>
      <BlockTable blocks={live.blocks} onRowClick={(b) => setModal({ kind: "block", block: b })} />
      {content}
    </>
  );
}
