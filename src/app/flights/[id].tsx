import { useLocalSearchParams } from 'expo-router';

import { FlightDetailScreen } from '../../screens/FlightDetailScreen';

export default function FlightDetailRoute() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return <FlightDetailScreen id={id} />;
}
