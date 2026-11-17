import { useM3Colors } from "@/theme";
import { useTranslation } from "@/i18n";
import { router } from "expo-router";
import { SymbolView } from "expo-symbols";
import React from "react";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";

export interface CustomerHeaderProps {
  customerId?: number;
  onBack?: () => void;
}

export function CustomerHeader({ customerId, onBack }: CustomerHeaderProps) {
  const m3Colors = useM3Colors();
  const { t } = useTranslation();

  const handleBack = () => {
    if (onBack) {
      onBack();
    } else {
      router.back();
    }
  };

  return (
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
          styles.headerIconBtn,
          { backgroundColor: m3Colors.surfaceContainerHigh },
        ]}
        onPress={handleBack}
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
        {t('customer.customerDetails')}
      </Text>

      {customerId ? (
        <TouchableOpacity
          style={[
            styles.headerEditBtn,
            { backgroundColor: m3Colors.primaryContainer },
          ]}
          onPress={() => router.push(`/customer/edit/${customerId}` as any)}
          activeOpacity={0.7}
        >
          <SymbolView
            name={{ ios: "pencil", android: "edit", web: "edit" }}
            size={16}
            tintColor={m3Colors.onPrimaryContainer}
          />
          <Text
            style={[
              styles.headerEditBtnText,
              { color: m3Colors.onPrimaryContainer },
            ]}
          >
            {t('common.edit')}
          </Text>
        </TouchableOpacity>
      ) : (
        <View style={{ width: 40 }} />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  headerBar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
  },
  headerIconBtn: {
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
  headerEditBtn: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    gap: 4,
  },
  headerEditBtnText: {
    fontWeight: "700",
    fontSize: 13,
  },
});

export default CustomerHeader;
