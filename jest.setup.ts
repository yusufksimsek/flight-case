// Tests have no phone storage, so use the in-memory AsyncStorage the package ships for Jest.
jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock'),
);
