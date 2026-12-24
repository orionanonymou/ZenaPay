import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const layout = readFileSync(new URL("../app/_layout.tsx", import.meta.url), "utf8");
const security = readFileSync(new URL("../lib/security.ts", import.meta.url), "utf8");
const securityScreen = readFileSync(new URL("../app/security.tsx", import.meta.url), "utf8");
const login = readFileSync(new URL("../app/auth/login.tsx", import.meta.url), "utf8");
const kycScreen = readFileSync(new URL("../app/kyc.tsx", import.meta.url), "utf8");
const kycState = readFileSync(new URL("../lib/kyc-state.tsx", import.meta.url), "utf8");
const routers = readFileSync(new URL("../server/routers.ts", import.meta.url), "utf8");

describe("contrats mobiles langue, sécurité et KYC", () => {
  it("applique la direction RTL et les attributs de langue au niveau racine", () => {
    expect(layout).toContain('document.documentElement.dir = rtl ? "rtl" : "ltr"');
    expect(layout).toContain('document.documentElement.lang = rtl ? "ar" : "fr"');
    expect(layout).toContain('direction: rtl ? "rtl" : "ltr"');
  });

  it("ne conserve pas de libellé biométrique français dans le module natif", () => {
    expect(security).toContain('status: "mobile"');
    expect(security).toContain('status: hardware && enrolled ? "ready" as const : "setup" as const');
    expect(security).not.toContain('label: "Biométrie prête"');
    expect(securityScreen).toContain("البيانات الحيوية جاهزة");
    expect(securityScreen).toContain("قم بإعداد Face ID أو بصمة الإصبع على جهازك");
  });

  it("conserve le PIN à six chiffres et l’authentification biométrique locale", () => {
    expect(security).toContain("/^\\d{6}$/");
    expect(security).toContain("WHEN_UNLOCKED_THIS_DEVICE_ONLY");
    expect(security).toContain("LocalAuthentication.authenticateAsync");
    expect(login).toContain("pin.length !== 6");
    expect(login).toContain("isBiometricEnabled()");
  });

  it("ne traite pas la biométrie comme une preuve serveur step-up", () => {
    expect(routers).toContain('method: "pin"');
    expect(routers).not.toContain('method: z.enum(["pin", "biometric"])');
  });

  it("impose la caméra et interdit la galerie pour les justificatifs KYC", () => {
    expect(kycScreen).toContain("requestCameraPermissionsAsync");
    expect(kycScreen).toContain("launchCameraAsync");
    expect(kycScreen).not.toContain("launchImageLibraryAsync");
    expect(kycScreen).toContain("Aucune image de la galerie n’est acceptée pour le KYC");
  });

  it("couvre les quatre étapes KYC et les documents obligatoires", () => {
    expect(kycScreen).toContain("Données personnelles");
    expect(kycScreen).toContain("Adresse");
    expect(kycScreen).toContain("Données de la pièce");
    expect(kycScreen).toContain("Photos prises avec la caméra");
    expect(kycScreen).toContain("idDocumentBackUri");
    expect(kycScreen).toContain("selfieUri");
    expect(kycScreen).toContain("Informations manquantes");
    expect(kycState).toContain('status: "pending"');
    expect(kycState).toContain("rejectionReason");
  });

  it("bloque création et recharge de carte sans KYC vérifié", () => {
    expect(routers).toContain('message: "KYC_VERIFIED_REQUIRED"');
    expect(routers).toContain("getLatestKyc(ctx.user.id)");
    expect(routers).toContain('getUserKycTier(ctx.user.id)) !== "verified"');
  });
});
