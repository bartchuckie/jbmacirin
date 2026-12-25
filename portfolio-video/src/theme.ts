import { loadFont } from "@remotion/fonts";
import { staticFile } from "remotion";

// Same fonts and neutral palette as the portfolio site (see ../DESIGN.md).
loadFont({ family: "Doto", url: staticFile("fonts/doto-latin.woff2"), weight: "700 900" });
loadFont({ family: "Geist", url: staticFile("fonts/geist-latin.woff2"), weight: "100 900" });

export const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
