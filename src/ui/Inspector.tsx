import { ArrowDownToLine, ArrowUpFromLine, RotateCw, Trash2, X } from "lucide-react";
import { BRICK_HEIGHT, Brick, COLORS } from "../types";
import { useBuilderStore } from "../store/useBuilderStore";
import { IconButton } from "./IconButton";
import { canPlaceBrick, snapBrickPosition } from "../store/brickGrid";
import { useTranslation } from "react-i18next";

export function Inspector() {
  const { t } = useTranslation();
  const { bricks, selectedId, color, setColor, select, updateSelected, removeSelected, load } = useBuilderStore();
  const selected = bricks.find((brick) => brick.id === selectedId);
  const currentColor = selected?.color ?? color;
  const others = selected ? bricks.filter((brick) => brick.id !== selected.id) : bricks;
  const layerCandidate = (delta: number) => selected ? {
    ...selected,
    position: [selected.position[0], Math.max(0, selected.position[1] + delta * BRICK_HEIGHT), selected.position[2]] as typeof selected.position,
  } : null;
  const raised = layerCandidate(1);
  const lowered = layerCandidate(-1);
  const rotated = selected ? {
    ...selected,
    rotation: (selected.rotation === 0 ? 90 : 0) as Brick["rotation"],
    position: snapBrickPosition(selected.position, selected.part, selected.rotation === 0 ? 90 : 0),
  } : null;
  const canRaise = Boolean(raised && canPlaceBrick(others, raised));
  const canLower = Boolean(lowered && selected && selected.position[1] > 0 && canPlaceBrick(others, lowered));
  const canRotate = Boolean(rotated && canPlaceBrick(others, rotated));
  const changeLayer = (candidate: Brick | null) => candidate && updateSelected({ position: candidate.position });
  const rotate = () => {
    if (!rotated) return;
    updateSelected({ rotation: rotated.rotation, position: rotated.position });
  };

  return (
    <aside className="right-panel panel">
      <div className="panel-heading"><div><span className="eyebrow">{t("inspector.properties")}</span><h2>{selected ? selected.part.name : t("inspector.brickSettings")}</h2></div>{selected && <button className="panel-collapse" title={t("inspector.deselect")} onClick={() => select(null)}><X size={18} /></button>}</div>
      {!selected && <p className="empty-copy">{t("inspector.empty")}</p>}
      <section className="control-section">
        <label>{t("inspector.color")}</label>
        <div className="swatches">
          {COLORS.map((item) => <button key={item.value} className={currentColor === item.value ? "selected" : ""} style={{ backgroundColor: item.value }} title={t(item.nameKey)} aria-label={t(item.nameKey)} onClick={() => setColor(item.value)} />)}
        </div>
      </section>
      <section className="control-section">
        <label>{t("inspector.direction")}</label>
        <div className="property-actions">
          <button disabled={!canRotate} onClick={rotate}><RotateCw size={18} /><span>{t("inspector.rotate")}</span></button>
          <button disabled={!canRaise} onClick={() => changeLayer(raised)}><ArrowUpFromLine size={18} /><span>{t("inspector.raise")}</span></button>
          <button disabled={!canLower} onClick={() => changeLayer(lowered)}><ArrowDownToLine size={18} /><span>{t("inspector.lower")}</span></button>
        </div>
      </section>
      {selected && <button className="delete-button" onClick={removeSelected}><Trash2 size={17} />{t("inspector.delete")}</button>}
      <div className="build-stats"><div><span>{t("inspector.brickCount")}</span><strong>{bricks.length}</strong></div><div><span>{t("inspector.currentLevel")}</span><strong>{selected ? Math.round(selected.position[1] / BRICK_HEIGHT) + 1 : "-"}</strong></div></div>
      <button className="restore-button" onClick={load}>{t("inspector.restore")}</button>
    </aside>
  );
}
