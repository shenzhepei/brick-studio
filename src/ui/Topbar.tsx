import { Box, BoxSelect, Download, Redo2, Save, Trash2, Undo2, X } from "lucide-react";
import { useEffect } from "react";
import { useBuilderStore } from "../store/useBuilderStore";
import { IconButton } from "./IconButton";
import { useTranslation } from "react-i18next";
import { AppLanguage, changeLanguage } from "../i18n";

export function Topbar() {
  const { t, i18n } = useTranslation();
  const { mode, setMode, undo, redo, past, future, bricks, selectedId, removeSelected, save, clear } = useBuilderStore();
  const language: AppLanguage = i18n.resolvedLanguage === "zh-CN" ? "zh-CN" : "en";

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
    const blob = new Blob([JSON.stringify({ version: 2, bricks }, null, 2)], { type: "application/json" });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = "brick-studio-build.json";
    link.click();
    URL.revokeObjectURL(link.href);
  };

  return (
    <header className="topbar">
      <div className="brand"><span className="brand-mark"><Box size={20} strokeWidth={2.4} /></span><span>BRICK <b>STUDIO</b></span></div>
      <div className="segmented" aria-label={t("topbar.editMode")}>
        <button className={mode === "place" ? "active" : ""} onClick={() => setMode("place")}><Box size={17} /> {t("topbar.place")}</button>
        <button className={mode === "select" ? "active" : ""} onClick={() => setMode("select")}><BoxSelect size={17} /> {t("topbar.select")}</button>
        <button className={mode === "idle" ? "active cancel-mode" : "cancel-mode"} onClick={() => setMode("idle")} title={t("topbar.cancelTitle")}><X size={17} /> {t("topbar.cancel")}</button>
      </div>
      <div className="top-actions">
        <div className="language-switch" role="group" aria-label={t("topbar.language")}>
          {(["en", "zh-CN"] as const).map((item) => <button key={item} className={language === item ? "active" : ""} aria-pressed={language === item} onClick={() => void changeLanguage(item)}>{item === "en" ? "EN" : "中"}</button>)}
        </div>
        <IconButton label={t("topbar.undo")} onClick={undo} disabled={!past.length}><Undo2 size={18} /></IconButton>
        <IconButton label={t("topbar.redo")} onClick={redo} disabled={!future.length}><Redo2 size={18} /></IconButton>
        <span className="divider" />
        <IconButton label={t("topbar.clear")} onClick={clear}><Trash2 size={18} /></IconButton>
        <button className="command secondary" onClick={exportBuild}><Download size={17} />{t("topbar.export")}</button>
        <button className="command primary" onClick={save}><Save size={17} />{t("topbar.save")}</button>
      </div>
    </header>
  );
}
