import { forwardRef, useImperativeHandle, useRef } from 'react';
import { Platform, StyleSheet, View } from 'react-native';
import MapView, { Marker, PROVIDER_GOOGLE, type Region } from 'react-native-maps';

import { PriceTag } from '@/components/ui/price-tag';
import { Colors } from '@/constants/theme';
import type { Coordinates, FeedListing } from '@/types/models';

export interface ListingsMapHandle {
  focus: (coordinate: Coordinates) => void;
}

export interface ListingsMapProps {
  listings: FeedListing[];
  selectedId: string | null;
  initialRegion: Region;
  onSelect: (listing: FeedListing) => void;
  onMapPress: () => void;
}

export const ListingsMap = forwardRef<ListingsMapHandle, ListingsMapProps>(function ListingsMap(
  { listings, selectedId, initialRegion, onSelect, onMapPress },
  ref,
) {
  const mapRef = useRef<MapView>(null);

  useImperativeHandle(ref, () => ({
    focus: (coordinate) =>
      mapRef.current?.animateToRegion(
        { ...coordinate, latitudeDelta: 0.012, longitudeDelta: 0.012 },
        450,
      ),
  }));

  return (
    <MapView
      ref={mapRef}
      style={StyleSheet.absoluteFill}
      initialRegion={initialRegion}
      provider={Platform.OS === 'android' ? PROVIDER_GOOGLE : undefined}
      onPress={onMapPress}
      showsUserLocation
      showsMyLocationButton={false}
      showsPointsOfInterests={false}>
      {listings.map((listing) => {
        const selected = listing.id === selectedId;
        return (
          <Marker
            key={listing.id}
            coordinate={listing.coordinate}
            onPress={(e) => {
              e.stopPropagation();
              onSelect(listing);
            }}
            tracksViewChanges={selected}
            zIndex={selected ? 2 : 1}
            accessibilityLabel={`${listing.title}, $${listing.pricePerDay} per day`}>
            <View style={[styles.pin, selected && styles.pinSelected]}>
              <PriceTag amount={listing.pricePerDay} size="sm" tilt={selected} />
            </View>
          </Marker>
        );
      })}
    </MapView>
  );
});

const styles = StyleSheet.create({
  pin: {
    padding: 2,
    borderRadius: 12,
  },
  pinSelected: {
    backgroundColor: Colors.coral,
    transform: [{ scale: 1.12 }],
  },
});
