import AsyncStorage from "@react-native-async-storage/async-storage";
import { createContext, useContext, useEffect, useMemo, useState } from "react";

import { trpc } from "@/lib/trpc";

export type KycStatus = "pending" | "approved" | "rejected";
export type KycDocumentType = "cni" | "passport" | "driving_license";
export type KycSubmission = { id?: number; status: KycStatus; kycTier?: "unverified" | "standard" | "advanced"; documentType: KycDocumentType; idDocumentUri: string; idDocumentBackUri?: string; selfieUri: string; advancedIdDocumentUri?: string; advancedSelfieHoldingUri?: string; idDocumentKey?: string; idDocumentBackKey?: string; selfieKey?: string; advancedIdDocumentKey?: string; advancedSelfieHoldingKey?: string; rejectionReason?: string; submittedAt?: string; reviewedAt?: string; firstName?: string; lastName?: string; gender?: "female" | "male" | "other"; dateOfBirth?: string; placeOfBirth?: string; profession?: string; maritalStatus?: "single" | "married" | "divorced" | "widowed"; contactEmail?: string; addressCity?: string; addressNeighborhood?: string; addressStreet?: string; idIssuedAt?: string; idNumber?: string; idIssuedBy?: string };
const KEY = "tchadpay.kyc";
const KycContext = createContext<{ submission: KycSubmission | null; source: "server" | "demo"; submit: (input: Omit<KycSubmission, "status" | "submittedAt">) => Promise<void>; submitAdvanced: (input: { idDocumentUri: string; selfieHoldingUri: string }) => Promise<void>; review: (status: Extract<KycStatus, "approved" | "rejected">, reason?: string) => Promise<void> } | null>(null);

async function toDataUrl(uri: string) {
  const response = await fetch(uri);
  const blob = await response.blob();
  const contentType = blob.type === "image/png" || blob.type === "image/webp" ? blob.type : "image/jpeg";
  const dataUrl = await new Promise<string>((resolve, reject) => { const reader = new FileReader(); reader.onload = () => resolve(String(reader.result)); reader.onerror = () => reject(reader.error ?? new Error("Impossible de lire l’image")); reader.readAsDataURL(blob); });
  return { base64: dataUrl.replace(/^data:[^;]+;base64,/, ""), contentType: contentType as "image/jpeg" | "image/png" | "image/webp" };
}

