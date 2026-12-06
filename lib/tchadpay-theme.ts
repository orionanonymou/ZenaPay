export type TchadPayScheme = "light" | "dark";

export const colors = {
  navy: "#0B1736",
  blue: "#1746A2",
  blueSoft: "#EAF0FF",
  orange: "#F4A340",
  orangeSoft: "#FFF2DD",
  bg: "#F6F8FC",
  text: "#0C1738",
  muted: "#6F7890",
  border: "#E4E8F0",
  white: "#FFFFFF",
  surface: "#FFFFFF",
  green: "#1E9E74",
  greenSoft: "#E2F5EE",
  red: "#D95252",
  redSoft: "#FDEAEA",
};

const light = { ...colors };
const dark = {
  navy: "#050B1E",
  blue: "#6D97FF",
  blueSoft: "#172A57",
  orange: "#F4A340",
  orangeSoft: "#4A351D",
  bg: "#080F21",
  text: "#F5F7FF",
  muted: "#A6B1CA",
  border: "#263453",
  white: "#FFFFFF",
  surface: "#121C35",
  green: "#55D0A1",
  greenSoft: "#123D32",
  red: "#FF8686",
  redSoft: "#4B252D",
};

export function setTchadPayScheme(scheme: TchadPayScheme) {
  Object.assign(colors, scheme === "dark" ? dark : light);
}
