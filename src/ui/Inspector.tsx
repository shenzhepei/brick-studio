import { ArrowDownToLine, ArrowUpFromLine, RotateCw, Trash2, X } from "lucide-react";
import { BRICK_HEIGHT, Brick, COLORS, PART_CATALOG } from "../types";
import { useBuilderStore } from "../store/useBuilderStore";
import { IconButton } from "./IconButton";
import { canPlaceBrick, snapBrickPosition } from "../store/brickGrid";

export function Inspector() {
  const { bricks, selectedId, color, setColor, select, updateSelected, removeSelected, load } = useBuilderStore();
  const selected = bricks.find((brick) => brick.id === selectedId);
  const selectedName = selected && PART_CATALOG.find((part) => part.kind === selected.kind && part.size === selected.size)?.name;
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
    position: snapBrickPosition(selected.position, selected.size, selected.rotation === 0 ? 90 : 0),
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
      <div className="panel-heading"><div><span className="eyebrow">属性</span><h2>{selected ? selectedName ?? `${selected.size} 积木` : "积木设置"}</h2></div>{selected && <button className="panel-collapse" title="取消选择" onClick={() => select(null)}><X size={18} /></button>}</div>
      {!selected && <p className="empty-copy">设置下一块积木，或切换到选择模式后点选画布中的积木。</p>}
      <section className="control-section">
        <label>颜色</label>
        <div className="swatches">
          {COLORS.map((item) => <button key={item.value} className={currentColor === item.value ? "selected" : ""} style={{ backgroundColor: item.value }} title={item.name} aria-label={item.name} onClick={() => setColor(item.value)} />)}
        </div>
      </section>
      <section className="control-section">
        <label>方向与层级</label>
        <div className="property-actions">
          <button disabled={!canRotate} onClick={rotate}><RotateCw size={18} /><span>旋转</span></button>
          <button disabled={!canRaise} onClick={() => changeLayer(raised)}><ArrowUpFromLine size={18} /><span>升高</span></button>
          <button disabled={!canLower} onClick={() => changeLayer(lowered)}><ArrowDownToLine size={18} /><span>降低</span></button>
        </div>
      </section>
      {selected && <button className="delete-button" onClick={removeSelected}><Trash2 size={17} />删除积木</button>}
      <div className="build-stats"><div><span>积木数量</span><strong>{bricks.length}</strong></div><div><span>当前层高</span><strong>{selected ? Math.round(selected.position[1] / BRICK_HEIGHT) + 1 : "-"}</strong></div></div>
      <button className="restore-button" onClick={load}>恢复上次保存</button>
    </aside>
  );
}
