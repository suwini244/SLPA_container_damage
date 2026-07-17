import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, FlatList, Image, Alert, ActivityIndicator } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { Ionicons } from '@expo/vector-icons';
import Card from '../components/Card';
import CardTitle from '../components/CardTitle';
import { useLanguage } from '../contexts/LanguageContext';
import { detectDamage } from '../services/damageDetectionService';

export default function ManualScreen() {
  const { t } = useLanguage();
  const [containerId, setContainerId] = useState('');
  const [images, setImages] = useState([]);
  const [loading, setLoading] = useState(false);

  const pickImages = async () => {
    try {
      const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('Permission Denied', 'Media library permission is required');
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        allowsMultipleSelection: true,
        allowsEditing: false,
        quality: 0.8,
        selectionLimit: 10,
      });

      if (!result.canceled && result.assets) {
        const newImages = result.assets.map((asset, index) => ({
          id: Date.now() + index,
          uri: asset.uri,
          status: 'ready',
          damages: [],
        }));
        setImages(prev => [...prev, ...newImages]);
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to pick images: ' + error.message);
    }
  };

  const removeImage = (id) => {
    setImages(images.filter(img => img.id !== id));
  };

  const clearAllImages = () => {
    Alert.alert(
      'Clear All',
      'Are you sure you want to clear all images?',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Clear', style: 'destructive', onPress: () => setImages([]) },
      ]
    );
  };

  const detectDamageForImage = async (imageId) => {
    try {
      const imageIndex = images.findIndex(img => img.id === imageId);
      if (imageIndex === -1) return;

      // Update status to detecting
      const updatedImages = [...images];
      updatedImages[imageIndex] = { ...updatedImages[imageIndex], status: 'detecting' };
      setImages(updatedImages);

      // Call detection API
      const result = await detectDamage(images[imageIndex].uri, containerId);

      // Update with results
      updatedImages[imageIndex] = {
        ...updatedImages[imageIndex],
        status: 'done',
        damages: result.damages || [],
        annotatedImage: result.annotated_image,
      };
      setImages(updatedImages);

      Alert.alert('Success', `Detected ${result.damages?.length || 0} damages`);
    } catch (error) {
      // Update status to error
      const updatedImages = [...images];
      const imageIndex = images.findIndex(img => img.id === imageId);
      if (imageIndex !== -1) {
        updatedImages[imageIndex] = {
          ...updatedImages[imageIndex],
          status: 'error',
          error: error.message
        };
        setImages(updatedImages);
      }
      Alert.alert('Detection Error', error.message);
    }
  };

  const analyzeAll = async () => {
    if (images.length === 0) {
      Alert.alert('No Images', 'Please add images first');
      return;
    }

    setLoading(true);
    try {
      for (const image of images) {
        if (image.status === 'ready') {
          await detectDamageForImage(image.id);
        }
      }
    } finally {
      setLoading(false);
    }
  };

  const renderImageItem = ({ item }) => (
    <Card className="mb-4">
      <View className="flex-row items-start gap-3">
        <Image
          source={{ uri: item.uri }}
          className="w-24 h-24 rounded-md"
          resizeMode="cover"
        />

        <View className="flex-1">
          <Text className="font-medium dark:text-slpa-bg">
            {t('statusLabel')}: {t(`status${item.status.charAt(0).toUpperCase() + item.status.slice(1)}`)}
          </Text>
          <Text className="text-sm text-slate-500 dark:text-slpa-border mt-1">
            {t('damagesLabel')}: {item.damages.length}
          </Text>

          {item.status === 'detecting' && (
            <ActivityIndicator className="mt-2" color="#00AFEF" />
          )}

          <View className="flex-row gap-2 mt-3">
            {item.status === 'ready' && (
              <TouchableOpacity
                onPress={() => detectDamageForImage(item.id)}
                className="bg-slpa-blue rounded-md px-3 py-2"
              >
                <Text className="text-white text-xs font-medium">
                  {t('analyzeBtn')}
                </Text>
              </TouchableOpacity>
            )}

            <TouchableOpacity
              onPress={() => removeImage(item.id)}
              className="bg-red-500 rounded-md px-3 py-2"
            >
              <Text className="text-white text-xs font-medium">Remove</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>

      {/* Show damages list */}
      {item.damages.length > 0 && (
        <View className="mt-3 pt-3 border-t border-slpa-border dark:border-slpa-border/20">
          {item.damages.map((damage, idx) => (
            <View key={idx} className="flex-row justify-between py-1">
              <Text className="text-sm dark:text-slpa-bg">{damage.label}</Text>
              <Text className="text-sm text-slate-500 dark:text-slpa-border">
                {(damage.confidence * 100).toFixed(1)}%
              </Text>
            </View>
          ))}
        </View>
      )}
    </Card>
  );

  return (
    <View className="gap-6">
      <Card>
        <CardTitle>{t('manualTitle')}</CardTitle>

        <View className="mt-4">
          <Text className="text-sm font-medium mb-2 dark:text-slpa-bg">
            {t('containerIdLabel')}
          </Text>
          <TextInput
            className="rounded-md border border-slpa-border p-3 dark:border-slpa-border/20 dark:bg-slpa-text dark:text-slpa-bg"
            placeholder={t('containerIdPlaceholder')}
            value={containerId}
            onChangeText={setContainerId}
            autoCapitalize="characters"
            autoCorrect={false}
          />
        </View>

        <View className="flex-row gap-3 mt-4">
          <TouchableOpacity
            onPress={pickImages}
            className="flex-1 rounded-md bg-slpa-blue p-3 flex-row items-center justify-center gap-2"
            activeOpacity={0.7}
          >
            <Ionicons name="images" size={20} color="white" />
            <Text className="text-white font-medium">
              {t('addImagesBtn')}
            </Text>
          </TouchableOpacity>

          {images.length > 0 && (
            <TouchableOpacity
              onPress={clearAllImages}
              className="rounded-md bg-red-500 p-3"
              activeOpacity={0.7}
            >
              <Ionicons name="trash" size={20} color="white" />
            </TouchableOpacity>
          )}
        </View>

        {images.length > 0 && (
          <TouchableOpacity
            onPress={analyzeAll}
            className="mt-3 rounded-md bg-green-600 p-3"
            activeOpacity={0.7}
            disabled={loading}
          >
            <Text className="text-white text-center font-medium">
              {loading ? 'Analyzing...' : `${t('analyzeBtn')} All (${images.length})`}
            </Text>
          </TouchableOpacity>
        )}
      </Card>

      {images.length === 0 ? (
        <Card>
          <Text className="text-center text-slate-500 dark:text-slpa-border py-8">
            {t('uploadPromptLeft')}
          </Text>
        </Card>
      ) : (
        <View>
          <Text className="text-lg font-semibold mb-3 dark:text-slpa-bg">
            {t('uploadedImagesTitle')} ({images.length})
          </Text>
          <FlatList
            data={images}
            renderItem={renderImageItem}
            keyExtractor={(item) => item.id.toString()}
            scrollEnabled={false}
          />
        </View>
      )}
    </View>
  );
}
