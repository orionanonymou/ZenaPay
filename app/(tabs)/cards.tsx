import { Ionicons } from "@expo/vector-icons";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useEffect, useMemo, useState } from "react";
import { Alert, Modal, ScrollView, Text, TextInput, View } from "react-native";

import { MotionPressable, AppHeader, CardPreview, colors, Pill, PrimaryButton, SecondaryButton, SectionTitle, StaggeredEntrance, styles } from "@/components/tchadpay-ui";
import { formatCfa, type CardType, type VirtualCard } from "@/lib/tchadpay-data";
import { authenticateBiometric, getStoredPin, hasPin, isBiometricEnabled } from "@/lib/security";
import { useKyc } from "@/lib/kyc-state";
import { trpc } from "@/lib/trpc";
import { ScreenContainer } from "@/components/screen-container";
import { isKycVerified, kycTierLabel, useLanguage, useT } from "@/lib/app-preferences";

type CardsView = "list" | "choose" | "summary" | "details" | "recharge" | "recharge-pending" | "recharge-success" | "created";
type SensitiveAction = "create_card" | "top_up" | "reveal_card";

const emptyCard: VirtualCard = { id: "", type: "Standard", last4: "----", balance: 0, expiry: "--/--", status: "active", holder: "ZENAPAY CLIENT" };

