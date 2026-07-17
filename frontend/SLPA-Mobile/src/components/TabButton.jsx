import React from 'react';
import { TouchableOpacity, Text } from 'react-native';

export default function TabButton({ active, children, onPress }) {
  return (
    <TouchableOpacity
      onPress={onPress}
      activeOpacity={0.7}
      className={`rounded px-4 py-2 ${
        active
          ? 'bg-slpa-blue shadow-sm dark:bg-slpa-blue'
          : 'bg-slate-100 dark:bg-slpa-blueDark/10'
      }`}
    >
      <Text
        className={`text-sm font-medium ${
          active
            ? 'text-white dark:text-slpa-bg'
            : 'text-slate-600 dark:text-slpa-border'
        }`}
      >
        {children}
      </Text>
    </TouchableOpacity>
  );
}
