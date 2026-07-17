import React from 'react';
import { View, Text } from 'react-native';

export default function StatusBadge({ label, ok, okText, badText }) {
  return (
    <View
      className={`rounded-md px-3 py-1 ${
        ok ? 'bg-green-100' : 'bg-red-100'
      }`}
    >
      <Text
        className={`text-xs font-medium ${
          ok ? 'text-green-700' : 'text-red-700'
        }`}
      >
        {label}: {ok ? okText : badText}
      </Text>
    </View>
  );
}
