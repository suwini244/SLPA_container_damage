import React from 'react';
import { View } from 'react-native';

export default function Card({ children, className = '' }) {
  return (
    <View 
      className={`rounded-lg border border-slpa-border bg-white p-5 dark:bg-slpa-text dark:border-slpa-border/20 ${className}`}
    >
      {children}
    </View>
  );
}
