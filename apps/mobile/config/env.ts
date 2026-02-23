import Constants from 'expo-constants';
import { Platform } from 'react-native';

const getLocalApiUrl = () => {
    if (__DEV__) {
        // For Android Emulator
        if (Platform.OS === 'android') {
            return 'http://[IP_ADDRESS]';
        }

        // For iOS Simulator or physical device (using ip from hostUri)
        if (Constants.expoConfig?.hostUri) {
            const ip = Constants.expoConfig.hostUri.split(':')[0];
            return `http://${ip}:3000`;
        }
    }
    return 'http://localhost:3000';
};

export const API_URL = process.env.EXPO_PUBLIC_API_URL || process.env.API_URL || getLocalApiUrl();
