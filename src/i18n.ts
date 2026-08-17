import i18n from "i18next";
import { initReactI18next } from "react-i18next";

export const LANGUAGE_STORAGE_KEY = "brick-studio-language";
export type AppLanguage = "en" | "zh-CN";

const resources = {
  en: {
    translation: {
      app: {
        title: "Brick Studio - Online Brick Builder",
        description: "Build stud-aligned brick creations in a 3D LDraw workspace.",
        canvas: "3D brick building canvas",
      },
      topbar: {
        editMode: "Edit mode",
        place: "Place",
        select: "Select",
        cancel: "Cancel",
        cancelTitle: "Cancel current action (Esc)",
        undo: "Undo",
        redo: "Redo",
        clear: "Clear canvas",
        export: "Export",
        save: "Save",
        language: "Language",
        english: "English",
        chinese: "简体中文",
      },
      palette: {
        library: "LDraw parts library",
        collapse: "Collapse parts library",
        searchPlaceholder: "Search by name or part number",
        searchLabel: "Search LDraw parts",
        categoryLabel: "LDraw part category",
        loading: "Loading the full catalog...",
        error: "Catalog failed to load. Check your connection and try again.",
        empty: "No matching parts.",
        loadMore: "Show {{count}} more",
        officialParts: "{{count}} official parts",
        fullCatalog: "Full official catalog",
        catalogVersion: "2026-07 · Models load on demand",
        categories: {
          featured: "Featured",
          all: "All LDraw",
          basic: "Basic bricks",
          building: "Building",
          vehicle: "Vehicles",
          technic: "Technic",
          minifig: "Minifigures",
          decorated: "Decorated",
          other: "Other",
        },
      },
      inspector: {
        properties: "Properties",
        brickSettings: "Brick settings",
        deselect: "Deselect",
        empty: "Set up the next brick, or switch to Select and choose a brick on the canvas.",
        color: "Color",
        direction: "Direction and level",
        rotate: "Rotate",
        raise: "Raise",
        lower: "Lower",
        delete: "Delete brick",
        brickCount: "Brick count",
        currentLevel: "Current level",
        restore: "Restore last save",
      },
      status: {
        autosave: "Autosave ready",
        brickCount_one: "{{count}} brick",
        brickCount_other: "{{count}} bricks",
        rotate: "Drag to rotate",
        place: "Click to place",
        zoom: "Scroll to zoom",
      },
      colors: {
        coral: "Coral red",
        yellow: "Sunflower yellow",
        blue: "Bay blue",
        green: "Pine green",
        orange: "Terracotta orange",
        ivory: "Ivory white",
        black: "Black",
        pink: "Berry pink",
      },
    },
  },
  "zh-CN": {
    translation: {
      app: {
        title: "Brick Studio - 在线积木创作",
        description: "在支持凸点对齐的三维 LDraw 工作区中搭建积木作品。",
        canvas: "三维积木拼搭画布",
      },
      topbar: {
        editMode: "编辑模式",
        place: "放置",
        select: "选择",
        cancel: "取消",
        cancelTitle: "取消当前操作（Esc）",
        undo: "撤销",
        redo: "重做",
        clear: "清空画布",
        export: "导出",
        save: "保存",
        language: "语言",
        english: "English",
        chinese: "简体中文",
      },
      palette: {
        library: "LDraw 零件库",
        collapse: "收起零件库",
        searchPlaceholder: "搜索名称或零件编号",
        searchLabel: "搜索 LDraw 零件",
        categoryLabel: "LDraw 零件分类",
        loading: "正在载入完整目录...",
        error: "目录载入失败，请检查网络后重试。",
        empty: "没有匹配的零件。",
        loadMore: "再显示 {{count}} 个",
        officialParts: "{{count}} 个官方零件",
        fullCatalog: "完整官方目录",
        catalogVersion: "2026-07 · 模型按需加载",
        categories: {
          featured: "精选常用",
          all: "全部 LDraw",
          basic: "基础积木",
          building: "建筑",
          vehicle: "车辆",
          technic: "机械",
          minifig: "人仔",
          decorated: "印刷装饰",
          other: "其他",
        },
      },
      inspector: {
        properties: "属性",
        brickSettings: "积木设置",
        deselect: "取消选择",
        empty: "设置下一块积木，或切换到选择模式后点选画布中的积木。",
        color: "颜色",
        direction: "方向与层级",
        rotate: "旋转",
        raise: "升高",
        lower: "降低",
        delete: "删除积木",
        brickCount: "积木数量",
        currentLevel: "当前层高",
        restore: "恢复上次保存",
      },
      status: {
        autosave: "自动保存已就绪",
        brickCount: "{{count}} 块",
        rotate: "拖拽旋转",
        place: "点击放置",
        zoom: "滚轮缩放",
      },
      colors: {
        coral: "珊瑚红",
        yellow: "向日黄",
        blue: "海湾蓝",
        green: "松针绿",
        orange: "陶土橙",
        ivory: "象牙白",
        black: "墨黑",
        pink: "莓果粉",
      },
    },
  },
} as const;

export function resolveStoredLanguage(value: string | null): AppLanguage {
  return value === "zh-CN" ? "zh-CN" : "en";
}

const initialLanguage = resolveStoredLanguage(localStorage.getItem(LANGUAGE_STORAGE_KEY));

void i18n.use(initReactI18next).init({
  resources,
  lng: initialLanguage,
  fallbackLng: "en",
  interpolation: { escapeValue: false },
});

export async function changeLanguage(language: AppLanguage) {
  localStorage.setItem(LANGUAGE_STORAGE_KEY, language);
  await i18n.changeLanguage(language);
}

export default i18n;
