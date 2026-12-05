import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import type { Airport, FlightDto } from '../api/types';
import { FavoriteButton } from '../components/FavoriteButton';
import { LoadingView, MessageView } from '../components/StateViews';
import { colors, spacing } from '../components/theme';
import { useHeaderOverlapInset } from '../components/useHeaderOverlapInset';
import { formatBaggage, formatDate, formatDuration, formatPrice, formatStops, formatTime } from '../domain/format';
import { useFlightDetail } from '../features/flightDetail/useFlightDetail';

type Props = { id: string };

export function FlightDetailScreen({ id }: Props) {
  const headerInset = useHeaderOverlapInset();
  const { state, retry } = useFlightDetail(id);

  const renderContent = () => {
    switch (state.kind) {
      case 'loading':
        return <LoadingView label="Uçuş yükleniyor…" />;
      case 'error':
        return (
          <MessageView
            tone="error"
            title="Uçuş yüklenemedi"
            description={state.message}
            actionLabel="Tekrar dene"
            onAction={retry}
          />
        );
      case 'loaded':
        return <FlightDetails flight={state.flight} />;
    }
  };

  return <View style={[styles.screen, { paddingTop: headerInset }]}>{renderContent()}</View>;
}

function FlightDetails({ flight }: { flight: FlightDto }) {
  const insets = useSafeAreaInsets();

  return (
    <ScrollView contentContainerStyle={[styles.content, { paddingBottom: spacing.xl + insets.bottom }]}>
      <View style={[styles.card, styles.summary]}>
        <View style={styles.summaryInfo}>
          <View style={styles.row}>
            <Text style={styles.airline}>{flight.airline}</Text>
            <Text style={styles.flightNumber}>{flight.flightNumber}</Text>
          </View>
          <Text style={styles.price}>{formatPrice(flight.priceMinor)}</Text>
        </View>
        <FavoriteButton flightId={flight.id} />
      </View>

      <View style={styles.card}>
        <Endpoint label="Kalkış" iso={flight.departureAt} airport={flight.origin} />
        <View style={styles.divider} />
        <Endpoint label="Varış" iso={flight.arrivalAt} airport={flight.destination} />
      </View>

      <View style={styles.card}>
        <InfoRow label="Süre" value={formatDuration(flight.durationMinutes)} />
        <InfoRow label="Aktarma" value={formatStops(flight.stops)} />
        <InfoRow label="Bagaj" value={formatBaggage(flight.baggageKg)} />
      </View>
    </ScrollView>
  );
}

/** Departure or arrival: time, airport and date. */
function Endpoint({ label, iso, airport }: { label: string; iso: string; airport: Airport }) {
  const time = formatTime(iso);
  const date = formatDate(iso);

  return (
    <View
      style={styles.endpoint}
      accessible
      accessibilityLabel={`${label}: ${airport.name} (${airport.code}), ${date}, saat ${time}`}
    >
      <Text style={styles.label}>{label}</Text>
      <View style={styles.row}>
        <Text style={styles.time}>{time}</Text>
        <Text style={styles.code}>{airport.code}</Text>
      </View>
      <Text style={styles.airport}>
        {airport.name}, {airport.city}
      </Text>
      <Text style={styles.date}>{date}</Text>
    </View>
  );
}

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.infoRow} accessible accessibilityLabel={`${label}: ${value}`}>
      <Text style={styles.label}>{label}</Text>
      <Text style={styles.value}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  content: { padding: spacing.lg, gap: spacing.md },
  card: {
    backgroundColor: colors.surface,
    borderRadius: 12,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
    padding: spacing.lg,
    gap: spacing.sm,
  },
  summary: { flexDirection: 'row', alignItems: 'center' },
  summaryInfo: { flex: 1, gap: spacing.sm },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline' },
  airline: { fontSize: 18, fontWeight: '700', color: colors.text },
  flightNumber: { fontSize: 15, color: colors.muted },
  price: { fontSize: 22, fontWeight: '700', color: colors.primary },
  endpoint: { gap: spacing.xs },
  label: { fontSize: 13, color: colors.muted },
  time: { fontSize: 24, fontWeight: '700', color: colors.text },
  code: { fontSize: 16, fontWeight: '600', color: colors.text },
  airport: { fontSize: 15, color: colors.text },
  date: { fontSize: 14, color: colors.muted },
  divider: { height: StyleSheet.hairlineWidth, backgroundColor: colors.border, marginVertical: spacing.sm },
  infoRow: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: spacing.xs },
  value: { fontSize: 15, fontWeight: '600', color: colors.text },
});