export default function CardsScreen() {
  const params = useLocalSearchParams<{ action?: string }>();
  const router = useRouter();
  const { submission } = useKyc();
  const { language } = useLanguage();
  const t = useT();
  const requestedView: CardsView = params.action === "choose" ? "choose" : params.action === "recharge" ? "recharge" : "list";
  const [view, setView] = useState<CardsView>(params.action === "choose" ? "choose" : params.action === "recharge" ? "recharge" : "list");
  const [selectedType, setSelectedType] = useState<CardType>("Standard");
  const [operator, setOperator] = useState<"Airtel Money" | "Moov Money">("Airtel Money");
  const [amount, setAmount] = useState("25000");
  const cardsQuery = trpc.cards.list.useQuery(undefined, { retry: false, staleTime: 15_000 });
  const plansQuery = trpc.cardPlans.list.useQuery(undefined, { retry: false, staleTime: 60_000 });
  const selectedPlan = plansQuery.data?.find((plan) => plan.product === selectedType);
  const [createdCards, setCreatedCards] = useState<VirtualCard[]>([]);
  const [selectedCardId, setSelectedCardId] = useState("");
  const cards = useMemo(() => cardsQuery.data?.map(mapPersistedCard) ?? createdCards, [cardsQuery.data, createdCards]);
  const card = cards.find((item) => item.id === selectedCardId) ?? cards[0] ?? emptyCard;
  const cardTransactions = trpc.cards.transactions.useQuery(card.id ? { virtualCardId: Number(card.id) } : undefined, { enabled: Boolean(card.id), retry: false, staleTime: 10_000 });
  const updateCard = (updater: (current: VirtualCard) => VirtualCard) => setCreatedCards((current) => current.map((item) => item.id === selectedCardId ? updater(item) : item));
  const [revealed, setRevealed] = useState(false);
  const [pinPromptVisible, setPinPromptVisible] = useState(false);
  const [pinValue, setPinValue] = useState("");
  const activeView = view === "list" && requestedView !== "list" ? requestedView : view;
  const [seconds, setSeconds] = useState(30);
  const createCard = trpc.cards.create.useMutation({ onSuccess: (created) => { const mapped = mapPersistedCard(created); setCreatedCards((current) => [...current.filter((item) => item.id !== mapped.id), mapped]); setSelectedCardId(mapped.id); setView("created"); void cardsQuery.refetch(); }, onError: (error) => Alert.alert(t("Création impossible", "تعذر إنشاء البطاقة"), error.message) });
  const topUp = trpc.cards.topUp.useMutation({ onSuccess: () => { setView("recharge-success"); void cardsQuery.refetch(); }, onError: (error) => { setView("recharge"); Alert.alert(t("Recharge impossible", "تعذر الشحن"), error.message); } });
  const setCardStatus = trpc.cards.setStatus.useMutation({ onSuccess: () => { void cardsQuery.refetch(); }, onError: (error) => Alert.alert(t("Modification impossible", "تعذر التعديل"), error.message) });
  const stepUp = trpc.security.stepUp.useMutation();
  const [pendingStepUp, setPendingStepUp] = useState<SensitiveAction | null>(null);

  useEffect(() => {
    if (!revealed) return;
    const timer = setInterval(() => setSeconds((current) => current > 0 ? current - 1 : 0), 1000);
    return () => clearInterval(timer);
  }, [revealed]);

  const numericAmount = Math.max(0, Number(amount.replace(/\D/g, "")) || 0);
  const fee = Math.round(numericAmount * 0.03);
  const total = numericAmount + fee;
  const finishSensitiveAction = (action: SensitiveAction, token: string) => {
    if (action === "reveal_card") { setPinPromptVisible(false); setSeconds(30); setRevealed(true); return; }
    if (action === "create_card") { createCard.mutate({ type: selectedType, idempotencyKey: `mobile-card-${Date.now()}-${selectedType}`, stepUpToken: token }); return; }
    if (!card.providerCardId) { Alert.alert(t("Carte indisponible", "البطاقة غير متاحة"), t("Cette carte ne peut pas encore être rechargée.", "لا يمكن شحن هذه البطاقة بعد.")); return; }
    topUp.mutate({ providerCardId: card.providerCardId, amountXaf: numericAmount, operator, idempotencyKey: `mobile-topup-${card.id}-${Date.now()}`, stepUpToken: token });
  };
  const requestSensitiveAction = async (action: SensitiveAction) => {
    if (await isBiometricEnabled()) {
      const result = await authenticateBiometric();
      const localPin = result.success ? await getStoredPin() : null;
      if (result.success && localPin) {
        try { const issued = await stepUp.mutateAsync({ action, pin: localPin, method: "biometric" }); finishSensitiveAction(action, issued.token); return; }
        catch { Alert.alert(t("Authentification refusée", "تم رفض المصادقة"), t("Utilisez votre code PIN pour continuer.", "استخدم رمز PIN للمتابعة.")); }
      }
    }
    if (!(await hasPin())) { Alert.alert(t("Code PIN requis", "رمز PIN مطلوب"), t("Configurez d’abord votre code PIN dans Sécurité pour continuer.", "قم بإعداد رمز PIN أولاً من قسم الأمان للمتابعة.")); router.push("/security"); return; }
    setPendingStepUp(action); setPinValue(""); setPinPromptVisible(true);
  };
  const revealSensitive = async () => { setRevealed(false); await requestSensitiveAction("reveal_card"); };
  const toggleCardStatus = () => { if (!card.id) return; setCardStatus.mutate({ cardId: Number(card.id), status: card.status === "active" ? "frozen" : "active" }); };
  const confirmPin = async () => {
    if (!pendingStepUp) return;
    try { const issued = await stepUp.mutateAsync({ action: pendingStepUp, pin: pinValue, method: "pin" }); setPendingStepUp(null); finishSensitiveAction(pendingStepUp, issued.token); }
    catch (error) { Alert.alert(t("Code PIN incorrect", "رمز PIN غير صحيح"), error instanceof Error ? error.message : t("Veuillez réessayer.", "يرجى المحاولة مرة أخرى.")); setPinValue(""); }
  };
  const openCardAndReveal = (id: string) => { setSelectedCardId(id); setView("details"); void revealSensitive(); };
  const renderKycGuard = () => <View style={{ backgroundColor: colors.surface, borderRadius: 20, padding: 21, borderWidth: 1, borderColor: colors.border, alignItems: "center" }}><View style={{ width: 58, height: 58, borderRadius: 20, backgroundColor: submission?.status === "rejected" ? colors.redSoft : colors.orangeSoft, alignItems: "center", justifyContent: "center" }}><Ionicons name={submission?.status === "rejected" ? "alert-circle" : "shield-checkmark"} size={29} color={submission?.status === "rejected" ? colors.red : colors.orange} /></View><Text style={{ color: colors.text, fontSize: 19, fontWeight: "900", textAlign: "center", marginTop: 15 }}>{submission?.status === "rejected" ? "Votre KYC doit être resoumis" : "Validation KYC obligatoire"}</Text><Text style={{ color: colors.muted, fontSize: 13, lineHeight: 20, textAlign: "center", marginTop: 8 }}>{submission?.status === "pending" ? "Votre dossier est en cours de vérification manuelle. La création et la recharge seront disponibles après validation." : submission?.status === "rejected" ? submission.rejectionReason || "Vérifiez vos documents et envoyez-les à nouveau." : "Complétez votre vérification d’identité avant de créer ou recharger une carte."}</Text><View style={{ width: "100%", marginTop: 19 }}><PrimaryButton icon="shield-checkmark-outline" onPress={() => router.push("/kyc")}>{submission?.status === "pending" ? "Voir le statut KYC" : "Compléter mon KYC"}</PrimaryButton></View></View>;

  const header = useMemo(() => {
    if (activeView === "list") return { title: t("Mes cartes", "بطاقاتي"), subtitle: t("Gérez vos cartes virtuelles", "إدارة بطاقاتك الافتراضية") };
    if (activeView === "choose") return { title: t("Créer une carte", "إنشاء بطاقة"), subtitle: t("Choisissez la formule qui vous convient", "اختر العرض المناسب لك") };
    if (activeView === "summary") return { title: t("Récapitulatif", "الملخص"), subtitle: t("Vérifiez avant de continuer", "تحقق قبل المتابعة") };
    if (activeView === "details") return { title: t("Détails de la carte", "تفاصيل البطاقة"), subtitle: `${t("Carte virtuelle", "بطاقة افتراضية")} •••• ${card.last4}` };
    if (activeView === "recharge" || activeView === "recharge-pending" || activeView === "recharge-success") return { title: t("Recharger la carte", "شحن البطاقة"), subtitle: "Airtel Money ou Moov Money" };
    return { title: t("Carte créée", "تم إنشاء البطاقة"), subtitle: t("Votre carte est prête", "بطاقتك جاهزة") };
  }, [activeView, card.last4]);

  const renderList = () => (
    <>
      <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: 10 }}><Text style={{ color: colors.muted, fontSize: 12 }}>{t("Vos cartes virtuelles", "بطاقاتك الافتراضية")}</Text><Pill tone={isKycVerified(submission?.kycTier) ? "green" : "red"}>{isKycVerified(submission?.kycTier) ? "✓ " : "! "}{kycTierLabel(submission?.kycTier, language)}</Pill></View>{cards.length === 0 ? <View style={{ backgroundColor: colors.surface, borderRadius: 18, padding: 20, borderWidth: 1, borderColor: colors.border, alignItems: "center" }}><Ionicons name="card-outline" size={34} color={colors.muted} /><Text style={{ color: colors.text, fontSize: 16, fontWeight: "900", marginTop: 10 }}>{t("Aucune carte persistée", "لا توجد بطاقات محفوظة")}</Text><Text style={{ color: colors.muted, fontSize: 12, textAlign: "center", marginTop: 6 }}>{t("Créez votre première carte après validation de votre KYC.", "أنشئ بطاقتك الأولى بعد التحقق من هويتك.")}</Text></View> : <View style={{ gap: 12 }}>{cards.map((item) => <CardPreview key={item.id} card={item} onPress={() => { setSelectedCardId(item.id); setView("details"); }} onReveal={() => openCardAndReveal(item.id)} />)}</View>}
      <View style={{ flexDirection: "row", gap: 10, marginTop: 16 }}>
        <View style={{ flex: 1, backgroundColor: colors.surface, borderRadius: 17, padding: 15, borderWidth: 1, borderColor: colors.border }}><Text style={{ color: colors.muted, fontSize: 11 }}>{t("Solde disponible", "الرصيد المتاح")}</Text><Text style={{ color: colors.text, fontSize: 18, fontWeight: "900", marginTop: 5 }}>{formatCfa(card.balance)}</Text></View>
        <View style={{ flex: 1, backgroundColor: colors.surface, borderRadius: 17, padding: 15, borderWidth: 1, borderColor: colors.border }}><Text style={{ color: colors.muted, fontSize: 11 }}>{t("Statut", "الحالة")}</Text><View style={{ flexDirection: "row", alignItems: "center", gap: 6, marginTop: 8 }}><View style={{ width: 7, height: 7, borderRadius: 4, backgroundColor: card.status === "active" ? colors.green : colors.red }} /><Text style={{ color: colors.text, fontSize: 14, fontWeight: "800" }}>{card.status === "active" ? t("Active", "نشطة") : t("Gelée", "مجمدة")}</Text></View></View>
      </View>
      <View style={{ marginTop: 26 }}><SectionTitle title={t("Actions", "الإجراءات")} /><View style={{ backgroundColor: colors.surface, borderRadius: 18, paddingHorizontal: 15, borderWidth: 1, borderColor: colors.border }}><MenuAction icon="add-circle-outline" title={t("Recharger ma carte", "شحن بطاقتي")} subtitle={t("Frais transparents de 3 %", "رسوم واضحة بنسبة 3٪")} onPress={() => setView("recharge")} /><MenuAction icon={card.status === "active" ? "snow-outline" : "sunny-outline"} title={card.status === "active" ? t("Geler la carte", "تجميد البطاقة") : t("Dégeler la carte", "إلغاء تجميد البطاقة")} subtitle={card.status === "active" ? t("Bloquer temporairement les paiements", "حظر المدفوعات مؤقتاً") : t("Réactiver les paiements", "إعادة تفعيل المدفوعات")} onPress={toggleCardStatus} /><MenuAction icon="eye-outline" title={t("Voir les informations sécurisées", "عرض المعلومات الآمنة")} subtitle={t("Numéro complet et CVV temporairement", "الرقم الكامل وCVV مؤقتاً")} onPress={() => { setRevealed(false); setView("details"); }} last /></View></View>
      <View style={{ marginTop: 24 }}><SecondaryButton icon="add" onPress={() => { setSelectedType("Standard"); setView("choose"); }}>{t("Créer une autre carte", "إنشاء بطاقة أخرى")}</SecondaryButton></View>
    </>
  );

  const renderChoose = () => (
    <>
      <Text style={{ color: colors.text, fontSize: 15, lineHeight: 22, marginBottom: 18 }}>Choisissez une offre ZenaPay active. Les frais et plafonds sont chargés depuis le catalogue administrateur.</Text>
      {(plansQuery.data ?? []).map((plan) => <ChoiceCard key={plan.id} type={plan.product} price={plan.issuanceFeeXaf} duration={`${plan.durationMonths} ${language === "fr" ? "mois" : "أشهر"}`} selected={selectedType === plan.product} onPress={() => setSelectedType(plan.product)} description={language === "ar" ? (plan.descriptionAr || plan.description) : (plan.descriptionFr || plan.description)} features={[`Durée : ${plan.durationMonths} mois`, `Recharge mensuelle : ${formatCfa(plan.monthlyTopupLimitXaf)}`, `Dépôt maximum : ${formatCfa(plan.depositLimitXaf)}`]} />)}
      {!plansQuery.data?.length && <Text style={{ color: colors.muted, textAlign: "center", paddingVertical: 20 }}>Catalogue indisponible pour le moment.</Text>}
      <View style={{ marginTop: 16 }}><PrimaryButton icon="arrow-forward" disabled={!selectedPlan} onPress={() => setView("summary")}>Continuer avec {selectedType}</PrimaryButton></View>
    </>
  );

  const renderSummary = () => (
    <>
      <View style={{ backgroundColor: colors.blueSoft, borderRadius: 18, padding: 16, flexDirection: "row", gap: 11, alignItems: "center" }}><View style={{ width: 37, height: 37, borderRadius: 12, backgroundColor: colors.blue, alignItems: "center", justifyContent: "center" }}><Ionicons name="shield-checkmark" size={19} color={colors.white} /></View><View style={{ flex: 1 }}><Text style={{ color: colors.text, fontSize: 14, fontWeight: "800" }}>Paiement sécurisé</Text><Text style={{ color: colors.muted, fontSize: 12, marginTop: 3 }}>Vous choisissez votre opérateur à l’étape suivante.</Text></View></View>
      <View style={{ backgroundColor: colors.surface, borderRadius: 18, padding: 18, marginTop: 16, borderWidth: 1, borderColor: colors.border }}><SummaryRow label="Type de carte" value={`Carte ${selectedType}`} /><SummaryRow label="Durée" value={`${selectedPlan?.durationMonths ?? "-"} mois`} /><SummaryRow label="Frais de création" value={formatCfa(selectedPlan?.issuanceFeeXaf ?? 0)} /><View style={{ height: 1, backgroundColor: colors.border, marginVertical: 14 }} /><SummaryRow label="Total à payer" value={formatCfa(selectedPlan?.issuanceFeeXaf ?? 0)} strong /></View>
      <View style={{ marginTop: 20 }}><Text style={{ color: colors.text, fontSize: 15, fontWeight: "800", marginBottom: 12 }}>Choisissez votre opérateur</Text><OperatorChoice selected={operator === "Airtel Money"} label="Airtel Money" subtitle="Paiement mobile sécurisé" color="#E94A42" onPress={() => setOperator("Airtel Money")} /><OperatorChoice selected={operator === "Moov Money"} label="Moov Money" subtitle="Paiement mobile sécurisé" color="#4EAE62" onPress={() => setOperator("Moov Money")} /></View>
      <View style={{ marginTop: 20 }}><PrimaryButton icon="lock-closed" disabled={createCard.isPending || !selectedPlan} onPress={() => void requestSensitiveAction("create_card")}>{createCard.isPending ? "Création en cours…" : `Payer ${formatCfa(selectedPlan?.issuanceFeeXaf ?? 0)}`}</PrimaryButton></View>
    </>
  );

  const renderCreated = () => (
    <View style={{ alignItems: "center", paddingTop: 18 }}><View style={{ width: 70, height: 70, borderRadius: 26, backgroundColor: colors.greenSoft, alignItems: "center", justifyContent: "center" }}><Ionicons name="checkmark" size={38} color={colors.green} /></View><Text style={{ color: colors.text, fontSize: 25, fontWeight: "900", marginTop: 18 }}>Carte créée !</Text><Text style={{ color: colors.muted, fontSize: 14, lineHeight: 21, textAlign: "center", marginTop: 8 }}>Votre carte {selectedType} est prête. Vous pouvez déjà la recharger et l’utiliser pour vos abonnements.</Text><View style={{ width: "100%", marginTop: 25 }}><CardPreview card={{ ...card, type: selectedType }} onReveal={revealSensitive} /></View><View style={{ width: "100%", gap: 10, marginTop: 22 }}><PrimaryButton icon="eye-outline" onPress={() => { updateCard((current) => ({ ...current, type: selectedType })); setView("details"); }}>Voir ma carte</PrimaryButton><SecondaryButton onPress={() => setView("recharge")}>Recharger maintenant</SecondaryButton></View></View>
  );

  const renderDetails = () => (
    <>
      <CardPreview card={card} sensitiveVisible={revealed && seconds > 0} onReveal={revealSensitive} />
      <View style={{ marginTop: 20 }}><SecondaryButton icon={card.status === "active" ? "snow-outline" : "sunny-outline"} onPress={toggleCardStatus}>{card.status === "active" ? t("Geler la carte", "تجميد البطاقة") : t("Dégeler la carte", "إلغاء تجميد البطاقة")}</SecondaryButton></View>
      <View style={{ marginTop: 24 }}><SectionTitle title="Transactions de cette carte" /><View style={{ backgroundColor: colors.surface, borderRadius: 18, paddingHorizontal: 15, borderWidth: 1, borderColor: colors.border }}>{cardTransactions.data?.slice(0, 3).map((tx, index, items) => <MotionPressable key={tx.id} onPress={() => router.push({ pathname: "/transaction", params: { id: String(tx.id) } })} style={({ pressed }) => [{ flexDirection: "row", alignItems: "center", gap: 10, paddingVertical: 13, borderBottomWidth: index === items.length - 1 ? 0 : 1, borderBottomColor: colors.border }, pressed && styles.pressed]}><View style={{ flex: 1 }}><Text style={{ color: colors.text, fontSize: 13, fontWeight: "800" }}>Recharge {tx.operator}</Text><Text style={{ color: colors.muted, fontSize: 11, marginTop: 3 }}>{formatTransactionDate(tx.createdAt)}</Text></View><Text style={{ color: colors.green, fontSize: 12, fontWeight: "900" }}>+{formatCfa(tx.amountXaf)}</Text></MotionPressable>)}{!cardTransactions.data?.length && <Text style={{ color: colors.muted, fontSize: 12, paddingVertical: 16 }}>Aucune recharge enregistrée.</Text>}</View></View>
    </>
  );

  const renderRecharge = () => (
    <>
      <View style={{ backgroundColor: colors.surface, borderRadius: 18, padding: 18, borderWidth: 1, borderColor: colors.border }}><Text style={{ color: colors.muted, fontSize: 12 }}>Carte à recharger</Text><View style={{ flexDirection: "row", alignItems: "center", marginTop: 9, gap: 10 }}><View style={{ width: 36, height: 36, borderRadius: 12, backgroundColor: colors.blueSoft, alignItems: "center", justifyContent: "center" }}><Ionicons name="card" size={18} color={colors.blue} /></View><Text style={{ color: colors.text, fontSize: 15, fontWeight: "800" }}>Carte {card.type} ···· {card.last4}</Text></View></View>
      <Text style={{ color: colors.text, fontSize: 15, fontWeight: "800", marginTop: 24, marginBottom: 11 }}>Combien souhaitez-vous recharger ?</Text>
      <View style={{ backgroundColor: colors.surface, borderRadius: 18, borderWidth: 1, borderColor: colors.border, padding: 16 }}><TextInput value={amount} onChangeText={(value) => setAmount(value.replace(/\D/g, ""))} keyboardType="numeric" placeholder={t("Montant en FCFA", "المبلغ بالفرنك الإفريقي")} placeholderTextColor={colors.muted} style={{ color: colors.text, fontSize: 25, fontWeight: "900", paddingVertical: 8 }} /><Text style={{ color: colors.muted, fontSize: 11, marginTop: 3 }}>{t("Minimum 1 000 FCFA", "الحد الأدنى 1,000 فرنك إفريقي")}</Text><View style={{ flexDirection: "row", gap: 8, marginTop: 17 }}>{[5000, 10000, 25000].map((value) => <MotionPressable key={value} onPress={() => setAmount(String(value))} style={{ flex: 1, alignItems: "center", paddingVertical: 10, borderRadius: 11, backgroundColor: Number(amount) === value ? colors.blueSoft : colors.bg, borderWidth: 1, borderColor: Number(amount) === value ? "#B7C8F6" : colors.border }}><Text style={{ color: Number(amount) === value ? colors.blue : colors.muted, fontSize: 12, fontWeight: "800" }}>{formatCfa(value).replace(" FCFA", "")}</Text></MotionPressable>)}</View></View>
      <Text style={{ color: colors.text, fontSize: 15, fontWeight: "800", marginTop: 24, marginBottom: 11 }}>Choisissez votre opérateur</Text>
      <OperatorChoice selected={operator === "Airtel Money"} label="Airtel Money" subtitle="Confirmation sur votre téléphone" color="#E94A42" onPress={() => setOperator("Airtel Money")} /><OperatorChoice selected={operator === "Moov Money"} label="Moov Money" subtitle="Confirmation sur votre téléphone" color="#4EAE62" onPress={() => setOperator("Moov Money")} />
      <View style={{ backgroundColor: colors.surface, borderRadius: 18, padding: 17, marginTop: 16, borderWidth: 1, borderColor: colors.border }}><SummaryRow label="Montant" value={formatCfa(numericAmount)} /><SummaryRow label="Frais de recharge (3 %)" value={formatCfa(fee)} /><View style={{ height: 1, backgroundColor: colors.border, marginVertical: 13 }} /><SummaryRow label="Total débité" value={formatCfa(total)} strong /></View>
      <View style={{ marginTop: 18 }}><PrimaryButton icon="arrow-forward" disabled={numericAmount < 1000} onPress={() => setView("recharge-pending")}>Continuer vers le paiement</PrimaryButton></View>
    </>
  );

  const renderRechargePending = () => (
    <View style={{ alignItems: "center", paddingTop: 25 }}><View style={{ width: 70, height: 70, borderRadius: 26, backgroundColor: colors.orangeSoft, alignItems: "center", justifyContent: "center" }}><Ionicons name="phone-portrait-outline" size={34} color="#A76606" /></View><Text style={{ color: colors.text, fontSize: 24, fontWeight: "900", marginTop: 18 }}>Confirmation en cours</Text><Text style={{ color: colors.muted, fontSize: 14, lineHeight: 21, textAlign: "center", marginTop: 8 }}>Validez la demande de {formatCfa(total)} sur votre téléphone {operator}. Nous attendons la confirmation de l’opérateur.</Text><View style={{ width: "100%", backgroundColor: colors.surface, borderRadius: 18, padding: 18, marginTop: 25, borderWidth: 1, borderColor: colors.border }}><SummaryRow label="Montant sur la carte" value={formatCfa(numericAmount)} /><SummaryRow label="Frais de recharge" value={formatCfa(fee)} /><SummaryRow label="Opérateur" value={operator} /></View><View style={{ width: "100%", marginTop: 22 }}><PrimaryButton icon="checkmark" disabled={topUp.isPending || !card.providerCardId} onPress={() => void requestSensitiveAction("top_up")}>{topUp.isPending ? "Enregistrement…" : "Confirmer la recharge"}</PrimaryButton></View><Text style={{ color: colors.muted, fontSize: 11, textAlign: "center", marginTop: 12 }}>La demande est enregistrée et sera confirmée par le provider.</Text></View>
  );

  const renderRechargeSuccess = () => (
    <View style={{ alignItems: "center", paddingTop: 25 }}><View style={{ width: 70, height: 70, borderRadius: 26, backgroundColor: colors.orangeSoft, alignItems: "center", justifyContent: "center" }}><Ionicons name="time-outline" size={38} color="#A76606" /></View><Text style={{ color: colors.text, fontSize: 24, fontWeight: "900", marginTop: 18 }}>Recharge enregistrée</Text><Text style={{ color: colors.muted, fontSize: 14, lineHeight: 21, textAlign: "center", marginTop: 8 }}>Votre demande de {formatCfa(numericAmount)} via {operator} est en attente de confirmation du provider.</Text><View style={{ width: "100%", backgroundColor: colors.surface, borderRadius: 18, padding: 18, marginTop: 25, borderWidth: 1, borderColor: colors.border }}><SummaryRow label="Montant demandé" value={formatCfa(numericAmount)} /><SummaryRow label="Frais" value={formatCfa(fee)} /><SummaryRow label="Statut" value="En attente" strong /></View><View style={{ width: "100%", marginTop: 22 }}><PrimaryButton onPress={() => router.replace("/(tabs)/cards")}>Retour à mes cartes</PrimaryButton></View></View>
  );

  return <ScreenContainer containerClassName="bg-[#F6F8FC]"><ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 120 }}><AppHeader title={header.title} subtitle={header.subtitle} back={activeView !== "list"} onBack={() => setView("list")} /><StaggeredEntrance key={activeView} distance={8}>{activeView === "list" && <View style={{ paddingHorizontal: 20 }}>{renderList()}</View>}{(activeView === "choose" || activeView === "recharge" || activeView === "recharge-pending") && submission?.status !== "approved" && <View style={{ paddingHorizontal: 20 }}>{renderKycGuard()}</View>}{activeView === "choose" && submission?.status === "approved" && <View style={{ paddingHorizontal: 20 }}>{renderChoose()}</View>}{activeView === "summary" && <View style={{ paddingHorizontal: 20 }}>{renderSummary()}</View>}{activeView === "created" && <View style={{ paddingHorizontal: 20 }}>{renderCreated()}</View>}{activeView === "details" && <View style={{ paddingHorizontal: 20 }}>{renderDetails()}</View>}{activeView === "recharge" && submission?.status === "approved" && <View style={{ paddingHorizontal: 20 }}>{renderRecharge()}</View>}{activeView === "recharge-pending" && submission?.status === "approved" && <View style={{ paddingHorizontal: 20 }}>{renderRechargePending()}</View>}{activeView === "recharge-success" && <View style={{ paddingHorizontal: 20 }}>{renderRechargeSuccess()}</View>}</StaggeredEntrance></ScrollView><Modal visible={pinPromptVisible} transparent animationType="fade" onRequestClose={() => { setPinPromptVisible(false); setPendingStepUp(null); }}><View style={{ flex: 1, backgroundColor: "rgba(11,23,54,0.45)", justifyContent: "center", padding: 24 }}><View style={{ backgroundColor: colors.surface, borderRadius: 22, padding: 22 }}><Text style={{ color: colors.text, fontSize: 19, fontWeight: "900" }}>{t("Authentification requise", "المصادقة مطلوبة")}</Text><Text style={{ color: colors.muted, fontSize: 13, lineHeight: 19, marginTop: 8 }}>{t("Saisissez votre code PIN pour confirmer cette opération. Les données sensibles restent visibles pendant 30 secondes.", "أدخل رمز PIN لتأكيد هذه العملية. ستظل البيانات الحساسة ظاهرة لمدة 30 ثانية.")}</Text><TextInput value={pinValue} onChangeText={(value) => setPinValue(value.replace(/\D/g, "").slice(0, 4))} keyboardType="number-pad" secureTextEntry maxLength={4} autoFocus placeholder={t("••••", "••••")} placeholderTextColor={colors.muted} style={{ color: colors.text, fontSize: 26, fontWeight: "900", letterSpacing: 8, textAlign: "center", borderWidth: 1, borderColor: colors.border, borderRadius: 14, marginTop: 18, paddingVertical: 12 }} /><View style={{ flexDirection: "row", gap: 10, marginTop: 18 }}><SecondaryButton onPress={() => { setPinPromptVisible(false); setPendingStepUp(null); }}>Annuler</SecondaryButton><PrimaryButton disabled={pinValue.length !== 4} onPress={confirmPin}>{t("Déverrouiller", "فتح القفل")}</PrimaryButton></View></View></View></Modal></ScreenContainer>;
}

