import { Alert, Platform } from 'react-native';

/** Potvrzovací dialog, který funguje na mobilu i na webu. */
export function confirm(title: string, message: string, onConfirm: () => void, confirmText = 'Smazat') {
  if (Platform.OS === 'web') {
    if (globalThis.confirm?.(`${title}\n\n${message}`)) onConfirm();
    return;
  }
  Alert.alert(title, message, [
    { text: 'Zrušit', style: 'cancel' },
    { text: confirmText, style: 'destructive', onPress: onConfirm },
  ]);
}
