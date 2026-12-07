import {TOKEN_KEY} from '@env';
import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';

// expo-secure-store has no web version; the web build (used for UI work) keeps the token in localStorage.
const store = Platform.OS === 'web'
    ? {
        setItemAsync: async (key, value) => localStorage.setItem(key, value),
        getItemAsync: async (key) => localStorage.getItem(key),
        deleteItemAsync: async (key) => localStorage.removeItem(key),
    }
    : SecureStore;

export const saveAuthToken = async (token) => {
    try{
        const sessionString = JSON.stringify(token);
        await store.setItemAsync(TOKEN_KEY, sessionString);
        console.log('Token saved securely with Expo SecureStore!');
    }catch(err){
        console.error('Failed to save the token securely', err);
    }
}


export const getAuthToken = async () => {
    try{
        const sessionString = await store.getItemAsync(TOKEN_KEY);
        if (sessionString) {
          return JSON.parse(sessionString);
        }
         return null;
    }catch(err){
        console.error('Failed to get the token securely', err);
    }
}

// App language ("en" | "my" | "th"), stored the same way as the token so web and native share one path.
export const getLanguage = () => store.getItemAsync('docora_lang').catch(() => null);
export const saveLanguage = (code) => store.setItemAsync('docora_lang', code).catch(() => {});

export const deleteAuthToken = async () => {
    try{
        await store.deleteItemAsync(TOKEN_KEY);
        console.log('Token deleted securely with Expo SecureStore!');
    }catch(err){
        console.error('Failed to delete the token securely', err);
    }
}

