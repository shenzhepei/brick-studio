import { Box, BoxSelect, Download, Redo2, Save, Trash2, Undo2, X } from "lucide-react";
import { useEffect } from "react";
import { useBuilderStore } from "../store/useBuilderStore";
import { IconButton } from "./IconButton";

export function Topbar() {
  const { mode, setMode, undo, redo, past, future, bricks, selectedId, removeSelected, save, clear } = useBuilderStore();

  useEffect(() => {
    const cancelWithEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMode("idle");
      const target = event.target as HTMLElement | null;
      const isEditing = target?.matches("input, textarea, [contenteditable='true']");
      if ((event.key === "Delete" || event.key === "Backspace") && selectedId && !isEditing) {
        event.preventDefault();
        removeSelected();
      }
    };
    window.addEventListener("keydown", cancelWithEscape);
    return () => window.removeEventListener("keydown", cancelWithEscape);
  }, [removeSelected, selectedId, setMode]);
  const exportBuild = () => {
    const blob = new Blob([JSON.stringify({ version: 1, bricks }, null, 2)], { type: "application/json" });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = "brick-studio-build.json";
    link.click();
    URL.revokeObjectURL(link.href);
  };

  return (
    <header className="topbar">
      <div className="brand"><span className="brand-mark"><Box size={20} strokeWidth={2.4} /></span><span>BRICK <b>STUDIO</b></span></div>
      <div className="segmented" aria-label="编辑模式">
        <button className={mode === "place" ? "active" : ""} onClick={() => setMode("place")}><Box size={17} /> 放置</button>
        <button className={mode === "select" ? "active" : ""} onClick={() => setMode("select")}><BoxSelect size={17} /> 选择</button>
        <button className={mode === "idle" ? "active cancel-mode" : "cancel-mode"} onClick={() => setMode("idle")} title="取消当前操作（Esc）"><X size={17} /> 取消</button>
      </div>
      <div className="top-actions">
        <IconButton label="撤销" onClick={undo} disabled={!past.length}><Undo2 size={18} /></IconButton>
        <IconButton label="重做" onClick={redo} disabled={!future.length}><Redo2 size={18} /></IconButton>
        <span className="divider" />
        <IconButton label="清空画布" onClick={clear}><Trash2 size={18} /></IconButton>
        <button className="command secondary" onClick={exportBuild}><Download size={17} />导出</button>
        <button className="command primary" onClick={save}><Save size={17} />保存</button>
      </div>
    </header>
  );
}
