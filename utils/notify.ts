import { Alert, Platform } from 'react-native';

/** Show a message on every platform (Alert.alert does nothing on the web). */
export function notify(title: string, message: string, onClose?: () => void): void {
  if (Platform.OS === 'web') {
    window.alert(`${title}\n\n${message}`);
    onClose?.();
    return;
  }
  Alert.alert(title, message, [{ text: 'OK', onPress: onClose }]);
}
