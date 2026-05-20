import { configureStore } from '@reduxjs/toolkit';
import authReducer from '../features/auth/authSlice';
import profileReducer from '../features/profile/profileSlice';
import problemsReducer from '../features/problems/problemsSlice';
import aptitudeReducer from '../features/aptitude/aptitudeSlice';
import mockReducer from '../features/mock/mockSlice';
import mentorReducer from '../features/mentor/mentorSlice';
import adminReducer from '../features/admin/adminSlice';

export const store = configureStore({
  reducer: {
    auth: authReducer,
    profile: profileReducer,
    problems: problemsReducer,
    aptitude: aptitudeReducer,
    mock: mockReducer,
    mentor: mentorReducer,
    admin: adminReducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: {
        ignoredActions: ['auth/logout/fulfilled'],
        ignoredPaths: ['auth.error', 'profile.error'],
      },
    }),
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
