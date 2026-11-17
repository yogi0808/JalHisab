import { LanguageCode, useTranslation } from "@/i18n";
import { useM3Colors } from "@/theme";
import { SymbolView } from "expo-symbols";
import { useState } from "react";
import {
  StyleProp,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  ViewStyle,
} from "react-native";
import { BottomSheet } from "./BottomSheet";

export interface LanguageSelectorProps {
  /** If provided, controls visibility externally */
  visible?: boolean;
  /** Callback when the bottom sheet is closed */
  onDismiss?: () => void;
  /** Optional custom title override */
  title?: string;
  /** Custom style for the trigger button when uncontrolled */
  triggerStyle?: StyleProp<ViewStyle>;
  /** Force showing the trigger button even if visible is controlled */
  showTrigger?: boolean;
}

export function LanguageSelector({
  visible,
  onDismiss,
  title,
  triggerStyle,
  showTrigger = false,
}: LanguageSelectorProps) {
  const m3Colors = useM3Colors();
  const { language, setLanguage, languages, t } = useTranslation();
  const [internalVisible, setInternalVisible] = useState(false);

  // Controlled if `visible` is explicitly provided, otherwise internal
  const isControlled = visible !== undefined;
  const isPresented = isControlled ? visible : internalVisible;

  const handleOpen = () => {
    setInternalVisible(true);
  };

  const handleClose = () => {
    if (isControlled) {
      onDismiss?.();
    } else {
      setInternalVisible(false);
    }
  };

  const handleSelectLanguage = async (code: LanguageCode) => {
    await setLanguage(code);
    handleClose();
  };

  const currentOption = languages.find((l) => l.code === language);

  return (
    <>
      {/* Trigger Button (rendered if uncontrolled or explicitly requested) */}
      {(!isControlled || showTrigger) && (
        <TouchableOpacity
          style={[
            styles.triggerButton,
            {
              backgroundColor: m3Colors.surfaceContainerHigh,
              borderColor: m3Colors.outlineVariant,
            },
            triggerStyle,
          ]}
          activeOpacity={0.8}
          onPress={handleOpen}
          accessibilityRole="button"
          accessibilityLabel={t("language.changeLanguage")}
        >
          <SymbolView
            name={{
              ios: "globe",
              android: "language",
              web: "language",
            }}
            size={16}
            tintColor={m3Colors.primary}
          />
          <Text style={[styles.triggerText, { color: m3Colors.primary }]}>
            {currentOption?.nativeName || "Language"}
          </Text>
          <SymbolView
            name={{
              ios: "chevron.down",
              android: "expand_more",
              web: "expand_more",
            }}
            size={12}
            tintColor={m3Colors.primary}
          />
        </TouchableOpacity>
      )}

      {/* Material 3 / @expo/ui BottomSheet matching StockModal pattern */}
      <BottomSheet
        visible={isPresented}
        onDismiss={handleClose}
        snapPoints={["half", "full"]}
        style={styles.modalContent}
      >
        {/* Header Row */}
        <View style={styles.modalHeaderRow}>
          <View
            style={[
              styles.modalHeaderIconCircle,
              { backgroundColor: m3Colors.surfaceContainerHigh },
            ]}
          >
            <SymbolView
              name={{
                ios: "globe",
                android: "language",
                web: "language",
              }}
              size={20}
              tintColor={m3Colors.primary}
            />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={[styles.modalTitle, { color: m3Colors.onSurface }]}>
              {title || t("language.selectLanguage")}
            </Text>
            <Text
              style={[
                styles.modalSubtitle,
                { color: m3Colors.onSurfaceVariant },
              ]}
            >
              {t("language.chooseLanguage")}
            </Text>
          </View>
        </View>

        {/* Language Options List */}
        <View style={styles.optionsList}>
          {languages.map((item) => {
            const isSelected = item.code === language;
            return (
              <TouchableOpacity
                key={item.code}
                style={[
                  styles.optionCard,
                  {
                    backgroundColor: isSelected
                      ? m3Colors.primaryContainer
                      : m3Colors.surfaceContainer,
                    borderColor: isSelected
                      ? m3Colors.primary
                      : m3Colors.outlineVariant,
                  },
                ]}
                activeOpacity={0.7}
                onPress={() => handleSelectLanguage(item.code)}
              >
                {/* Language Code Badge */}
                <View
                  style={[
                    styles.codeBadge,
                    {
                      backgroundColor: isSelected
                        ? m3Colors.primary
                        : m3Colors.surfaceContainerHighest,
                    },
                  ]}
                >
                  <Text
                    style={[
                      styles.codeBadgeText,
                      {
                        color: isSelected
                          ? m3Colors.onPrimary
                          : m3Colors.onSurfaceVariant,
                      },
                    ]}
                  >
                    {item.code.toUpperCase()}
                  </Text>
                </View>

                {/* Language Labels */}
                <View style={styles.optionTextContainer}>
                  <Text
                    style={[
                      styles.nativeNameText,
                      {
                        color: isSelected
                          ? m3Colors.onPrimaryContainer
                          : m3Colors.onSurface,
                      },
                    ]}
                  >
                    {item.nativeName}
                  </Text>
                  <Text
                    style={[
                      styles.labelSubtitleText,
                      {
                        color: isSelected
                          ? m3Colors.onPrimaryContainer
                          : m3Colors.onSurfaceVariant,
                        opacity: isSelected ? 0.8 : 1,
                      },
                    ]}
                  >
                    {item.label}
                  </Text>
                </View>

                {/* Radio / Selection Indicator */}
                <View style={styles.selectionIndicator}>
                  <SymbolView
                    name={{
                      ios: isSelected ? "checkmark.circle.fill" : "circle",
                      android: isSelected
                        ? "check_circle"
                        : "radio_button_unchecked",
                      web: isSelected
                        ? "check_circle"
                        : "radio_button_unchecked",
                    }}
                    size={22}
                    tintColor={isSelected ? m3Colors.primary : m3Colors.outline}
                  />
                </View>
              </TouchableOpacity>
            );
          })}
        </View>
      </BottomSheet>
    </>
  );
}

const styles = StyleSheet.create({
  triggerButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
    borderWidth: 1,
  },
  triggerText: {
    fontSize: 12,
    fontWeight: "700",
  },
  modalContent: {
    paddingHorizontal: 20,
    paddingTop: 8,
    paddingBottom: 28,
  },
  modalHeaderRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    marginBottom: 20,
  },
  modalHeaderIconCircle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: "center",
    justifyContent: "center",
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: "800",
    letterSpacing: -0.3,
  },
  modalSubtitle: {
    fontSize: 12,
    marginTop: 2,
    fontWeight: "500",
  },
  optionsList: {
    gap: 10,
    marginBottom: 20,
  },
  optionCard: {
    flexDirection: "row",
    alignItems: "center",
    padding: 14,
    borderRadius: 14,
    borderWidth: 1.5,
    gap: 14,
  },
  codeBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
    minWidth: 32,
    alignItems: "center",
  },
  codeBadgeText: {
    fontSize: 11,
    fontWeight: "800",
  },
  optionTextContainer: {
    flex: 1,
  },
  nativeNameText: {
    fontSize: 16,
    fontWeight: "700",
  },
  labelSubtitleText: {
    fontSize: 12,
    marginTop: 2,
  },
  selectionIndicator: {
    paddingLeft: 4,
  },
});

export default LanguageSelector;
