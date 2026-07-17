import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, ActivityIndicator, Alert, Image } from 'react-native';
import { Camera } from 'expo-camera';
import * as ImagePicker from 'expo-image-picker';
import Card from '../components/Card';
import CardTitle from '../components/CardTitle';
import InfoBox from '../components/InfoBox';
import MiniCard from '../components/MiniCard';
import { useLanguage } from '../contexts/LanguageContext';
import { detectDamage } from '../services/damageDetectionService';

export default function AutomaticScreen({ 
  isConnected, 
  setIsConnected, 
  isDetecting, 
  setIsDetecting 
}) {
  const { t } = useLanguage();
  const [cameraUrl, setCameraUrl] = useState('');
  const [hasPermission, setHasPermission] = useState(null);
  const [loading, setLoading] = useState(false);
  const [detecting, setDetectingImage] = useState(false);
  const [lastResult, setLastResult] = useState(null);

  const requestCameraPermission = async () => {
    const { status } = await Camera.requestCameraPermissionsAsync();
    setHasPermission(status === 'granted');
    if (status !== 'granted') {
      Alert.alert('Permission Denied', 'Camera permission is required to capture images');
    }
  };

  const handleConnect = async () => {
    await requestCameraPermission();
    if (hasPermission) {
      setIsConnected(true);
      Alert.alert('Success', 'Camera connected');
    }
  };

  const handleStartDetection = () => {
    if (!isConnected) {
      Alert.alert('Error', 'Please connect camera first');
      return;
    }
    setIsDetecting(!isDetecting);
  };

  const handleCapture = async () => {
    try {
      setLoading(true);
      const result = await ImagePicker.launchCameraAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        quality: 0.8,
        allowsEditing: false,
      });

      if (!result.canceled && result.assets?.length) {
        setLoading(false);
        setDetectingImage(true);
        setIsDetecting(true);
        try {
          const detection = await detectDamage(result.assets[0].uri);
          setLastResult(detection);
          Alert.alert('Success', `Detected ${detection.damages?.length || 0} damages`);
        } catch (detectionError) {
          Alert.alert('Detection Error', detectionError.message);
        } finally {
          setDetectingImage(false);
          setIsDetecting(false);
        }
      }
    } catch (error) {
      Alert.alert('Error', error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <View className="gap-6">
      <Card>
        <CardTitle>{t('autoTitle')}</CardTitle>
        
        <View className="mt-4">
          <Text className="text-sm font-medium mb-2 dark:text-slpa-bg">
            {t('cctvUrlLabel')}
          </Text>
          <TextInput
            className="rounded-md border border-slpa-border p-3 dark:border-slpa-border/20 dark:bg-slpa-text dark:text-slpa-bg"
            placeholder={t('cctvPlaceholder')}
            value={cameraUrl}
            onChangeText={setCameraUrl}
            autoCapitalize="none"
            autoCorrect={false}
          />
        </View>

        <View className="flex-row gap-3 mt-4">
          <TouchableOpacity
            onPress={handleConnect}
            className="flex-1 rounded-md bg-slpa-blue p-3"
            activeOpacity={0.7}
          >
            <Text className="text-white text-center font-medium">
              {t('connectBtn')}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={handleStartDetection}
            className={`flex-1 rounded-md p-3 ${
              isConnected ? 'bg-green-600' : 'bg-gray-400'
            }`}
            activeOpacity={0.7}
            disabled={!isConnected}
          >
            <Text className="text-white text-center font-medium">
              {t('startDetectionBtn')}
            </Text>
          </TouchableOpacity>
        </View>

        <View className="flex-row gap-4 mt-4">
          <View className="flex-1">
            <InfoBox
              title={t('cameraStatusTitle')}
              value={isConnected ? t('connected') : t('notConnected')}
            />
          </View>
          <View className="flex-1">
            <InfoBox
              title={t('detectionStatusTitle')}
              value={isDetecting ? t('running') : t('stopped')}
            />
          </View>
        </View>
      </Card>

      {/* Camera Preview / Capture */}
      <Card>
        <CardTitle>{t('livePreviewTitle')}</CardTitle>
        <View className="mt-4 bg-gray-100 dark:bg-gray-800 rounded-lg p-8 items-center justify-center" style={{ height: 300 }}>
          {loading || detecting ? (
            <>
              <ActivityIndicator size="large" color="#00AFEF" />
              {detecting && (
                <Text className="text-gray-500 dark:text-gray-400 mt-4">
                  {t('detectingMsg')}
                </Text>
              )}
            </>
          ) : isConnected ? (
            <>
              <Text className="text-gray-500 dark:text-gray-400 mb-4">
                {t('liveStreamPlaceholder')}
              </Text>
              <TouchableOpacity
                onPress={handleCapture}
                className="rounded-md bg-slpa-blue px-6 py-3"
              >
                <Text className="text-white font-medium">Capture Image</Text>
              </TouchableOpacity>
            </>
          ) : (
            <Text className="text-gray-500 dark:text-gray-400">
              {t('connectToPreview')}
            </Text>
          )}
        </View>
      </Card>

      {/* Last Detection Result */}
      {lastResult && (
        <Card>
          <CardTitle>{t('damageResultsTitle')}</CardTitle>
          <View className="mt-4">
            {lastResult.annotated_image && (
              <Image
                source={{ uri: lastResult.annotated_image }}
                className="w-full rounded-md mb-4"
                style={{ height: 200 }}
                resizeMode="contain"
              />
            )}
            {lastResult.damages?.length ? (
              lastResult.damages.map((damage, idx) => (
                <View key={idx} className="flex-row justify-between py-1">
                  <Text className="text-sm dark:text-slpa-bg">{damage.label}</Text>
                  <Text className="text-sm text-slate-500 dark:text-slpa-border">
                    {(damage.confidence * 100).toFixed(1)}%
                  </Text>
                </View>
              ))
            ) : (
              <Text className="text-sm text-slate-500 dark:text-slpa-border">
                {t('noDamagesMsg')}
              </Text>
            )}
          </View>
        </Card>
      )}

      {/* Quick Actions */}
      <View className="gap-3">
        <MiniCard
          title={t('miniCard1Title')}
          desc={t('miniCard1Desc')}
        />
        <MiniCard
          title={t('miniCard2Title')}
          desc={t('miniCard2Desc')}
        />
        <MiniCard
          title={t('miniCard3Title')}
          desc={t('miniCard3Desc')}
        />
      </View>
    </View>
  );
}
