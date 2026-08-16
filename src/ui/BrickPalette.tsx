import { Armchair, AppWindow, Blocks, Box, Building2, CarFront, ChevronLeft, CircleDot, Columns3, DoorOpen, Gauge, LayoutGrid, Minus, PanelTop, Triangle } from "lucide-react";
import { useState } from "react";
import { BrickKind, PART_CATALOG, PartCategory } from "../types";
import { useBuilderStore } from "../store/useBuilderStore";

const categories: { id: PartCategory; name: string; icon: typeof Blocks }[] = [
  { id: "basic", name: "基础", icon: Blocks },
  { id: "building", name: "建筑", icon: Building2 },
  { id: "racing", name: "赛车", icon: CarFront },
];

const partIcons: Record<BrickKind, typeof Blocks> = {
  standard: Box, plate: Minus, baseplate: LayoutGrid, window: AppWindow, door: DoorOpen,
  column: Columns3, slope: Triangle, arch: PanelTop, chassis: CarFront, wheel: CircleDot,
  steering: Gauge, bumper: Minus, seat: Armchair,
};

export function BrickPalette() {
  const [category, setCategory] = useState<PartCategory>("basic");
  const { size, kind, setPart } = useBuilderStore();
  const parts = PART_CATALOG.filter((part) => part.category === category);
  return (
    <aside className="left-panel panel">
      <div className="panel-heading"><div><span className="eyebrow">零件库</span><h2>{categories.find((item) => item.id === category)?.name}零件</h2></div><button className="panel-collapse" title="收起零件库"><ChevronLeft size={18} /></button></div>
      <div className="category-tabs" role="tablist" aria-label="积木分类">
        {categories.map((item) => { const Icon = item.icon; return <button key={item.id} role="tab" aria-selected={category === item.id} className={category === item.id ? "active" : ""} onClick={() => setCategory(item.id)}><Icon size={14} />{item.name}</button>; })}
      </div>
      <div className="brick-grid">
        {parts.map((part) => {
          const Icon = partIcons[part.kind];
          return (
            <button key={part.id} className={`brick-item ${size === part.size && kind === part.kind ? "selected" : ""}`} onClick={() => setPart(part.kind, part.size)} title={part.name}>
              <span className={`part-icon kind-${part.kind}`}><Icon size={24} strokeWidth={1.8} /></span>
              <span>{part.name}</span>
            </button>
          );
        })}
      </div>
      <div className="collection-note"><Box size={17} /><div><strong>{PART_CATALOG.length} 个可用零件</strong><span>覆盖基础、建筑与赛车</span></div></div>
    </aside>
  );
}
