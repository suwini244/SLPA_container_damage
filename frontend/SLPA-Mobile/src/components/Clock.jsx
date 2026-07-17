import React, { useState, useEffect } from 'react';
import { View, Text } from 'react-native';

export default function Clock() {
  const [time, setTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => {
      setTime(new Date());
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  return (
    <View className="items-end">
      <Text className="text-sm font-medium text-slpa-text dark:text-gray-200">
        {time.toLocaleDateString('en-US', {
          weekday: 'short',
          year: 'numeric',
          month: 'short',
          day: 'numeric',
        })}
      </Text>
      <Text className="text-sm font-medium text-slpa-text dark:text-gray-200">
        {time.toLocaleTimeString('en-US', {
          hour: '2-digit',
          minute: '2-digit',
          second: '2-digit',
          hour12: true,
        })}
      </Text>
    </View>
  );
}
