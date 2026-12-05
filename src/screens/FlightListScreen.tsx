import { useHeaderHeight } from 'expo-router/react-navigation';
import { ActivityIndicator, FlatList, Platform, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { FlightCard } from '../components/FlightCard';
import { ListControls } from '../components/ListControls';
import { ActionButton, LoadingView, MessageView } from '../components/StateViews';
import { colors, spacing } from '../components/theme';
import { useFlightList } from '../features/flightList/useFlightList';

const HEADER_OVERLAPS_CONTENT = Platform.OS === 'ios' && parseInt(String(Platform.Version), 10) >= 26;

export function FlightListScreen() {
  const insets = useSafeAreaInsets();
  const headerHeight = useHeaderHeight();
  const { query, items, total, view, setSort, setOnlyDirect, loadMore, retry } = useFlightList();

  const renderContent = () => {
    switch (view.kind) {
      case 'initialLoading':
        return <LoadingView label="Uçuşlar yükleniyor…" />;
      case 'initialError':
        return (
          <MessageView
            tone="error"
            title="Uçuşlar yüklenemedi"
            description={view.message}
            actionLabel="Tekrar dene"
            onAction={retry}
          />
        );
      case 'empty':
        return query.onlyDirect ? (
          <MessageView
            title="Direkt uçuş bulunamadı"
            description="Aktarmalı uçuşları da görmek için filtreyi kaldırabilirsin."
            actionLabel="Filtreyi temizle"
            onAction={() => setOnlyDirect(false)}
          />
        ) : (
          <MessageView title="Uçuş bulunamadı" description="Bu rota için gösterilecek uçuş yok." />
        );
      case 'list':
        return (
          <FlatList
            data={items}
            keyExtractor={(f) => f.id}
            renderItem={({ item }) => <FlightCard flight={item} />}
            ItemSeparatorComponent={Separator}
            onEndReached={loadMore}
            onEndReachedThreshold={0.5}
            contentContainerStyle={[styles.listContent, { paddingBottom: spacing.lg + insets.bottom }]}
            ListFooterComponent={
              view.loadingMore ? (
                <ActivityIndicator
                  style={styles.footer}
                  color={colors.primary}
                  accessibilityLabel="Daha fazla uçuş yükleniyor"
                />
              ) : view.loadMoreError ? (
                <View style={styles.footer}>
                  <Text style={styles.footerError}>{view.loadMoreError}</Text>
                  <ActionButton label="Tekrar dene" onPress={retry} />
                </View>
              ) : undefined
            }
          />
        );
    }
  };

  return (
    <View style={[styles.screen, { paddingTop: HEADER_OVERLAPS_CONTENT ? headerHeight : 0 }]}>
      <View style={styles.header}>
        <ListControls
          sort={query.sort}
          onlyDirect={query.onlyDirect}
          onSortChange={setSort}
          onOnlyDirectChange={setOnlyDirect}
        />
        <Text style={styles.total} accessibilityLiveRegion="polite">
          {view.kind === 'initialLoading' || view.kind === 'initialError' || total === null
            ? ' '
            : `${total} uçuş bulundu`}
        </Text>
      </View>
      {renderContent()}
    </View>
  );
}

const Separator = () => <View style={{ height: spacing.md }} />;

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  header: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
    paddingBottom: spacing.sm,
    gap: spacing.sm,
    backgroundColor: colors.background,
  },
  total: { fontSize: 14, color: colors.muted },
  listContent: { paddingHorizontal: spacing.lg, paddingTop: spacing.xs },
  footer: { paddingVertical: spacing.xl, alignItems: 'center', gap: spacing.sm },
  footerError: { color: colors.danger, textAlign: 'center' },
});
