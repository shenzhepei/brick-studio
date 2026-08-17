import { MousePointer2, Rotate3D, ZoomIn } from "lucide-react";
import { BuilderScene } from "./scene/BuilderScene";
import { BrickPalette } from "./ui/BrickPalette";
import { Inspector } from "./ui/Inspector";
import { Topbar } from "./ui/Topbar";
import { useBuilderStore } from "./store/useBuilderStore";
import { useTranslation } from "react-i18next";
import { useEffect } from "react";

export default function App() {
  const { t, i18n } = useTranslation();
  const count = useBuilderStore((state) => state.bricks.length);

  useEffect(() => {
    const language = i18n.resolvedLanguage === "zh-CN" ? "zh-CN" : "en";
    document.documentElement.lang = language;
    document.title = t("app.title");
    document.querySelector('meta[name="description"]')?.setAttribute("content", t("app.description"));
  }, [i18n.resolvedLanguage, t]);

  return (
    <main className="app-shell">
      <Topbar />
      <BuilderScene />
      <BrickPalette />
      <Inspector />
      <div className="scene-status"><span className="live-dot" /> {t("status.autosave")} <b>{t("status.brickCount", { count })}</b></div>
      <div className="scene-help"><span><Rotate3D size={15} /> {t("status.rotate")}</span><span><MousePointer2 size={15} /> {t("status.place")}</span><span><ZoomIn size={15} /> {t("status.zoom")}</span></div>
    </main>
  );
}
