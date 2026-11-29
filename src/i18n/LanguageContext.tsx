import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  useMemo,
  ReactNode,
} from 'react';
import * as SQLite from 'expo-sqlite';
import { getDatabase } from '@/db';
import {
  LanguageCode,
  LanguageContextType,
  LanguageOption,
  SUPPORTED_LANGUAGES,
  TranslationSchema,
} from './types';
import { en } from './translations/en';
import { hi } from './translations/hi';
import { gu } from './translations/gu';

const TRANSLATION_MAP: Record<LanguageCode, TranslationSchema> = {
  en,
  hi,
  gu,
};

const DEFAULT_LANGUAGE: LanguageCode = 'en';

const LanguageContext = createContext<LanguageContextType>({
  language: DEFAULT_LANGUAGE,
  setLanguage: async () => {},
  t: (key: string) => key,
  languages: SUPPORTED_LANGUAGES,
  isLoading: true,
});

async function initSettingsTable(db: SQLite.SQLiteDatabase): Promise<void> {
  await db.execAsync(`
    CREATE TABLE IF NOT EXISTS app_settings (
      key TEXT PRIMARY KEY,
      value TEXT NOT NULL,
      updated_at TEXT NOT NULL DEFAULT (datetime('now', 'localtime'))
    );
  `);
}

function resolveTranslation(
  dict: TranslationSchema,
  key: string
): string | undefined {
  if (!dict || !key) return undefined;

  // Direct top-level match
  if (typeof (dict as any)[key] === 'string') {
    return (dict as any)[key];
  }

  // Nested dot-notation match (e.g. 'common.save' or 'tabs.home')
  if (key.includes('.')) {
    const parts = key.split('.');
    let current: any = dict;
    for (const part of parts) {
      if (current == null || typeof current !== 'object') {
        current = undefined;
        break;
      }
      current = current[part];
    }
    if (typeof current === 'string') {
      return current;
    }
  }

  // Fallback to checking inside 'common' if flat key provided (e.g. 'save' -> 'common.save')
  if (typeof (dict.common as any)?.[key] === 'string') {
    return (dict.common as any)[key];
  }

  // Search across top-level category objects
  for (const section of Object.keys(dict) as (keyof TranslationSchema)[]) {
    const sectionObj = dict[section];
    if (sectionObj && typeof (sectionObj as any)[key] === 'string') {
      return (sectionObj as any)[key];
    }
  }

  return undefined;
}

function interpolate(
  template: string,
  params?: Record<string, string | number>
): string {
  if (!params) return template;
  return template.replace(
    /\{\{?([a-zA-Z0-9_-]+)\}?\}/g,
    (match, paramKey) => {
      if (paramKey in params) {
        return String(params[paramKey]);
      }
      if (paramKey === 'date') {
        const now = new Date();
        const day = String(now.getDate()).padStart(2, '0');
        const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
        return `${day} ${months[now.getMonth()]} ${now.getFullYear()}`;
      }
      return match;
    }
  );
}

export interface LanguageProviderProps {
  children: ReactNode;
}

export function LanguageProvider({ children }: LanguageProviderProps) {
  const [language, setLanguageState] = useState<LanguageCode>(DEFAULT_LANGUAGE);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  // Load persisted language from SQLite on mount
  useEffect(() => {
    let isMounted = true;

    async function loadLanguage() {
      try {
        const db = await getDatabase();
        await initSettingsTable(db);
        const row = await db.getFirstAsync<{ value: string }>(
          `SELECT value FROM app_settings WHERE key = 'language' LIMIT 1;`
        );

        if (
          isMounted &&
          row?.value &&
          (row.value === 'en' || row.value === 'hi' || row.value === 'gu')
        ) {
          setLanguageState(row.value as LanguageCode);
        }
      } catch (err) {
        console.warn('Failed to load language setting from database:', err);
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    }

    loadLanguage();

    return () => {
      isMounted = false;
    };
  }, []);

  // Save selected language to SQLite and update state
  const setLanguage = useCallback(async (newLang: LanguageCode) => {
    setLanguageState(newLang);
    try {
      const db = await getDatabase();
      await initSettingsTable(db);
      await db.runAsync(
        `INSERT INTO app_settings (key, value, updated_at) VALUES ('language', ?, datetime('now', 'localtime'))
         ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = datetime('now', 'localtime');`,
        [newLang]
      );
    } catch (err) {
      console.warn('Failed to persist language setting to database:', err);
    }
  }, []);

  // Translation function t(key, params)
  const t = useCallback(
    (key: string, params?: Record<string, string | number>): string => {
      if (!key) return '';

      const currentDict = TRANSLATION_MAP[language] || TRANSLATION_MAP.en;
      const primaryResult = resolveTranslation(currentDict, key);

      if (primaryResult !== undefined) {
        return interpolate(primaryResult, params);
      }

      // Fallback to English dictionary if not found in current language
      if (language !== 'en') {
        const fallbackResult = resolveTranslation(TRANSLATION_MAP.en, key);
        if (fallbackResult !== undefined) {
          return interpolate(fallbackResult, params);
        }
      }

      // Fallback to key itself
      return interpolate(key, params);
    },
    [language]
  );

  const contextValue = useMemo<LanguageContextType>(
    () => ({
      language,
      setLanguage,
      t,
      languages: SUPPORTED_LANGUAGES,
      isLoading,
    }),
    [language, setLanguage, t, isLoading]
  );

  return (
    <LanguageContext.Provider value={contextValue}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useTranslation(): LanguageContextType {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error('useTranslation must be used within a LanguageProvider');
  }
  return context;
}

export default LanguageContext;
