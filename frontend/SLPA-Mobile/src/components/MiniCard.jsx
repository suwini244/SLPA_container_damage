import React from 'react';
import { View, Text } from 'react-native';

export default function MiniCard({ title, desc }) {
  return (
    <View className="rounded-lg border bg-white p-4 dark:bg-slpa-text dark:border-slpa-border/20">
      <Text className="font-semibold dark:text-slpa-bg">
        {title}
      </Text>
      <Text className="mt-1 text-sm text-slate-500 dark:text-slpa-border">
        {desc}
      </Text>
    </View>
  );
}
