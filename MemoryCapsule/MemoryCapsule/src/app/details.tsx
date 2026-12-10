import { View, Text, Button } from "react-native";
import { router } from "expo-router";

export default function DetailsScreen() {
  return (
    <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
      <Text style={{ fontSize: 25, marginBottom: 20 }}>
        Details Screen
      </Text>

      <Button
        title="Go Back"
        onPress={() => router.back()}
      />
    </View>
  );
}//Deatil screen