import React from 'react';
import { View, Text } from 'react-native';

export default function InfoBox({ title, value }) {
  return (
    <View className="rounded-md border p-3 dark:border-slpa-border/20 dark:bg-slpa-text">
      <Text className="text-xs text-slate-500 dark:text-slpa-border">
        {title}
      </Text>
      <Text className="font-semibold dark:text-slpa-bg">
        {value}
      </Text>
    </View>
  );
}
