export type ModuleShape = "square" | "rounded" | "circle";
export type EcLevel = "L" | "M" | "Q" | "H";
export interface QrArtSettings {
  size: number;               // output px
  darkColor: string;
  lightColor: string;
  errorCorrection: EcLevel;
  moduleShape: ModuleShape;
  quietZone: number;          // modules, >= 4 recommended
  artworkStrength: number;    // 0..1  how many data modules may be influenced by the image
  contrast: number;           // 0.5..2
  brightness: number;         // -1..1
  underlayOpacity: number;    // 0..0.5 artwork visible behind light modules
}
export const DEFAULT_SETTINGS: QrArtSettings = {
  size: 1024, darkColor: "#1e1b4b", lightColor: "#ffffff", errorCorrection: "H",
  moduleShape: "rounded", quietZone: 4, artworkStrength: 0.5, contrast: 1,
  brightness: 0, underlayOpacity: 0.15,
};