export function KycProvider({ children }: { children: React.ReactNode }) {
  const [localSubmission, setLocalSubmission] = useState<KycSubmission | null>(null);
  const remote = trpc.kyc.me.useQuery(undefined, { retry: false, staleTime: 30_000 });
  const upload = trpc.kyc.uploadDocument.useMutation();
  const uploadAdvanced = trpc.kyc.uploadAdvancedDocument.useMutation();
  const submitRemote = trpc.kyc.submit.useMutation();
  const submitAdvancedRemote = trpc.kyc.submitAdvanced.useMutation();
  const allowPreviewFallback = process.env.NODE_ENV !== "production";
  useEffect(() => { if (!allowPreviewFallback) return; AsyncStorage.getItem(KEY).then((value) => { if (value) setLocalSubmission(JSON.parse(value) as KycSubmission); }).catch(() => undefined); }, [allowPreviewFallback]);
  const persistLocal = async (next: KycSubmission) => { setLocalSubmission(next); if (allowPreviewFallback) await AsyncStorage.setItem(KEY, JSON.stringify(next)); };
  const submit = async (input: Omit<KycSubmission, "status" | "submittedAt">) => {
    if (remote.error?.data?.code !== "UNAUTHORIZED" || !allowPreviewFallback) {
      const [id, idBack, selfie] = await Promise.all([toDataUrl(input.idDocumentUri), input.idDocumentBackUri ? toDataUrl(input.idDocumentBackUri) : Promise.resolve(null), toDataUrl(input.selfieUri)]);
      const [idUpload, idBackUpload, selfieUpload] = await Promise.all([
        upload.mutateAsync({ kind: "id", contentBase64: id.base64, contentType: id.contentType }),
        idBack ? upload.mutateAsync({ kind: "id_back", contentBase64: idBack.base64, contentType: idBack.contentType }) : Promise.resolve(null),
        upload.mutateAsync({ kind: "selfie", contentBase64: selfie.base64, contentType: selfie.contentType }),
      ]);
      await submitRemote.mutateAsync({ documentType: input.documentType, idDocumentKey: idUpload.key, idDocumentBackKey: idBackUpload?.key, selfieKey: selfieUpload.key, idDocumentSha256: idUpload.sha256, idDocumentBackSha256: idBackUpload?.sha256, selfieSha256: selfieUpload.sha256, firstName: input.firstName!, lastName: input.lastName!, gender: input.gender!, dateOfBirth: input.dateOfBirth!, placeOfBirth: input.placeOfBirth!, profession: input.profession!, maritalStatus: input.maritalStatus!, contactEmail: input.contactEmail!, addressCity: input.addressCity!, addressNeighborhood: input.addressNeighborhood!, addressStreet: input.addressStreet!, idIssuedAt: input.idIssuedAt!, idNumber: input.idNumber!, idIssuedBy: input.idIssuedBy! });
      await remote.refetch();
      return;
    }
    // Preview sans session uniquement : le serveur demeure l’autorité en production.
    await persistLocal({ ...input, status: "pending", submittedAt: new Date().toISOString(), rejectionReason: undefined });
  };
  const submitAdvanced = async (input: { idDocumentUri: string; selfieHoldingUri: string }) => {
    if (remote.error?.data?.code === "UNAUTHORIZED" && allowPreviewFallback) {
      await persistLocal({ ...(localSubmission ?? { documentType: "cni", idDocumentUri: "", selfieUri: "" }), ...input, advancedSelfieHoldingUri: input.selfieHoldingUri, status: "pending", submittedAt: new Date().toISOString(), kycTier: "standard" });
      return;
    }
    const [id, selfieHolding] = await Promise.all([toDataUrl(input.idDocumentUri), toDataUrl(input.selfieHoldingUri)]);
    const [idUpload, selfieUpload] = await Promise.all([
      uploadAdvanced.mutateAsync({ kind: "id", contentBase64: id.base64, contentType: id.contentType }),
      uploadAdvanced.mutateAsync({ kind: "selfie_holding", contentBase64: selfieHolding.base64, contentType: selfieHolding.contentType }),
    ]);
    await submitAdvancedRemote.mutateAsync({ idDocumentKey: idUpload.key, selfieHoldingKey: selfieUpload.key, idDocumentSha256: idUpload.sha256, selfieHoldingSha256: selfieUpload.sha256 });
    await remote.refetch();
  };
  const review = async (status: Extract<KycStatus, "approved" | "rejected">, reason?: string) => { if (localSubmission) await persistLocal({ ...localSubmission, status, rejectionReason: status === "rejected" ? reason : undefined, reviewedAt: new Date().toISOString() }); };
  const remoteSubmission = remote.data && "documentType" in remote.data ? remote.data : null;
  const submission = remoteSubmission ? { id: remoteSubmission.id, status: remoteSubmission.status, kycTier: remoteSubmission.kycTier ?? "unverified", documentType: remoteSubmission.documentType, idDocumentUri: "", selfieUri: "", advancedIdDocumentUri: "", advancedSelfieHoldingUri: "", idDocumentKey: remoteSubmission.idDocumentKey, selfieKey: remoteSubmission.selfieKey, advancedIdDocumentKey: remoteSubmission.advancedIdDocumentKey, advancedSelfieHoldingKey: remoteSubmission.advancedSelfieHoldingKey, rejectionReason: remoteSubmission.rejectionReason ?? undefined, submittedAt: remoteSubmission.submittedAt ? new Date(remoteSubmission.submittedAt).toISOString() : undefined, reviewedAt: remoteSubmission.reviewedAt ? new Date(remoteSubmission.reviewedAt).toISOString() : undefined } : localSubmission;
  const value = useMemo(() => ({ submission, source: remote.data ? "server" as const : "demo" as const, submit, submitAdvanced, review }), [submission, remote.data]);
  return <KycContext.Provider value={value}>{children}</KycContext.Provider>;
}
export function useKyc() { const value = useContext(KycContext); if (!value) throw new Error("useKyc must be used inside KycProvider"); return value; }
