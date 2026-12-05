import { useHeaderHeight } from 'expo-router/react-navigation';
import { Platform } from 'react-native';

// From iOS 26 the native header floats over the screen (Liquid Glass), so content must start below it.
const HEADER_OVERLAPS_CONTENT = Platform.OS === 'ios' && parseInt(String(Platform.Version), 10) >= 26;

/** Top padding a Stack screen needs so its content is not hidden under the header. */
export function useHeaderOverlapInset(): number {
  const headerHeight = useHeaderHeight();
  return HEADER_OVERLAPS_CONTENT ? headerHeight : 0;
}
