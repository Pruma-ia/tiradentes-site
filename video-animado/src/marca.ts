import { Easing } from "remotion";
import { loadFont as outfit } from "@remotion/google-fonts/Outfit";
import { loadFont as rubik } from "@remotion/google-fonts/Rubik";

// Cores e fontes do site (assets/css/style.css :root e README, tabela Design).
export const VERMELHO = "#E02826";
export const PRETO = "#0B0B0C";
export const BRANCO = "#FFFFFF";
export const AZULEJO = "#EDEDED";
export const CHAO = "#D9D9D9";
export const TRACO = "#1A1A1A";
export const CINZA_TEXTO = "#3A3A3A";
export const PELE = ["#C98B5E", "#8D5A3B", "#E8B48F"];
export const ZAP = "#25D366";
export const ZAP_BALAO = "#DCF8C6";

export const { fontFamily: TITULO } = outfit("normal", { weights: ["600", "800"], subsets: ["latin"] });
export const { fontFamily: TEXTO } = rubik("normal", { weights: ["400", "500"], subsets: ["latin"] });

export const SAI_RAPIDO = Easing.bezier(0.16, 1, 0.3, 1);
export const FPS = 30;
