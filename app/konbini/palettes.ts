import { ref } from "vue";

export type PaletteRole = "BG" | "BLUE" | "BLUE_DEEP" | "YELLOW" | "RED" | "LIME";

export type Palette = {
  id: string;
  name: string;
  BG: string;
  BLUE: string;
  BLUE_DEEP: string;
  YELLOW: string;
  RED: string;
  LIME: string;
};

/** Date tops, arrows, and the marquee ink stay put. The marquee ground stays white. */
export const INK = {
  BLACK: "#0A0A0A",
  WHITE: "#FFFFFF",
} as const;

export const paletteList = ref<Palette[]>([
  {
    id: "original",
    name: "Original",
    BG: "#1FAC78",
    BLUE: "#1E32C7",
    BLUE_DEEP: "#1628A8",
    YELLOW: "#FFC801",
    RED: "#FB1E15",
    LIME: "#3DCF6A",
  },
  {
    id: "soda",
    name: "復古汽水",
    BG: "#70C6C0",
    BLUE: "#253E80",
    BLUE_DEEP: "#192C61",
    YELLOW: "#FFD978",
    RED: "#B52D42",
    LIME: "#236D60",
  },
  {
    id: "vinyl",
    name: "70s 唱片行",
    BG: "#C58150",
    BLUE: "#244747",
    BLUE_DEEP: "#182F31",
    YELLOW: "#F4D07A",
    RED: "#972E25",
    LIME: "#626B32",
  },
  {
    id: "cinema",
    name: "怪奇電影院",
    BG: "#442450",
    BLUE: "#280F42",
    BLUE_DEEP: "#1B0B2E",
    YELLOW: "#E2F36A",
    RED: "#AF2156",
    LIME: "#006859",
  },
  {
    id: "park",
    name: "古董遊樂園",
    BG: "#E6A5B2",
    BLUE: "#203F91",
    BLUE_DEEP: "#182D68",
    YELLOW: "#FFE4A0",
    RED: "#A92D34",
    LIME: "#326C62",
  },
  {
    id: "press",
    name: "午夜印刷廠",
    BG: "#17262E",
    BLUE: "#245D82",
    BLUE_DEEP: "#153C58",
    YELLOW: "#F9BC45",
    RED: "#981951",
    LIME: "#247064",
  },
]);

export const activePalette = ref<Palette>(paletteList.value.find((item) => item.id === "cinema")!);

const listeners = new Set<() => void>();

export const subscribePalette = (listener: () => void) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};

export const setActivePalette = (palette: Palette) => {
  activePalette.value = palette;
  for (const listener of listeners) listener();
};

export const resolveColor = (token: string) => {
  if (token === "BLACK" || token === "WHITE") return INK[token];
  const palette = activePalette.value;
  if (token === "BG" || token === "BLUE" || token === "BLUE_DEEP" || token === "YELLOW" || token === "RED" || token === "LIME") {
    return palette[token];
  }
  return token;
};

const HEX = /^#([0-9a-fA-F]{6})$/;
const ROLES: PaletteRole[] = ["BG", "BLUE", "BLUE_DEEP", "YELLOW", "RED", "LIME"];

export const paletteFromJson = (raw: string): Palette => {
  let data: unknown;
  try {
    data = JSON.parse(raw);
  } catch {
    throw new Error("JSON 格式不對");
  }
  if (!data || typeof data !== "object" || Array.isArray(data)) throw new Error("需要一份色票物件");
  const record = data as Record<string, unknown>;
  const name = typeof record.name === "string" && record.name.trim() ? record.name.trim() : "自訂";
  const palette = { id: "custom", name } as Palette;
  for (const role of ROLES) {
    const value = record[role];
    if (typeof value !== "string" || !HEX.test(value.trim())) throw new Error(`${role} 需要 #RRGGBB`);
    palette[role] = value.trim().toUpperCase();
  }
  return palette;
};

export const applyJsonPalette = (raw: string) => {
  const palette = paletteFromJson(raw);
  const index = paletteList.value.findIndex((item) => item.id === "custom");
  if (index >= 0) paletteList.value.splice(index, 1, palette);
  else paletteList.value.push(palette);
  setActivePalette(palette);
};
