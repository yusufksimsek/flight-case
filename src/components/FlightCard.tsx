import { memo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import type { FlightDto } from '../api/types';
import { dayDifference, formatDuration, formatPrice, formatStops, formatTime } from '../domain/format';
import { FavoriteButton } from './FavoriteButton';
import { colors, spacing } from './theme';

type Props = { flight: FlightDto; onPress: (id: string) => void };

export const FlightCard = memo(function FlightCard({ flight, onPress }: Props) {
  const departure = formatTime(flight.departureAt);
  const arrival = formatTime(flight.arrivalAt);
  const nextDay = dayDifference(flight.departureAt, flight.arrivalAt);
  const duration = formatDuration(flight.durationMinutes);
  const stops = formatStops(flight.stops);
  const price = formatPrice(flight.priceMinor);

  return (
    <View style={styles.card}>
      <Pressable
        onPress={() => onPress(flight.id)}
        style={({ pressed }) => [styles.content, pressed && styles.pressed]}
        accessibilityRole="button"
        accessibilityHint="Uçuş detayını açar"
        accessibilityLabel={`${flight.airline} ${flight.flightNumber}, ${flight.origin.code} ${departure} kalkış, ${flight.destination.code} ${arrival} varış${nextDay > 0 ? ', ertesi gün' : ''}, ${duration}, ${stops}, ${price}`}
      >
        <View style={styles.row}>
          <Text style={styles.airline}>{flight.airline}</Text>
          <Text style={styles.flightNumber}>{flight.flightNumber}</Text>
        </View>

        <View style={styles.times}>
          <View>
            <Text style={styles.time}>{departure}</Text>
            <Text style={styles.code}>{flight.origin.code}</Text>
          </View>
          <View style={styles.middle}>
            <Text style={styles.meta}>{duration}</Text>
            <View style={styles.line} />
            <Text style={[styles.meta, flight.stops === 0 && styles.direct]}>{stops}</Text>
          </View>
          <View style={styles.alignEnd}>
            <Text style={styles.time}>
              {arrival}
              {nextDay > 0 ? <Text style={styles.nextDay}> +{nextDay}</Text> : null}
            </Text>
            <Text style={styles.code}>{flight.destination.code}</Text>
          </View>
        </View>

        <Text style={styles.price}>{price}</Text>
      </Pressable>
      <FavoriteButton flightId={flight.id} />
    </View>
  );
});

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: colors.surface,
    borderRadius: 12,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
  },
  content: { flex: 1, padding: spacing.lg, paddingRight: 0, gap: spacing.md },
  pressed: { opacity: 0.7 },
  row: { flexDirection: 'row', justifyContent: 'space-between' },
  airline: { fontSize: 15, fontWeight: '600', color: colors.text },
  flightNumber: { fontSize: 14, color: colors.muted },
  times: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  time: { fontSize: 20, fontWeight: '700', color: colors.text },
  nextDay: { fontSize: 12, fontWeight: '600', color: colors.danger },
  code: { fontSize: 13, color: colors.muted },
  middle: { flex: 1, alignItems: 'center', paddingHorizontal: spacing.sm },
  line: { alignSelf: 'stretch', height: 1, backgroundColor: colors.border, marginVertical: spacing.xs },
  meta: { fontSize: 12, color: colors.muted },
  direct: { color: colors.text, fontWeight: '600' },
  alignEnd: { alignItems: 'flex-end' },
  price: { fontSize: 18, fontWeight: '700', color: colors.primary },
});
