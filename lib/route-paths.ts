import { Platform } from "react-native";

/** Web separates the public site at / from the signed-in app at /app; native keeps /(tabs). */
export const appHomeRoute = Platform.OS === "web" ? "/app" : "/(tabs)";
