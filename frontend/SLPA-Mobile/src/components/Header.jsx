import React from 'react';
import { View, Text, Image } from 'react-native';
import StatusBadge from './StatusBadge';
import Clock from './Clock';
import ThemeToggle from './ThemeToggle';
import LanguageSwitcher from './LanguageSwitcher';
import { useLanguage } from '../contexts/LanguageContext';

// Note: Copy the SLPA logo to assets folder and update the path
const logo = require('../../assets/icon.png'); // Temporary - replace with actual SLPA logo

export default function Header({ isConnected, isDetecting }) {
  const { t } = useLanguage();

  return (
    <View className="border-b border-slpa-border bg-white dark:bg-slpa-text px-6 py-4">
      <View className="flex-row items-center justify-between">
        <View className="flex-row items-center gap-4 flex-1">
          <Image 
            source={logo} 
            className="h-12 w-12" 
            resizeMode="contain"
          />
          <View className="flex-1">
            <Text className="text-lg font-semibold text-slpa-text dark:text-slpa-bg">
              {t('title')}
            </Text>
            <Text className="text-sm text-slate-500 dark:text-slpa-border">
              {t('subtitle')}
            </Text>
          </View>
        </View>

        <View className="flex-row items-center gap-3">
          <LanguageSwitcher />
          <ThemeToggle />
        </View>
      </View>
      
      {/* Status badges row - moved below for better mobile layout */}
      <View className="flex-row items-center gap-3 mt-3">
        <StatusBadge
          label={t('cameraStatus')}
          ok={isConnected}
          okText={t('connected')}
          badText={t('notConnected')}
        />
        <StatusBadge
          label={t('detectionStatus')}
          ok={isDetecting}
          okText={t('running')}
          badText={t('stopped')}
        />
        <View className="flex-1" />
        <Clock />
      </View>
    </View>
  );
}
