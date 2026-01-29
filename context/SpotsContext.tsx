import AsyncStorage from "@react-native-async-storage/async-storage";
import { createContext, useContext, useEffect, useRef, useState } from "react";
import { Alert } from "react-native";

export type Category = "Fruit" | "Herb" | "Other";

export interface ForageSpot {
  id: string;
  name: string;
  latitude: number;
  longitude: number;
  category: Category;
  date: string;
  image?: string;
}

interface SpotsContextType {
  spots: ForageSpot[];
  setSpots: React.Dispatch<React.SetStateAction<ForageSpot[]>>;
  deleteSpot: (id: string) => void;
  jumpToSpot: { lat: number; lng: number } | null;
  setJumpToSpot: React.Dispatch<
    React.SetStateAction<{ lat: number; lng: number } | null>
  >;
}

export const SpotsContext = createContext<SpotsContextType | undefined>(
  undefined,
);

export const SpotsProvider = ({ children }: { children: React.ReactNode }) => {
  const [spots, setSpots] = useState<ForageSpot[]>([]);
  const [jumpToSpot, setJumpToSpot] = useState<{
    lat: number;
    lng: number;
  } | null>(null);

  const isLoaded = useRef(false);

  useEffect(() => {
    // Get saved spots from local storage on start up
    const loadSpots = async () => {
      const savedSpots = await AsyncStorage.getItem("@saved_spots");
      if (savedSpots !== null) {
        setSpots(JSON.parse(savedSpots));
      }
      isLoaded.current = true;
    };
    loadSpots();
  }, []);

  // Save new spot to disk when spot list changes
  useEffect(() => {
    if (isLoaded.current) {
      AsyncStorage.setItem("@saved_spots", JSON.stringify(spots));
      console.log("Spots saved to disk");
    }
  }, [spots]);

  // Delete Spot
  const deleteSpot = (id: string) => {
    Alert.alert("Delete Spot", "Are you sure you want to remove this spot?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: () => {
          const updatedSpots = spots.filter((spot) => spot.id !== id);
          setSpots(updatedSpots);
        },
      },
    ]);
  };

  return (
    <SpotsContext.Provider
      value={{ spots, setSpots, deleteSpot, jumpToSpot, setJumpToSpot }}
    >
      {children}
    </SpotsContext.Provider>
  );
};

export const useSpots = () => {
  const context = useContext(SpotsContext);
  if (!context) {
    throw new Error("useSpots must be used within a SpotsProvider");
  }
  return context;
};
