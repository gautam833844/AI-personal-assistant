import { Platform } from 'react-native';
import { registerRootComponent } from 'expo';
import App from './App';
import { widgetTaskHandler } from './src/widgets/widgetTaskHandler';

if (Platform.OS === 'android') {
  try {
    const { registerWidgetTaskHandler } = require('react-native-android-widget');
    registerWidgetTaskHandler(widgetTaskHandler);
  } catch {
    // Ignore when native widget module is not bundled (e.g. Expo Go)
  }
}

// registerRootComponent calls AppRegistry.registerComponent('main', () => App);
// It also ensures that whether you load the app in Expo Go or in a native build,
// the environment is set up appropriately
registerRootComponent(App);
