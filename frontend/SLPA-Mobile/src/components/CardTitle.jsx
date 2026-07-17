import React from 'react';
import { Text } from 'react-native';

export default function CardTitle({ children }) {
  return (
    <Text className="text-base font-semibold dark:text-slpa-bg">
      {children}
    </Text>
  );
}
