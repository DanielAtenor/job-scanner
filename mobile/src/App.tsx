/**
 * Main App Component
 */

import React, { useEffect } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import { Provider } from 'react-redux';
import { store } from './store';
import { firebaseService } from './services/firebase';
import { SearchScreen } from './screens/SearchScreen';
import { ResultsScreen } from './screens/ResultsScreen';

const Stack = createStackNavigator();

export default function App() {
  useEffect(() => {
    // Initialize Firebase on app launch
    firebaseService.initialize().catch((error) => {
      console.error('Failed to initialize Firebase:', error);
    });
  }, []);

  return (
    <Provider store={store}>
      <NavigationContainer>
        <Stack.Navigator
          screenOptions={{
            headerShown: false,
            animationEnabled: true,
          }}
        >
          <Stack.Screen name="Search" component={SearchScreen} />
          <Stack.Screen
            name="Results"
            component={ResultsScreen}
            options={{
              animationEnabled: true,
            }}
          />
        </Stack.Navigator>
      </NavigationContainer>
    </Provider>
  );
}