function mapPersistedCard(card: { id: number; providerCardId: string; product: CardType; last4: string; balanceXaf: number; expiryMonth: number | null; expiryYear: number | null; status: "active" | "frozen" | "suspended" | "revoked" }): VirtualCard { return { id: String(card.id), providerCardId: card.providerCardId, type: card.product, last4: card.last4, balance: card.balanceXaf, expiry: card.expiryMonth && card.expiryYear ? `${String(card.expiryMonth).padStart(2, "0")}/${String(card.expiryYear).slice(-2)}` : "--/--", status: card.status === "active" ? "active" : "frozen", holder: "ZENAPAY CLIENT" }; }
function formatTransactionDate(value: Date | string) { return new Date(value).toLocaleString("fr-FR", { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" }); }
function MenuAction({ icon, title, subtitle, onPress, last = false }: { icon: keyof typeof Ionicons.glyphMap; title: string; subtitle: string; onPress?: () => void; last?: boolean }) { return <MotionPressable onPress={onPress} style={({ pressed }) => [{ flexDirection: "row", gap: 12, alignItems: "center", paddingVertical: 14, borderBottomWidth: last ? 0 : 1, borderBottomColor: colors.border }, pressed && styles.pressed]}><View style={{ width: 38, height: 38, borderRadius: 13, backgroundColor: colors.blueSoft, alignItems: "center", justifyContent: "center" }}><Ionicons name={icon} size={18} color={colors.blue} /></View><View style={{ flex: 1 }}><Text style={{ color: colors.text, fontSize: 13, fontWeight: "800" }}>{title}</Text><Text style={{ color: colors.muted, fontSize: 11, marginTop: 3 }}>{subtitle}</Text></View><Ionicons name="chevron-forward" size={18} color={colors.muted} /></MotionPressable>; }
function ChoiceCard({ type, price, duration, selected, description, features, onPress }: { type: CardType; price: number; duration: string; selected: boolean; description: string; features: string[]; onPress: () => void }) { return <MotionPressable onPress={onPress} style={[{ backgroundColor: colors.surface, borderRadius: 20, padding: 17, borderWidth: 1.5, borderColor: selected ? colors.blue : colors.border, marginBottom: 12 }, selected && { backgroundColor: "#FAFBFF" }]}><View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start" }}><View><View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}><Text style={{ color: colors.text, fontSize: 17, fontWeight: "900" }}>Carte {type}</Text>{type === "Standard" && <Pill tone="orange">POPULAIRE</Pill>}</View><Text style={{ color: colors.muted, fontSize: 12, marginTop: 5 }}>{description}</Text></View><View style={{ width: 22, height: 22, borderRadius: 11, borderWidth: 2, borderColor: selected ? colors.blue : colors.border, alignItems: "center", justifyContent: "center" }}>{selected && <View style={{ width: 10, height: 10, borderRadius: 5, backgroundColor: colors.blue }} />}</View></View><Text style={{ color: colors.blue, fontSize: 21, fontWeight: "900", marginTop: 16 }}>{formatCfa(price)}</Text><Text style={{ color: colors.muted, fontSize: 11, marginTop: 3 }}>Valable {duration}</Text><View style={{ gap: 7, marginTop: 12 }}>{features.map((feature) => <View key={feature} style={{ flexDirection: "row", alignItems: "center", gap: 7 }}><Ionicons name="checkmark-circle" size={15} color={colors.green} /><Text style={{ color: colors.muted, fontSize: 12 }}>{feature}</Text></View>)}</View></MotionPressable>; }
function OperatorChoice({ selected, label, subtitle, color, onPress }: { selected: boolean; label: string; subtitle: string; color: string; onPress: () => void }) { return <MotionPressable onPress={onPress} style={[{ backgroundColor: colors.surface, borderRadius: 16, padding: 14, marginBottom: 9, borderWidth: 1.5, borderColor: selected ? colors.blue : colors.border, flexDirection: "row", alignItems: "center", gap: 12 }, selected && { backgroundColor: "#FAFBFF" }]}><View style={{ width: 38, height: 38, borderRadius: 12, backgroundColor: color, alignItems: "center", justifyContent: "center" }}><Text style={{ color: colors.white, fontSize: 12, fontWeight: "900" }}>{label === "Airtel Money" ? "A" : "M"}</Text></View><View style={{ flex: 1 }}><Text style={{ color: colors.text, fontSize: 13, fontWeight: "800" }}>{label}</Text><Text style={{ color: colors.muted, fontSize: 11, marginTop: 3 }}>{subtitle}</Text></View>{selected && <Ionicons name="checkmark-circle" size={21} color={colors.blue} />}</MotionPressable>; }
function SummaryRow({ label, value, strong = false }: { label: string; value: string; strong?: boolean }) { return <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginVertical: 5 }}><Text style={{ color: strong ? colors.text : colors.muted, fontSize: 13, fontWeight: strong ? "800" : "500" }}>{label}</Text><Text style={{ color: strong ? colors.blue : colors.text, fontSize: strong ? 17 : 13, fontWeight: "900" }}>{value}</Text></View>; }
