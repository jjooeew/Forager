import { Category, useSpots } from "@/context/SpotsContext";
import * as ImagePicker from "expo-image-picker";
import * as Location from "expo-location";
import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Button,
  Image,
  Modal,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { Dropdown } from "react-native-element-dropdown";
import MapView, { Callout, Marker } from "react-native-maps";

interface ForageSpot {
  id: string;
  name: string;
  latitude: number;
  longitude: number;
  category: Category;
  date: string;
  image?: string;
}

const categoryData: { label: Category; value: Category }[] = [
  { label: "Fruit", value: "Fruit" },
  { label: "Herb", value: "Herb" },
  { label: "Other", value: "Other" },
];

export default function App() {
  const { spots, setSpots, deleteSpot, jumpToSpot, setJumpToSpot } = useSpots();

  const [location, setLocation] = useState<Location.LocationObject | null>(
    null,
  );
  const [loading, setLoading] = useState(true);
  const [modalVisible, setModalVisible] = useState(false);
  const [newSpotName, setNewSpotName] = useState("");
  const [category, setCategory] = useState<Category>("Other");
  const [image, setImage] = useState<string | null>(null);

  const mapRef = React.useRef<MapView>(null);

  useEffect(() => {
    (async () => {
      let { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== "granted") {
        Alert.alert("Permission Required");
        setLoading(false);
        return;
      }
      let currentLocation = await Location.getCurrentPositionAsync({});
      setLocation(currentLocation);
      setLoading(false);
    })();
  }, []);

  useEffect(() => {
    console.log("Location selected");
    if (jumpToSpot && mapRef.current) {
      mapRef.current.animateToRegion(
        {
          latitude: jumpToSpot.lat,
          longitude: jumpToSpot.lng,
          latitudeDelta: 0.01,
          longitudeDelta: 0.01,
        },
        1000,
      );

      setJumpToSpot(null);
    }
  }, [jumpToSpot]);

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#00ff00" />
      </View>
    );
  }

  //Open Modal
  const openAddModal = () => {
    if (location) {
      setModalVisible(true);
    } else {
      Alert.alert("Waiting for GPS signal...");
    }
  };

  // Add spot
  const saveSpot = () => {
    if (newSpotName.trim() === "") {
      Alert.alert("Please give the spot a name!");
      return;
    }

    const newSpot: ForageSpot = {
      id: Date.now().toString(),
      name: newSpotName,
      latitude: location!.coords.latitude,
      longitude: location!.coords.longitude,
      category: category,
      date: Date.now().toString(),
      image: image || undefined,
    };

    setSpots([...spots, newSpot]);
    setImage(null);
    setNewSpotName("");
    setCategory("Other");
    setModalVisible(false);
  };

  // Re-center map
  const recenter = () => {
    if (location && mapRef.current) {
      mapRef.current.animateToRegion(
        {
          latitude: location.coords.latitude,
          longitude: location.coords.longitude,
          latitudeDelta: 0.01,
          longitudeDelta: 0.01,
        },
        1000,
      );
    } else {
      Alert.alert("Waiting for GPS signal...");
    }
  };

  // Add image
  const takePhoto = async () => {
    const permissionResult = await ImagePicker.requestCameraPermissionsAsync();

    if (permissionResult.granted === false) {
      Alert.alert("Permission Required", "Need camera access to take photo");
      return;
    }

    const result = await ImagePicker.launchCameraAsync({
      allowsEditing: true,
      aspect: [4, 3],
      quality: 0.5,
    });

    if (!result.canceled) {
      setImage(result.assets[0].uri);
    }
  };

  return (
    <View style={styles.container}>
      <MapView
        ref={mapRef}
        style={styles.map}
        showsUserLocation
        initialRegion={{
          latitude: location?.coords.latitude || 0,
          longitude: location?.coords.longitude || 0,
          latitudeDelta: 0.01,
          longitudeDelta: 0.01,
        }}
      >
        {spots.map((spot: ForageSpot) => (
          <Marker
            key={spot.id}
            coordinate={{ latitude: spot.latitude, longitude: spot.longitude }}
            title="Forage Spot"
          >
            <Callout onPress={() => deleteSpot(spot.id)}>
              <View style={styles.callout}>
                <Text style={styles.calloutTitle}>{spot.name}</Text>
                <Text style={styles.calloutDelete}>Tap to delete</Text>
              </View>
            </Callout>
          </Marker>
        ))}
      </MapView>

      <TouchableOpacity style={styles.recenterButton} onPress={recenter}>
        <Text style={styles.buttonText}>🎯 Recenter</Text>
      </TouchableOpacity>

      <TouchableOpacity style={styles.button} onPress={openAddModal}>
        <Text style={styles.buttonText}>+ Add Spot</Text>
      </TouchableOpacity>

      <Modal
        animationType="slide"
        transparent={true}
        visible={modalVisible}
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalView}>
            <Text style={styles.modalTitle}>What did you find?</Text>
            <TextInput
              style={styles.input}
              placeholder="e.g. Fejoa Tree"
              value={newSpotName}
              onChangeText={setNewSpotName}
              autoFocus={true}
            />

            <Dropdown
              style={styles.dropdown}
              placeholderStyle={styles.placeholderStyle}
              selectedTextStyle={styles.selectedTextStyle}
              data={categoryData}
              labelField={"label"}
              valueField={"value"}
              placeholder="Select category"
              value={category}
              onChange={(item) => {
                setCategory(item.value);
              }}
            />

            <View style={styles.modalButtons}>
              <TouchableOpacity style={styles.photoButton} onPress={takePhoto}>
                <Text style={styles.photoButtonText}>
                  {image ? "📸 Photo Attached!" : "📷 Take a Photo"}
                </Text>
              </TouchableOpacity>

              {image && (
                <Image source={{ uri: image }} style={styles.previewImage} />
              )}

              <Button
                title="Cancel"
                color="red"
                onPress={() => setModalVisible(false)}
              />
              <Button title="Save Spot" onPress={saveSpot} />
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  map: {
    width: "100%",
    height: "100%",
  },
  center: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  button: {
    position: "absolute",
    bottom: 40,
    backgroundColor: "#228B22",
    paddingVertical: 15,
    paddingHorizontal: 25,
    alignSelf: "center",
    // shadowColor: '#000',
    // shadowOffset: { width: 0, height: 2 },
    // shadowOpacity: 0.3,
    // shadowRadius: 3,
    // elevation: 5,
  },
  buttonText: {
    color: "white",
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "center",
    alignItems: "center",
  },
  modalView: {
    width: "80%",
    backgroundColor: "white",
    borderRadius: 20,
    padding: 25,
    alignItems: "center",
    elevation: 5,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: "bold",
    marginBottom: 15,
  },
  input: {
    width: "100%",
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 8,
    padding: 10,
    marginBottom: 20,
  },
  modalButtons: {
    flexDirection: "column",
    justifyContent: "space-between",
    width: "100%",
  },
  callout: {
    padding: 10,
    minWidth: 100,
    alignItems: "center",
  },
  calloutTitle: {
    fontWeight: "bold",
    fontSize: 16,
  },
  calloutDelete: {
    color: "red",
    fontSize: 12,
    marginTop: 5,
  },
  dropdown: {
    width: "100%",
    height: 50,
    borderColor: "#ccc",
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 8,
    marginBottom: 20,
  },
  placeholderStyle: {
    fontSize: 16,
    color: "#999",
  },
  selectedTextStyle: {
    fontSize: 16,
  },
  recenterButton: {
    position: "absolute",
    top: 20,
    right: 20,
    backgroundColor: "#228B22",
    padding: 12,
    borderRadius: 30,
    elevation: 5,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
  },

  photoButton: {
    backgroundColor: "#eee",
    padding: 10,
    borderRadius: 8,
    marginBottom: 15,
    width: "100%",
    alignItems: "center",
  },
  photoButtonText: {
    color: "#333",
    fontWeight: "bold",
  },
  previewImage: {
    alignSelf: "center",
    width: 250,
    height: 200,
    borderRadius: 8,
    marginBottom: 15,
  },
});
