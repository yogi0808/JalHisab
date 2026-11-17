import { createCustomer } from "@/services";
import { router } from "expo-router";
import { SymbolView } from "expo-symbols";
import { useState } from "react";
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

export default function AddCustomerScreen() {
  const insets = useSafeAreaInsets();
  const [name, setName] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [address, setAddress] = useState("");
  const [jarPrice, setJarPrice] = useState("30");
  const [jarPrice2, setJarPrice2] = useState("150");
  const [bottleBalance, setBottleBalance] = useState("0");
  const [outstandingBalance, setOutstandingBalance] = useState("0");
  const [depositAmount, setDepositAmount] = useState("0");
  const [saving, setSaving] = useState(false);

  const handlePhoneChange = (text: string) => {
    // Only accept numeric digits, max 10
    const digits = text.replace(/[^0-9]/g, "").slice(0, 10);
    setPhoneNumber(digits);
  };

  const handleSave = async () => {
    if (!name.trim()) {
      Alert.alert("Required Field", "Please enter customer name.");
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

      Alert.alert("Success", "Customer added successfully!", [
        {
          text: "View Profile",
          onPress: () => router.replace(`/customer/${created.id}` as any),
        },
        {
          text: "Done",
          onPress: () => router.back(),
        },
      ]);
    } catch (err: any) {
      console.error("Failed to create customer:", err);
      Alert.alert("Error", err.message || "Could not save customer details.");
    } finally {
      setSaving(false);
    }
  };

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
          <Text style={styles.headerTitle}>Add New Customer</Text>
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
          <View style={styles.sectionCard}>
            <Text style={styles.sectionHeader}>Customer Details</Text>

            {/* Name Input */}
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>
                Full Name <Text style={styles.requiredStar}>*</Text>
              </Text>
              <TextInput
                style={styles.textInput}
                placeholder="e.g. Ramesh Patel or Shreeji Dairy"
                placeholderTextColor="#94A3B8"
                value={name}
                onChangeText={setName}
                autoFocus
              />
            </View>

            {/* Phone Number with +91 Country Code */}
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

            {/* Address Input */}
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Delivery Address</Text>
              <TextInput
                style={[styles.textInput, styles.textArea]}
                placeholder="Flat / Shop No., Building, Street, Landmark"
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
            <View style={styles.sectionHeaderRow}>
              <Text style={styles.sectionHeader}>Jar Pricing</Text>
              <Text style={styles.sectionBadge}>Per Canister</Text>
            </View>
            <Text style={styles.sectionDescription}>
              Configure custom refill and container deposit rates for this
              customer.
            </Text>

            <View style={styles.twoColumnGrid}>
              {/* Price Field 1: Refill Price */}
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

              {/* Price Field 2: Deposit / New Jar Price */}
              <View style={styles.columnItem}>
                <Text style={styles.inputLabel}>Deposit / New Jar</Text>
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

          {/* Section: Opening Balances (Optional) */}
          <View style={styles.sectionCard}>
            <Text style={styles.sectionHeader}>Opening Balances</Text>
            <Text style={styles.sectionDescription}>
              Set starting inventory count and outstanding balance if migrating
              an existing customer.
            </Text>

            <View style={styles.twoColumnGrid}>
              <View style={styles.columnItem}>
                <Text style={styles.inputLabel}>Jars Held by Customer</Text>
                <View style={styles.iconInputWrapper}>
                  <TextInput
                    style={styles.textInput}
                    placeholder="0"
                    placeholderTextColor="#94A3B8"
                    value={bottleBalance}
                    onChangeText={setBottleBalance}
                    keyboardType="numeric"
                  />
                </View>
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

          {/* Action Save Button */}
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
                <Text style={styles.saveButtonText}>Save Customer</Text>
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
  sectionHeaderRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 4,
  },
  sectionHeader: {
    fontSize: 16,
    fontWeight: "700",
    color: "#0F172A",
    marginBottom: 4,
  },
  sectionBadge: {
    fontSize: 11,
    fontWeight: "600",
    color: "#0284C7",
    backgroundColor: "#E0F2FE",
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 4,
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
  iconInputWrapper: {
    flexDirection: "row",
    alignItems: "center",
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
});
