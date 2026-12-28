import * as ImagePicker from 'expo-image-picker';
import { Alert, Linking } from 'react-native';

/**
 * Opens the photo library for a single square-cropped image and returns its
 * local URI, or null if the user cancelled or denied access.
 */
export async function pickSquarePhoto(): Promise<string | null> {
  const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
  if (!permission.granted) {
    Alert.alert(
      'Photo access is off',
      'Allow Neighborly to use your photos in Settings to add a picture.',
      [
        { text: 'Not now', style: 'cancel' },
        { text: 'Open Settings', onPress: () => Linking.openSettings() },
      ],
    );
    return null;
  }

  const result = await ImagePicker.launchImageLibraryAsync({
    mediaTypes: ['images'], // the original allowed videos, then saved them as .jpg
    allowsEditing: true,
    aspect: [1, 1],
    quality: 0.7, // keeps uploads well under the 5 MB storage limit
  });

  return result.canceled ? null : (result.assets[0]?.uri ?? null);
}
