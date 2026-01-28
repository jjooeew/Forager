import { ForageSpot, useSpots } from "@/context/SpotsContext";
import { useRouter } from "expo-router";
import {
  FlatList,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

// import { Text, View } from '@/components/Themed';

export default function TabTwoScreen() {
  const { spots, deleteSpot, setJumpToSpot } = useSpots();
  const router = useRouter();

  const handlePressSpot = (spot: ForageSpot) => {
    console.log("List item clicked");
    setJumpToSpot({ lat: spot.latitude, lng: spot.longitude });

    router.push("/");
  };

  const formatDate = (dateString: string) => {
    const date = new Date(parseInt(dateString));
    return date.toLocaleDateString("en-GB", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  return (
    <View style={styles.container}>
      <FlatList
        data={spots}
        keyExtractor={(item) => item.id}
        ListEmptyComponent={
          <Text style={styles.emptyText}>No spots saved yet.</Text>
        }
        renderItem={({ item }) => (
          <View style={styles.item}>
            <TouchableOpacity
              onPress={() => handlePressSpot(item)}
              style={styles.info}
            >
              <View style={styles.info}>
                <Text>{item.name}</Text>
                <Text>{item.category}</Text>
                <Text>{formatDate(item.date)}</Text>
                <Text style={styles.coords}>
                  {item.latitude.toFixed(4)}, {item.longitude.toFixed(4)}
                </Text>
              </View>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.deleteButton}
              onPress={() => deleteSpot(item.id)}
            >
              <Text style={styles.deleteText}>Delete</Text>
            </TouchableOpacity>
          </View>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#f8f8f8" },
  item: {
    flexDirection: "row",
    backgroundColor: "#fff",
    padding: 20,
    marginVertical: 8,
    marginHorizontal: 16,
    borderRadius: 10,
    justifyContent: "space-between",
    alignItems: "center",
    // Shadow for iOS
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    // Elevation for Android
    elevation: 2,
  },
  info: { flex: 1 },
  name: { fontSize: 18, fontWeight: "bold", color: "#333" },
  coords: { color: "#666", fontSize: 13, marginTop: 4 },
  deleteButton: {
    padding: 8,
  },
  deleteText: { color: "#FF3B30", fontWeight: "600" },
  emptyText: {
    textAlign: "center",
    marginTop: 50,
    color: "#999",
    fontSize: 16,
  },
});
