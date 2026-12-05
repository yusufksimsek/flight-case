import { router } from 'expo-router';
import { useCallback } from 'react';
import { FlatList, StyleSheet, View } from 'react-native';

import { FlightCard } from '../components/FlightCard';
import { LoadingView, MessageView } from '../components/StateViews';
import { colors, spacing } from '../components/theme';
import { useFavoriteFlights } from '../features/favorites/useFavoriteFlights';

export function FavoritesScreen() {
  const { state, retry } = useFavoriteFlights();

  const openDetail = useCallback((id: string) => {
    router.push({ pathname: '/flights/[id]', params: { id } });
  }, []);

  const renderContent = () => {
    switch (state.kind) {
      case 'loading':
        return <LoadingView label="Favoriler yükleniyor…" />;
      case 'error':
        return (
          <MessageView
            tone="error"
            title="Favoriler yüklenemedi"
            description={state.message}
            actionLabel="Tekrar dene"
            onAction={retry}
          />
        );
      case 'loaded':
        if (state.flights.length === 0) {
          return (
            <MessageView
              title="Henüz favori uçuşun yok"
              description="Beğendiğin uçuşları kalp simgesine dokunarak buraya ekleyebilirsin."
            />
          );
        }
        return (
          <FlatList
            data={state.flights}
            keyExtractor={(f) => f.id}
            renderItem={({ item }) => <FlightCard flight={item} onPress={openDetail} />}
            ItemSeparatorComponent={Separator}
            contentContainerStyle={styles.listContent}
          />
        );
    }
  };

  return <View style={styles.screen}>{renderContent()}</View>;
}

const Separator = () => <View style={{ height: spacing.md }} />;

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  listContent: { padding: spacing.lg },
});
