import React from 'react';
import { View, TouchableOpacity, Text } from 'react-native';
import { useLanguage } from '../contexts/LanguageContext';

export default function LanguageSwitcher() {
  const { language, setLanguage } = useLanguage();

  const languages = [
    { code: 'en', label: 'EN' },
    { code: 'si', label: 'සිං' },
    { code: 'ta', label: 'தமிழ்' },
  ];

  return (
    <View className="flex-row items-center rounded-md border border-slpa-border p-1 dark:border-slpa-border/20">
      {languages.map((lang, index) => (
        <TouchableOpacity
          key={lang.code}
          onPress={() => setLanguage(lang.code)}
          activeOpacity={0.7}
          className={`rounded px-2 py-1 ${index > 0 ? 'ml-1' : ''} ${
            language === lang.code
              ? 'bg-slpa-blue'
              : 'bg-transparent'
          }`}
        >
          <Text
            className={`text-xs font-medium ${
              language === lang.code
                ? 'text-white dark:text-slpa-bg'
                : 'text-slate-600 dark:text-slpa-border'
            }`}
          >
            {lang.label}
          </Text>
        </TouchableOpacity>
      ))}
    </View>
  );
}
