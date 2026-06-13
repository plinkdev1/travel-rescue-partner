import React from "react";
import { View } from "react-native";

export type MapMarker = { id: string; lat: number; lng: number; color?: string; kind?: "agent" | "dest" };
export type MapViewProps = {
  center: { lat: number; lng: number };
  zoom?: number;
  markers: MapMarker[];
  tint?: string;
};

export default function MapView(_props: MapViewProps) {
  return <View style={{ flex: 1, backgroundColor: "#ECEAFE" }} />;
}
