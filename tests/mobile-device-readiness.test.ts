import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const appConfig = readFileSync(new URL("../app.config.ts", import.meta.url), "utf8");
const kyc = readFileSync(new URL("../app/kyc.tsx", import.meta.url), "utf8");
const profile = readFileSync(new URL("../app/(tabs)/profile.tsx", import.meta.url), "utf8");
const notifications = readFileSync(new URL("../lib/notifications.ts", import.meta.url), "utf8");
const layout = readFileSync(new URL("../app/_layout.tsx", import.meta.url), "utf8");
const home = readFileSync(new URL("../app/(tabs)/index.tsx", import.meta.url), "utf8");
const cards = readFileSync(new URL("../app/(tabs)/cards.tsx", import.meta.url), "utf8");
const history = readFileSync(new URL("../app/(tabs)/history.tsx", import.meta.url), "utf8");

describe("préparation mobile caméra, interface, notifications et stabilité", () => {
  it("déclare les permissions natives caméra, photos et notifications", () => {
    expect(appConfig).toContain('"expo-notifications"');
    expect(appConfig).toContain("cameraPermission:");
    expect(appConfig).toContain("photosPermission:");
    expect(appConfig).toContain('"POST_NOTIFICATIONS"');
    expect(appConfig).toContain("ZenaPay utilise l’appareil photo");
  });

  it("gère les refus et exceptions de caméra sans faire tomber l’écran KYC", () => {
    expect(kyc).toContain("requestCameraPermissionsAsync");
    expect(kyc).toContain("launchCameraAsync");
    expect(kyc).toContain("Caméra indisponible");
    expect(kyc).toContain("catch");
    expect(kyc).not.toContain("launchImageLibraryAsync");
  });

  it("demande réellement la permission système pour activer les notifications", () => {
    expect(notifications).toContain("getPermissionsAsync");
    expect(notifications).toContain("requestPermissionsAsync");
    expect(profile).toContain("requestNotificationPermission");
    expect(profile).toContain("Notifications désactivées");
  });

  it("ne prétend pas que les notifications push serveur sont déjà raccordées", () => {
    const serverNotifications = readFileSync(new URL("../server/kyc-notifications.ts", import.meta.url), "utf8");
    expect(serverNotifications).toContain("TODO: FCM/APNs");
    expect(serverNotifications).toContain('push: "pending"');
  });

  it("utilise des conteneurs scrollables et des contraintes flexibles sur les écrans principaux", () => {
    for (const screen of [home, cards, history]) {
      expect(screen).toContain("ScrollView");
      expect(screen).toContain("minWidth: 0");
    }
    expect(home).toContain("numberOfLines");
    expect(history).toContain("numberOfLines");
  });

  it("conserve les mécanismes de stabilité réseau et d’état de chargement", () => {
    expect(layout).toContain("retry: 1");
    expect(cards).toContain("retry: false");
    expect(cards).toContain("isPending");
    expect(history).toContain("isLoading");
    expect(history).toContain("Aucune recharge persistée");
  });
});
