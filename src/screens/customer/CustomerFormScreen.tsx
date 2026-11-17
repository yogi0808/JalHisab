import { AlertDialog, LoadingIndicator } from "@/components/ui";
import { useAlertDialog } from "@/hooks/useAlertDialog";
import {
  createCustomer,
  getCustomerById,
  updateCustomer,
} from "@/services";
import { useM3Colors } from "@/theme";
import { useTranslation } from "@/i18n";
import { router, useLocalSearchParams } from "expo-router";
import { SymbolView } from "expo-symbols";
import React, { useEffect, useState } from "react";
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import {
  SafeAreaView,
  useSafeAreaInsets,
} from "react-native-safe-area-context";

export interface CustomerFormScreenProps {
  mode: "create" | "edit";
  customerId?: number;
}

export function CustomerFormScreen({
  mode,
  customerId: propCustomerId,
}: CustomerFormScreenProps) {
  const insets = useSafeAreaInsets();
  const m3Colors = useM3Colors();
  const { t, language } = useTranslation();
  const params = useLocalSearchParams<{ id?: string | string[] }>();
  const rawId =
    propCustomerId !== undefined
      ? String(propCustomerId)
      : Array.isArray(params.id)
        ? params.id[0]
        : params.id;
  const customerId =
    propCustomerId !== undefined
      ? propCustomerId
      : rawId
        ? parseInt(rawId, 10)
        : NaN;

  const [loading, setLoading] = useState(mode === "edit");
  const [saving, setSaving] = useState(false);

  const [name, setName] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [address, setAddress] = useState("");
  const [jarPrice, setJarPrice] = useState("30");
  const [jarPrice2, setJarPrice2] = useState(mode === "create" ? "150" : "0");
  const [bottleBalance, setBottleBalance] = useState("0");
  const [outstandingBalance, setOutstandingBalance] = useState("0");
  const [depositAmount, setDepositAmount] = useState("0");

  const { showAlert, alertProps } = useAlertDialog();

  useEffect(() => {
    if (mode !== "edit") {
      setLoading(false);
      return;
    }

    if (!rawId || isNaN(customerId) || customerId <= 0) {
      setLoading(false);
      return;
    }

    let isMounted = true;
    async function loadCustomer() {
      try {
        const cust = await getCustomerById(customerId);
        if (cust && isMounted) {
          setName(cust.name);
          const rawDigits = (cust.phone || "")
            .replace(/[^0-9]/g, "")
            .replace(/^91/, "")
            .slice(-10);
          setPhoneNumber(rawDigits);
          setAddress(cust.address || "");
          setJarPrice(cust.jar_price.toString());
          setJarPrice2((cust.jar_price_2 || 0).toString());
          setBottleBalance(cust.bottle_balance.toString());
          setOutstandingBalance(cust.outstanding_balance.toString());
          setDepositAmount(cust.deposit_amount.toString());
        }
      } catch (err) {
        console.error("Failed to load customer for edit:", err);
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    }

    loadCustomer();

    return () => {
      isMounted = false;
    };
  }, [mode, customerId, rawId]);

  const handlePhoneChange = (text: string) => {
    const digits = text.replace(/[^0-9]/g, "").slice(0, 10);
    setPhoneNumber(digits);
  };

  const handleSave = async () => {
    if (!name.trim()) {
      showAlert({
        title: t('common.error'),
        message: t('customer.validationNameRequired'),
        confirmText: t('common.ok'),
        dismissText: t('common.close'),
      });
      return;
    }

    if (phoneNumber.trim() && phoneNumber.trim().length !== 10) {
      showAlert({
        title: t('alerts.invalidNumber'),
        message: t('customer.validationPhoneInvalid'),
        confirmText: t('common.ok'),
        dismissText: t('common.close'),
      });
      return;
    }

    const formattedPhone = phoneNumber.trim()
      ? `+91 ${phoneNumber.trim()}`
      : "";
    const parsedJarPrice = parseFloat(jarPrice) || 0;
    const parsedJarPrice2 = parseFloat(jarPrice2) || 0;
    const parsedBottleBalance = parseInt(bottleBalance, 10) || 0;
    const parsedOutstanding = parseFloat(outstandingBalance) || 0;
    const parsedDeposit = parseFloat(depositAmount) || 0;

    setSaving(true);
    try {
      if (mode === "create") {
        const created = await createCustomer({
          name: name.trim(),
          phone: formattedPhone,
          address: address.trim(),
          jar_price: parsedJarPrice,
          jar_price_2: parsedJarPrice2,
          bottle_balance: parsedBottleBalance,
          outstanding_balance: parsedOutstanding,
          deposit_amount: parsedDeposit,
          status: "active",
        });

        showAlert({
          title: t('alerts.success'),
          message: t('alerts.customerAdded'),
          confirmText: t('common.view'),
          dismissText: t('common.done'),
          onConfirm: () => router.replace(`/customer/${created.id}` as any),
          onDismiss: () => router.back(),
        });
      } else {
        await updateCustomer(customerId, {
          name: name.trim(),
          phone: formattedPhone,
          address: address.trim(),
          jar_price: parsedJarPrice,
          jar_price_2: parsedJarPrice2,
          bottle_balance: parsedBottleBalance,
          outstanding_balance: parsedOutstanding,
          deposit_amount: parsedDeposit,
        });

        showAlert({
          title: t('alerts.success'),
          message: t('alerts.customerUpdated'),
          confirmText: t('common.ok'),
          dismissText: t('common.done'),
          onConfirm: () => router.back(),
          onDismiss: () => router.back(),
        });
      }
    } catch (err: any) {
      console.error(
        mode === "create"
          ? "Failed to create customer:"
          : "Failed to update customer:",
        err,
      );
      showAlert({
        title: t('common.error'),
        message:
          err.message ||
          (mode === "create"
            ? (language === 'hi'
                ? 'ग्राहक विवरण सहेजा नहीं जा सका।'
                : language === 'gu'
                ? 'ગ્રાહકની વિગત સાચવી શકાઈ નથી.'
                : 'Could not save customer details.')
            : (language === 'hi'
                ? 'ग्राहक विवरण अपडेट नहीं किया जा सका।'
                : language === 'gu'
                ? 'ગ્રાહકની વિગત અપડેટ કરી શકાઈ નથી.'
                : 'Could not update customer details.')),
        confirmText: t('common.ok'),
        dismissText: t('common.close'),
      });
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <SafeAreaView
        edges={["top", "left", "right"]}
        style={[styles.safeArea, { backgroundColor: m3Colors.background }]}
      >
        <View style={styles.centerContainer}>
          <LoadingIndicator size={48} color={m3Colors.primary} />
          <Text
            style={[styles.loadingText, { color: m3Colors.onSurfaceVariant }]}
          >
            {t('common.loading')}
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  const isCreate = mode === "create";

  return (
    <SafeAreaView
      edges={["top", "left", "right"]}
      style={[styles.safeArea, { backgroundColor: m3Colors.background }]}
    >
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        keyboardVerticalOffset={Platform.OS === "ios" ? 0 : 0}
      >
        {/* Header Bar */}
        <View
          style={[
            styles.headerBar,
            {
              backgroundColor: m3Colors.surfaceContainerLowest,
              borderBottomColor: m3Colors.outlineVariant,
            },
          ]}
        >
          <TouchableOpacity
            style={[
              styles.backButton,
              { backgroundColor: m3Colors.surfaceContainerHigh },
            ]}
            onPress={() => router.back()}
            activeOpacity={0.7}
          >
            <SymbolView
              name={{
                ios: "chevron.left",
                android: "arrow_back",
                web: "arrow_back",
              }}
              size={20}
              tintColor={m3Colors.onSurface}
            />
          </TouchableOpacity>
          <Text style={[styles.headerTitle, { color: m3Colors.onSurface }]}>
            {isCreate ? t('customer.addCustomer') : t('customer.editCustomer')}
          </Text>
          <View style={{ width: 40 }} />
        </View>

        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={[
            styles.scrollContent,
            { paddingBottom: Math.max(insets.bottom + 60, 140) },
          ]}
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="on-drag"
          automaticallyAdjustKeyboardInsets={true}
          showsVerticalScrollIndicator={false}
        >
          {/* Section: Basic Information */}
          <View
            style={[
              styles.sectionCard,
              {
                backgroundColor: m3Colors.surfaceContainerLowest,
                borderColor: m3Colors.outlineVariant,
              },
            ]}
          >
            <Text
              style={[styles.sectionHeader, { color: m3Colors.onSurface }]}
            >
              {t('customer.customerDetails')}
            </Text>

            {/* Name Input */}
            <View style={styles.inputGroup}>
              <Text
                style={[styles.inputLabel, { color: m3Colors.onSurface }]}
              >
                {t('customer.nameLabel')}{" "}
                <Text
                  style={[styles.requiredStar, { color: m3Colors.error }]}
                >
                  *
                </Text>
              </Text>
              <TextInput
                style={[
                  styles.textInput,
                  {
                    backgroundColor: m3Colors.surfaceContainerLowest,
                    borderColor: m3Colors.outlineVariant,
                    color: m3Colors.onSurface,
                  },
                ]}
                placeholder={t('customer.namePlaceholder')}
                placeholderTextColor={m3Colors.onSurfaceVariant}
                value={name}
                onChangeText={setName}
                autoFocus={isCreate}
              />
            </View>

            {/* Phone Number with +91 Country Code */}
            <View style={styles.inputGroup}>
              <View style={styles.inputLabelRow}>
                <Text
                  style={[styles.inputLabel, { color: m3Colors.onSurface }]}
                >
                  {t('customer.phoneLabel')}
                </Text>
                {phoneNumber.length > 0 && (
                  <Text
                    style={[
                      styles.digitCounter,
                      { color: m3Colors.onSurfaceVariant },
                      phoneNumber.length === 10 && {
                        color: m3Colors.tertiary,
                        fontWeight: "700",
                      },
                    ]}
                  >
                    {language === 'hi'
                      ? `${phoneNumber.length}/10 अंक`
                      : language === 'gu'
                      ? `${phoneNumber.length}/10 અંક`
                      : `${phoneNumber.length}/10 digits`}
                  </Text>
                )}
              </View>
              <View
                style={[
                  styles.phoneInputContainer,
                  {
                    backgroundColor: m3Colors.surfaceContainerLowest,
                    borderColor: m3Colors.outlineVariant,
                  },
                ]}
              >
                <View
                  style={[
                    styles.countryCodeBadge,
                    {
                      backgroundColor: m3Colors.surfaceContainerLow,
                      borderRightColor: m3Colors.outlineVariant,
                    },
                  ]}
                >
                  <Text
                    style={[
                      styles.countryCodeText,
                      { color: m3Colors.onSurface },
                    ]}
                  >
                    +91
                  </Text>
                </View>
                <TextInput
                  style={[
                    styles.phoneTextInput,
                    { color: m3Colors.onSurface },
                  ]}
                  placeholder={t('customer.phonePlaceholder')}
                  placeholderTextColor={m3Colors.onSurfaceVariant}
                  value={phoneNumber}
                  onChangeText={handlePhoneChange}
                  keyboardType="number-pad"
                  maxLength={10}
                />
                {phoneNumber.length > 0 && (
                  <TouchableOpacity
                    onPress={() => setPhoneNumber("")}
                    style={styles.clearPhoneBtn}
                    hitSlop={8}
                  >
                    <SymbolView
                      name={{
                        ios: "xmark.circle.fill",
                        android: "cancel",
                        web: "cancel",
                      }}
                      size={16}
                      tintColor={m3Colors.onSurfaceVariant}
                    />
                  </TouchableOpacity>
                )}
              </View>
            </View>

            {/* Address Input */}
            <View style={styles.inputGroup}>
              <Text
                style={[styles.inputLabel, { color: m3Colors.onSurface }]}
              >
                {t('customer.addressLabel')}
              </Text>
              <TextInput
                style={[
                  styles.textInput,
                  styles.textArea,
                  {
                    backgroundColor: m3Colors.surfaceContainerLowest,
                    borderColor: m3Colors.outlineVariant,
                    color: m3Colors.onSurface,
                  },
                ]}
                placeholder={t('customer.addressPlaceholder')}
                placeholderTextColor={m3Colors.onSurfaceVariant}
                value={address}
                onChangeText={setAddress}
                multiline
                numberOfLines={3}
                textAlignVertical="top"
              />
            </View>
          </View>

          {/* Section: 2 Jar Prices with Rupee Icons */}
          <View
            style={[
              styles.sectionCard,
              {
                backgroundColor: m3Colors.surfaceContainerLowest,
                borderColor: m3Colors.outlineVariant,
              },
            ]}
          >
            <View style={styles.sectionHeaderRow}>
              <Text
                style={[styles.sectionHeader, { color: m3Colors.onSurface }]}
              >
                {language === 'hi' ? 'जार मूल्य निर्धारण' : language === 'gu' ? 'જાર ભાવ વિગત' : 'Jar Pricing'}
              </Text>
              <Text
                style={[
                  styles.sectionBadge,
                  {
                    backgroundColor: m3Colors.surfaceContainerHigh,
                    color: m3Colors.primary,
                  },
                ]}
              >
                {language === 'hi' ? 'प्रति जार' : language === 'gu' ? 'પ્રતિ જાર' : 'Per Canister'}
              </Text>
            </View>
            <Text
              style={[
                styles.sectionDescription,
                { color: m3Colors.onSurfaceVariant },
              ]}
            >
              {language === 'hi'
                ? 'इस ग्राहक के लिए रिफिल और कंटेनर अमानत दर निर्धारित करें।'
                : language === 'gu'
                ? 'આ ગ્રાહક માટે રિફિલ અને કન્ટેનર ડિપોઝિટ દર સેટ કરો.'
                : 'Configure custom refill and container deposit rates for this customer.'}
            </Text>

            <View style={styles.twoColumnGrid}>
              {/* Price Field 1: Refill Price */}
              <View style={styles.columnItem}>
                <Text
                  style={[styles.inputLabel, { color: m3Colors.onSurface }]}
                >
                  {t('delivery.refill')}
                </Text>
                <View
                  style={[
                    styles.priceInputWrapper,
                    {
                      backgroundColor: m3Colors.surfaceContainerLowest,
                      borderColor: m3Colors.outlineVariant,
                    },
                  ]}
                >
                  <View
                    style={[
                      styles.rupeeBadge,
                      {
                        backgroundColor: m3Colors.surfaceContainerLow,
                        borderRightColor: m3Colors.outlineVariant,
                      },
                    ]}
                  >
                    <Text
                      style={[
                        styles.rupeeSymbol,
                        { color: m3Colors.primary },
                      ]}
                    >
                      ₹
                    </Text>
                  </View>
                  <TextInput
                    style={[
                      styles.priceInput,
                      { color: m3Colors.onSurface },
                    ]}
                    placeholder="30"
                    placeholderTextColor={m3Colors.onSurfaceVariant}
                    value={jarPrice}
                    onChangeText={setJarPrice}
                    keyboardType="numeric"
                  />
                </View>
                <Text
                  style={[
                    styles.helperText,
                    { color: m3Colors.onSurfaceVariant },
                  ]}
                >
                  {t('customer.refillPriceDesc')}
                </Text>
              </View>

              {/* Price Field 2: Deposit / New Jar Price */}
              <View style={styles.columnItem}>
                <Text
                  style={[styles.inputLabel, { color: m3Colors.onSurface }]}
                >
                  {t('delivery.deposit')}
                </Text>
                <View
                  style={[
                    styles.priceInputWrapper,
                    {
                      backgroundColor: m3Colors.surfaceContainerLowest,
                      borderColor: m3Colors.outlineVariant,
                    },
                  ]}
                >
                  <View
                    style={[
                      styles.rupeeBadge,
                      {
                        backgroundColor: m3Colors.surfaceContainerLow,
                        borderRightColor: m3Colors.outlineVariant,
                      },
                    ]}
                  >
                    <Text
                      style={[
                        styles.rupeeSymbol,
                        { color: m3Colors.primary },
                      ]}
                    >
                      ₹
                    </Text>
                  </View>
                  <TextInput
                    style={[
                      styles.priceInput,
                      { color: m3Colors.onSurface },
                    ]}
                    placeholder="150"
                    placeholderTextColor={m3Colors.onSurfaceVariant}
                    value={jarPrice2}
                    onChangeText={setJarPrice2}
                    keyboardType="numeric"
                  />
                </View>
                <Text
                  style={[
                    styles.helperText,
                    { color: m3Colors.onSurfaceVariant },
                  ]}
                >
                  {t('customer.depositPriceDesc')}
                </Text>
              </View>
            </View>
          </View>

          {/* Section: Opening Balances */}
          <View
            style={[
              styles.sectionCard,
              {
                backgroundColor: m3Colors.surfaceContainerLowest,
                borderColor: m3Colors.outlineVariant,
              },
            ]}
          >
            <Text
              style={[styles.sectionHeader, { color: m3Colors.onSurface }]}
            >
              {language === 'hi' ? 'शुरुआती बैलेंस' : language === 'gu' ? 'શરૂઆતનું બેલેન્સ' : 'Opening Balances'}
            </Text>
            <Text
              style={[
                styles.sectionDescription,
                { color: m3Colors.onSurfaceVariant },
              ]}
            >
              {language === 'hi'
                ? 'मौजूदा ग्राहक के लिए शुरुआती जार संख्या और बकाया राशि दर्ज करें।'
                : language === 'gu'
                ? 'હાલના ગ્રાહક માટે શરૂઆતની જાર સંખ્યા અને બાકી રકમ સેટ કરો.'
                : 'Set starting inventory count and outstanding balance if migrating an existing customer.'}
            </Text>

            <View style={styles.twoColumnGrid}>
              <View style={styles.columnItem}>
                <Text
                  style={[styles.inputLabel, { color: m3Colors.onSurface }]}
                >
                  {t('customer.initialBottles')}
                </Text>
                <View style={styles.iconInputWrapper}>
                  <TextInput
                    style={[
                      styles.textInput,
                      {
                        backgroundColor: m3Colors.surfaceContainerLowest,
                        borderColor: m3Colors.outlineVariant,
                        color: m3Colors.onSurface,
                      },
                    ]}
                    placeholder="0"
                    placeholderTextColor={m3Colors.onSurfaceVariant}
                    value={bottleBalance}
                    onChangeText={setBottleBalance}
                    keyboardType="numeric"
                  />
                </View>
              </View>

              <View style={styles.columnItem}>
                <Text
                  style={[styles.inputLabel, { color: m3Colors.onSurface }]}
                >
                  {t('customer.initialDue')}
                </Text>
                <View
                  style={[
                    styles.priceInputWrapper,
                    {
                      backgroundColor: m3Colors.surfaceContainerLowest,
                      borderColor: m3Colors.outlineVariant,
                    },
                  ]}
                >
                  <View
                    style={[
                      styles.rupeeBadge,
                      {
                        backgroundColor: m3Colors.surfaceContainerLow,
                        borderRightColor: m3Colors.outlineVariant,
                      },
                    ]}
                  >
                    <Text
                      style={[
                        styles.rupeeSymbol,
                        { color: m3Colors.primary },
                      ]}
                    >
                      ₹
                    </Text>
                  </View>
                  <TextInput
                    style={[
                      styles.priceInput,
                      { color: m3Colors.onSurface },
                    ]}
                    placeholder="0"
                    placeholderTextColor={m3Colors.onSurfaceVariant}
                    value={outstandingBalance}
                    onChangeText={setOutstandingBalance}
                    keyboardType="numeric"
                  />
                </View>
              </View>
            </View>

            <View style={[styles.inputGroup, { marginTop: 12 }]}>
              <Text
                style={[styles.inputLabel, { color: m3Colors.onSurface }]}
              >
                {t('customer.depositAmount')}
              </Text>
              <View
                style={[
                  styles.priceInputWrapper,
                  {
                    backgroundColor: m3Colors.surfaceContainerLowest,
                    borderColor: m3Colors.outlineVariant,
                  },
                ]}
              >
                <View
                  style={[
                    styles.rupeeBadge,
                    {
                      backgroundColor: m3Colors.surfaceContainerLow,
                      borderRightColor: m3Colors.outlineVariant,
                    },
                  ]}
                >
                  <Text
                    style={[
                      styles.rupeeSymbol,
                      { color: m3Colors.primary },
                    ]}
                  >
                    ₹
                  </Text>
                </View>
                <TextInput
                  style={[
                    styles.priceInput,
                    { color: m3Colors.onSurface },
                  ]}
                  placeholder="0"
                  placeholderTextColor={m3Colors.onSurfaceVariant}
                  value={depositAmount}
                  onChangeText={setDepositAmount}
                  keyboardType="numeric"
                />
              </View>
            </View>
          </View>

          {/* Action Save Button */}
          <TouchableOpacity
            style={[
              styles.saveButton,
              { backgroundColor: m3Colors.primary },
              saving && styles.saveButtonDisabled,
            ]}
            activeOpacity={0.8}
            onPress={handleSave}
            disabled={saving}
          >
            {saving ? (
              <LoadingIndicator color={m3Colors.onPrimary} size={24} />
            ) : (
              <>
                <SymbolView
                  name={{
                    ios: "checkmark.circle.fill",
                    android: "check_circle",
                    web: "check_circle",
                  }}
                  size={18}
                  tintColor={m3Colors.onPrimary}
                />
                <Text
                  style={[
                    styles.saveButtonText,
                    { color: m3Colors.onPrimary },
                  ]}
                >
                  {isCreate ? t('customer.addCustomer') : t('common.save')}
                </Text>
              </>
            )}
          </TouchableOpacity>
        </ScrollView>
      </KeyboardAvoidingView>

      {/* Material 3 Native Alert Dialog */}
      <AlertDialog {...alertProps} />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  headerBar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: "700",
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: 16,
    gap: 16,
    paddingBottom: 40,
  },
  sectionCard: {
    borderRadius: 14,
    borderWidth: 1,
    padding: 16,
  },
  sectionHeaderRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 4,
  },
  sectionHeader: {
    fontSize: 16,
    fontWeight: "700",
    marginBottom: 4,
  },
  sectionBadge: {
    fontSize: 11,
    fontWeight: "600",
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 4,
  },
  sectionDescription: {
    fontSize: 13,
    marginBottom: 14,
    lineHeight: 18,
  },
  inputGroup: {
    marginBottom: 14,
  },
  inputLabelRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 6,
  },
  digitCounter: {
    fontSize: 11,
    fontWeight: "600",
  },
  phoneInputContainer: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1.5,
    borderRadius: 8,
    overflow: "hidden",
  },
  countryCodeBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 10,
    height: 44,
    borderRightWidth: 1,
  },
  countryCodeText: {
    fontSize: 14,
    fontWeight: "700",
  },
  phoneTextInput: {
    flex: 1,
    height: 44,
    paddingHorizontal: 12,
    fontSize: 15,
    fontWeight: "600",
  },
  clearPhoneBtn: {
    paddingHorizontal: 10,
    height: 44,
    justifyContent: "center",
  },
  inputLabel: {
    fontSize: 13,
    fontWeight: "600",
    marginBottom: 6,
  },
  requiredStar: {
    fontWeight: "700",
  },
  textInput: {
    borderWidth: 1.5,
    borderRadius: 8,
    paddingHorizontal: 14,
    paddingVertical: 10,
    fontSize: 15,
  },
  textArea: {
    minHeight: 76,
  },
  twoColumnGrid: {
    flexDirection: "row",
    gap: 12,
  },
  columnItem: {
    flex: 1,
  },
  priceInputWrapper: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1.5,
    borderRadius: 8,
    overflow: "hidden",
  },
  rupeeBadge: {
    width: 38,
    height: 44,
    alignItems: "center",
    justifyContent: "center",
    borderRightWidth: 1,
  },
  rupeeSymbol: {
    fontSize: 16,
    fontWeight: "700",
  },
  priceInput: {
    flex: 1,
    height: 44,
    paddingHorizontal: 12,
    fontSize: 15,
    fontWeight: "700",
  },
  iconInputWrapper: {
    flexDirection: "row",
    alignItems: "center",
  },
  helperText: {
    fontSize: 11,
    marginTop: 4,
  },
  saveButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    height: 52,
    borderRadius: 12,
    gap: 8,
    marginTop: 8,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 3,
  },
  saveButtonDisabled: {
    opacity: 0.6,
  },
  saveButtonText: {
    fontSize: 16,
    fontWeight: "700",
  },
  centerContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 12,
    padding: 24,
  },
  loadingText: {
    fontSize: 14,
  },
});

export default CustomerFormScreen;
