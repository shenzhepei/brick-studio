import { MousePointer2, Rotate3D, ZoomIn } from "lucide-react";
import { BuilderScene } from "./scene/BuilderScene";
import { BrickPalette } from "./ui/BrickPalette";
import { Inspector } from "./ui/Inspector";
import { Topbar } from "./ui/Topbar";
import { useBuilderStore } from "./store/useBuilderStore";

export default function App() {
  const count = useBuilderStore((state) => state.bricks.length);
  return (
    <main className="app-shell">
      <Topbar />
      <BuilderScene />
      <BrickPalette />
      <Inspector />
      <div className="scene-status"><span className="live-dot" /> 自动保存已就绪 <b>{count} 块</b></div>
      <div className="scene-help"><span><Rotate3D size={15} /> 拖拽旋转</span><span><MousePointer2 size={15} /> 点击放置</span><span><ZoomIn size={15} /> 滚轮缩放</span></div>
    </main>
  );
}
