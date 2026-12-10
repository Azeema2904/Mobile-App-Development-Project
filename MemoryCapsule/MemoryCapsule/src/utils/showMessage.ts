import { Alert, Platform } from "react-native";

export function showMessage(
  title: string,
  message: string,
  onOk?: () => void
) {
  if (Platform.OS === "web") {
    window.alert(`${title}\n\n${message}`);
    onOk?.();
  } else {
    Alert.alert(title, message, [{ text: "OK", onPress: onOk }], {
      cancelable: false,
    });
  }
}