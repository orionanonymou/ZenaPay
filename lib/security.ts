import AsyncStorage from "@react-native-async-storage/async-storage";
import * as LocalAuthentication from "expo-local-authentication";
import * as SecureStore from "expo-secure-store";
import { Platform } from "react-native";

const PIN_KEY = "tchadpay.pin";
const BIOMETRIC_KEY = "tchadpay.biometric";

async function setValue(key: string, value: string) {
  if (Platform.OS === "web") return AsyncStorage.setItem(key, value);
  return SecureStore.setItemAsync(key, value, { keychainAccessible: SecureStore.WHEN_UNLOCKED_THIS_DEVICE_ONLY });
}
async function getValue(key: string) {
  if (Platform.OS === "web") return AsyncStorage.getItem(key);
  return SecureStore.getItemAsync(key);
}

export async function savePin(pin: string) {
  if (!/^\d{4}$/.test(pin)) throw new Error("Le PIN doit contenir 4 chiffres.");
  await setValue(PIN_KEY, pin);
}
export async function hasPin() { return Boolean(await getValue(PIN_KEY)); }
export async function verifyPin(pin: string) { return (await getValue(PIN_KEY)) === pin; }
export async function getStoredPin() { return getValue(PIN_KEY); }
export async function setBiometricEnabled(enabled: boolean) { await setValue(BIOMETRIC_KEY, enabled ? "1" : "0"); }
export async function isBiometricEnabled() { return (await getValue(BIOMETRIC_KEY)) === "1"; }
export async function getBiometricSupport() {
  if (Platform.OS === "web") return { supported: false, enrolled: false, label: "Disponible sur votre appareil mobile" };
  const [hardware, enrolled] = await Promise.all([LocalAuthentication.hasHardwareAsync(), LocalAuthentication.isEnrolledAsync()]);
  return { supported: hardware, enrolled, label: hardware && enrolled ? "Biométrie prête" : "Configurez Face ID ou l’empreinte dans votre appareil" };
}
export async function authenticateBiometric() {
  if (Platform.OS === "web") return { success: false, error: "web" };
  return LocalAuthentication.authenticateAsync({ promptMessage: "Déverrouiller TchadPay", cancelLabel: "Annuler", disableDeviceFallback: false });
}
