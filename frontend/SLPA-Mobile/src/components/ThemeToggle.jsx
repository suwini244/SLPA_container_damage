import React from 'react';
import { TouchableOpacity, Text } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../contexts/ThemeContext';

export default function ThemeToggle() {
  const { theme, toggleTheme } = useTheme();

  return (
    <TouchableOpacity
      onPress={toggleTheme}
      className="p-2 rounded-lg bg-gray-200 dark:bg-gray-700"
      activeOpacity={0.7}
      accessibilityLabel="Toggle Dark Mode"
    >
      <Ionicons 
        name={theme === 'dark' ? 'sunny' : 'moon'} 
        size={20} 
        color={theme === 'dark' ? '#F2B209' : '#0F172A'} 
      />
    </TouchableOpacity>
  );
}
