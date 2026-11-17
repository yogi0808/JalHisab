import { getCustomerById, updateCustomer } from "@/services";
import { router, useLocalSearchParams } from "expo-router";
import { SymbolView } from "expo-symbols";
import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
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

export default function EditCustomerScreen() {
  const insets = useSafeAreaInsets();
  const params = useLocalSearchParams<{ id?: string | string[] }>();
  const rawId = Array.isArray(params.id) ? params.id[0] : params.id;
  const customerId = rawId ? parseInt(rawId, 10) : NaN;

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [name, setName] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [address, setAddress] = useState("");
  const [jarPrice, setJarPrice] = useState("30");
  const [jarPrice2, setJarPrice2] = useState("0");
  const [bottleBalance, setBottleBalance] = useState("0");
  const [outstandingBalance, setOutstandingBalance] = useState("0");
  const [depositAmount, setDepositAmount] = useState("0");

  const handlePhoneChange = (text: string) => {
    const digits = text.replace(/[^0-9]/g, "").slice(0, 10);
    setPhoneNumber(digits);
  };

  useEffect(() => {
    async function load() {
      if (!rawId || isNaN(customerId) || customerId <= 0) {
        setLoading(false);
        return;
      }
      try {
        const cust = await getCustomerById(customerId);
        if (cust) {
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
        setLoading(false);
      }
    }
    load();
  }, [customerId, rawId]);

  const handleSave = async () => {
    if (!name.trim()) {
      Alert.alert("Required Field", "Customer name cannot be empty.");
      return;
    }

    if (phoneNumber.trim() && phoneNumber.trim().length !== 10) {
      Alert.alert(
        "Invalid Phone Number",
        "Please enter a valid 10-digit Indian mobile number.",
      );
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

      Alert.alert("Success", "Customer updated successfully!", [
        {
          text: "OK",
          onPress: () => router.back(),
        },
      ]);
    } catch (err: any) {
      console.error("Failed to update customer:", err);
      Alert.alert("Error", err.message || "Could not update customer details.");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <SafeAreaView edges={["top", "left", "right"]} style={styles.safeArea}>
        <View style={styles.centerContainer}>
          <ActivityIndicator size="large" color="#0284C7" />
          <Text style={styles.loadingText}>Loading customer data...</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView edges={["top", "left", "right"]} style={styles.safeArea}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        keyboardVerticalOffset={Platform.OS === "ios" ? 0 : 0}
      >
        {/* Header Bar */}
        <View style={styles.headerBar}>
          <TouchableOpacity
            style={styles.backButton}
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
              tintColor="#0F172A"
            />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Edit Customer</Text>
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
          {/* Section: Basic Info */}
          <View style={styles.sectionCard}>
            <Text style={styles.sectionHeader}>Customer Details</Text>

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>
                Full Name <Text style={styles.requiredStar}>*</Text>
              </Text>
              <TextInput
                style={styles.textInput}
                placeholder="Customer Name"
                placeholderTextColor="#94A3B8"
                value={name}
                onChangeText={setName}
              />
            </View>

            {/* Mobile Number with +91 Country Code */}
            <View style={styles.inputGroup}>
              <View style={styles.inputLabelRow}>
                <Text style={styles.inputLabel}>Mobile Number</Text>
                {phoneNumber.length > 0 && (
                  <Text
                    style={[
                      styles.digitCounter,
                      phoneNumber.length === 10 && styles.digitCounterComplete,
                    ]}
                  >
                    {phoneNumber.length}/10 digits
                  </Text>
                )}
              </View>
              <View style={styles.phoneInputContainer}>
                <View style={styles.countryCodeBadge}>
                  <Text style={styles.flagEmoji}>🇮🇳</Text>
                  <Text style={styles.countryCodeText}>+91</Text>
                </View>
                <TextInput
                  style={styles.phoneTextInput}
                  placeholder="98765 43210"
                  placeholderTextColor="#94A3B8"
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
                      tintColor="#94A3B8"
                    />
                  </TouchableOpacity>
                )}
              </View>
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Delivery Address</Text>
              <TextInput
                style={[styles.textInput, styles.textArea]}
                placeholder="Delivery Address"
                placeholderTextColor="#94A3B8"
                value={address}
                onChangeText={setAddress}
                multiline
                numberOfLines={3}
                textAlignVertical="top"
              />
            </View>
          </View>

          {/* Section: 2 Jar Prices with Rupee Icons */}
          <View style={styles.sectionCard}>
            <Text style={styles.sectionHeader}>Jar Pricing</Text>
            <Text style={styles.sectionDescription}>
              Update the customer-specific canister refill and container deposit
              rates.
            </Text>

            <View style={styles.twoColumnGrid}>
              <View style={styles.columnItem}>
                <Text style={styles.inputLabel}>Refill Price</Text>
                <View style={styles.priceInputWrapper}>
                  <View style={styles.rupeeBadge}>
                    <Text style={styles.rupeeSymbol}>₹</Text>
                  </View>
                  <TextInput
                    style={styles.priceInput}
                    placeholder="30"
                    placeholderTextColor="#94A3B8"
                    value={jarPrice}
                    onChangeText={setJarPrice}
                    keyboardType="numeric"
                  />
                </View>
                <Text style={styles.helperText}>Standard refill</Text>
              </View>

              <View style={styles.columnItem}>
                <Text style={styles.inputLabel}>Deposit / New</Text>
                <View style={styles.priceInputWrapper}>
                  <View style={styles.rupeeBadge}>
                    <Text style={styles.rupeeSymbol}>₹</Text>
                  </View>
                  <TextInput
                    style={styles.priceInput}
                    placeholder="150"
                    placeholderTextColor="#94A3B8"
                    value={jarPrice2}
                    onChangeText={setJarPrice2}
                    keyboardType="numeric"
                  />
                </View>
                <Text style={styles.helperText}>Container rate</Text>
              </View>
            </View>
          </View>

          {/* Section: Balances & Ledger */}
          <View style={styles.sectionCard}>
            <Text style={styles.sectionHeader}>
              Inventory & Account Balance
            </Text>

            <View style={styles.twoColumnGrid}>
              <View style={styles.columnItem}>
                <Text style={styles.inputLabel}>Jars with Customer</Text>
                <TextInput
                  style={styles.textInput}
                  placeholder="0"
                  placeholderTextColor="#94A3B8"
                  value={bottleBalance}
                  onChangeText={setBottleBalance}
                  keyboardType="numeric"
                />
              </View>

              <View style={styles.columnItem}>
                <Text style={styles.inputLabel}>Outstanding Due (₹)</Text>
                <View style={styles.priceInputWrapper}>
                  <View style={styles.rupeeBadge}>
                    <Text style={styles.rupeeSymbol}>₹</Text>
                  </View>
                  <TextInput
                    style={styles.priceInput}
                    placeholder="0"
                    placeholderTextColor="#94A3B8"
                    value={outstandingBalance}
                    onChangeText={setOutstandingBalance}
                    keyboardType="numeric"
                  />
                </View>
              </View>
            </View>

            <View style={[styles.inputGroup, { marginTop: 12 }]}>
              <Text style={styles.inputLabel}>Security Deposit Paid (₹)</Text>
              <View style={styles.priceInputWrapper}>
                <View style={styles.rupeeBadge}>
                  <Text style={styles.rupeeSymbol}>₹</Text>
                </View>
                <TextInput
                  style={styles.priceInput}
                  placeholder="0"
                  placeholderTextColor="#94A3B8"
                  value={depositAmount}
                  onChangeText={setDepositAmount}
                  keyboardType="numeric"
                />
              </View>
            </View>
          </View>

          {/* Save Updates Button */}
          <TouchableOpacity
            style={[styles.saveButton, saving && styles.saveButtonDisabled]}
            activeOpacity={0.8}
            onPress={handleSave}
            disabled={saving}
          >
            {saving ? (
              <ActivityIndicator color="#FFFFFF" />
            ) : (
              <>
                <SymbolView
                  name={{
                    ios: "checkmark.circle.fill",
                    android: "check_circle",
                    web: "check_circle",
                  }}
                  size={18}
                  tintColor="#FFFFFF"
                />
                <Text style={styles.saveButtonText}>Save Changes</Text>
              </>
            )}
          </TouchableOpacity>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: "#F8FAFC",
  },
  headerBar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#E2E8F0",
    backgroundColor: "#FFFFFF",
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#F1F5F9",
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#0F172A",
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
    backgroundColor: "#FFFFFF",
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    padding: 16,
  },
  sectionHeader: {
    fontSize: 16,
    fontWeight: "700",
    color: "#0F172A",
    marginBottom: 4,
  },
  sectionDescription: {
    fontSize: 13,
    color: "#64748B",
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
    color: "#94A3B8",
    fontWeight: "600",
  },
  digitCounterComplete: {
    color: "#059669",
    fontWeight: "700",
  },
  phoneInputContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FFFFFF",
    borderWidth: 1.5,
    borderColor: "#CBD5E1",
    borderRadius: 8,
    overflow: "hidden",
  },
  countryCodeBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: "#F1F5F9",
    paddingHorizontal: 10,
    height: 44,
    borderRightWidth: 1,
    borderRightColor: "#CBD5E1",
  },
  flagEmoji: {
    fontSize: 16,
  },
  countryCodeText: {
    fontSize: 14,
    fontWeight: "700",
    color: "#0F172A",
  },
  phoneTextInput: {
    flex: 1,
    height: 44,
    paddingHorizontal: 12,
    fontSize: 15,
    fontWeight: "600",
    color: "#0F172A",
  },
  clearPhoneBtn: {
    paddingHorizontal: 10,
    height: 44,
    justifyContent: "center",
  },
  inputLabel: {
    fontSize: 13,
    fontWeight: "600",
    color: "#334155",
    marginBottom: 6,
  },
  requiredStar: {
    color: "#DC2626",
  },
  textInput: {
    backgroundColor: "#FFFFFF",
    borderWidth: 1.5,
    borderColor: "#CBD5E1",
    borderRadius: 8,
    paddingHorizontal: 14,
    paddingVertical: 10,
    fontSize: 15,
    color: "#0F172A",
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
    backgroundColor: "#FFFFFF",
    borderWidth: 1.5,
    borderColor: "#CBD5E1",
    borderRadius: 8,
    overflow: "hidden",
  },
  rupeeBadge: {
    width: 38,
    height: 44,
    backgroundColor: "#F1F5F9",
    alignItems: "center",
    justifyContent: "center",
    borderRightWidth: 1,
    borderRightColor: "#CBD5E1",
  },
  rupeeSymbol: {
    fontSize: 16,
    fontWeight: "700",
    color: "#0284C7",
  },
  priceInput: {
    flex: 1,
    height: 44,
    paddingHorizontal: 12,
    fontSize: 15,
    fontWeight: "700",
    color: "#0F172A",
  },
  helperText: {
    fontSize: 11,
    color: "#64748B",
    marginTop: 4,
  },
  statusSegment: {
    flexDirection: "row",
    gap: 10,
    marginTop: 4,
  },
  statusSegmentOption: {
    flex: 1,
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    backgroundColor: "#F8FAFC",
    alignItems: "center",
  },
  statusSegmentOptionActive: {
    backgroundColor: "#ECFDF5",
    borderColor: "#10B981",
  },
  statusSegmentOptionInactive: {
    backgroundColor: "#F1F5F9",
    borderColor: "#94A3B8",
  },
  statusSegmentText: {
    fontSize: 12,
    fontWeight: "600",
    color: "#64748B",
  },
  statusSegmentTextActive: {
    color: "#047857",
    fontWeight: "700",
  },
  statusSegmentTextInactive: {
    color: "#475569",
    fontWeight: "700",
  },
  saveButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#0284C7",
    height: 52,
    borderRadius: 12,
    gap: 8,
    marginTop: 8,
    shadowColor: "#0284C7",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 3,
  },
  saveButtonDisabled: {
    opacity: 0.6,
  },
  saveButtonText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "700",
  },
  centerContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: 24,
  },
  loadingText: {
    fontSize: 14,
    color: "#64748B",
  },
});
