import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import axiosInstance from '../../api/axiosInstance';

export const fetchMocks = createAsyncThunk(
  'mock/fetchAll',
  async (_, { rejectWithValue }) => {
    try {
      const response = await axiosInstance.get('/api/mock');
      return response.data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || 'Failed to fetch mocks');
    }
  }
);

export const startMock = createAsyncThunk(
  'mock/start',
  async (testId, { rejectWithValue }) => {
    try {
      const response = await axiosInstance.post('/api/mock/start', { testId });
      return response.data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || 'Failed to start mock');
    }
  }
);

export const getMockState = createAsyncThunk(
  'mock/getState',
  async (attemptId, { rejectWithValue }) => {
    try {
      const response = await axiosInstance.post('/api/mock/state', { attemptId });
      return response.data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || 'Failed to fetch mock state');
    }
  }
);

export const submitMock = createAsyncThunk(
  'mock/submit',
  async (data, { rejectWithValue }) => {
    try {
      const response = await axiosInstance.post('/api/mock/submit', data);
      return response.data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || 'Submission failed');
    }
  }
);

export const fetchMockResult = createAsyncThunk(
  'mock/fetchResult',
  async (attemptId, { rejectWithValue }) => {
    try {
      const response = await axiosInstance.get(`/api/mock/result/${attemptId}`);
      return response.data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || 'Failed to fetch result');
    }
  }
);

const initialState = {
  mocks: [],
  currentAttempt: null,
  mockState: null,
  submitResult: null,
  result: null,
  isLoading: false,
  error: null,
};

const mockSlice = createSlice({
  name: 'mock',
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
    clearCurrentAttempt: (state) => {
      state.currentAttempt = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchMocks.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchMocks.fulfilled, (state, action) => {
        state.isLoading = false;
        state.mocks = action.payload;
      })
      .addCase(fetchMocks.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })
      .addCase(startMock.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(startMock.fulfilled, (state, action) => {
        state.isLoading = false;
        state.currentAttempt = action.payload;
      })
      .addCase(startMock.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })
      .addCase(getMockState.fulfilled, (state, action) => {
        state.mockState = action.payload;
      })
      .addCase(submitMock.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(submitMock.fulfilled, (state, action) => {
        state.isLoading = false;
        state.submitResult = action.payload;
      })
      .addCase(submitMock.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })
      .addCase(fetchMockResult.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(fetchMockResult.fulfilled, (state, action) => {
        state.isLoading = false;
        state.result = action.payload;
      })
      .addCase(fetchMockResult.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      });
  },
});

export const { clearError, clearCurrentAttempt } = mockSlice.actions;
export default mockSlice.reducer;
