import { Platform } from 'react-native';
import * as Notifications from 'expo-notifications';

// Foreground notifications should still surface an alert + sound.
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: false,
    shouldSetBadge: false,
  }),
});

/**
 * Ask the user for notification permissions (no-op if already granted).
 * @returns {Promise<boolean>} whether permission is granted
 */
export const requestNotificationPermissions = async () => {
  try {
    if (Platform.OS === 'android') {
      await Notifications.setNotificationChannelAsync('budget-alerts', {
        name: 'Budget Alerts',
        importance: Notifications.AndroidImportance.HIGH,
      });
    }

    const { status: existing } = await Notifications.getPermissionsAsync();
    let finalStatus = existing;

    if (existing !== 'granted') {
      const { status } = await Notifications.requestPermissionsAsync();
      finalStatus = status;
    }
    return finalStatus === 'granted';
  } catch (e) {
    return false;
  }
};

/**
 * Fire a local budget warning notification. Falls back silently if
 * notifications are unavailable on the platform (e.g. web).
 */
export const sendBudgetNotification = async (title, body) => {
  try {
    await Notifications.scheduleNotificationAsync({
      content: { title, body },
      trigger: null, // deliver immediately
    });
  } catch (e) {
    // Notifications are best-effort; never crash the UI for them.
  }
};
