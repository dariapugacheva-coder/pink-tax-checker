import * as ImagePicker from 'expo-image-picker';

const OPTIONS = { mediaTypes: ['images'], quality: 0.5, base64: true, allowsEditing: false };

// source: 'camera' | 'library'. Returns base64 string, or null if the user cancelled.
export async function pickProductPhoto(source = 'camera') {
  if (source === 'camera') {
    const perm = await ImagePicker.requestCameraPermissionsAsync();
    if (!perm.granted) {
      const err = new Error('Camera access is off. Allow it in Settings, or upload a photo instead.');
      err.kind = 'permission';
      throw err;
    }
  }
  const result =
    source === 'camera'
      ? await ImagePicker.launchCameraAsync(OPTIONS)
      : await ImagePicker.launchImageLibraryAsync(OPTIONS);

  if (result.canceled || !result.assets?.length) return null;
  const asset = result.assets[0];
  return { base64: asset.base64, uri: asset.uri };
}
