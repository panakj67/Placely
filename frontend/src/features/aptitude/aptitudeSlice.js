import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import axiosInstance from '../../api/axiosInstance';

export const fetchCategories = createAsyncThunk(
  'aptitude/fetchCategories',
  async (_, { rejectWithValue }) => {
    try {
      const response = await axiosInstance.get('/api/aptitude/categories');
      return response.data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || 'Failed to fetch categories');
    }
  }
);

export const fetchQuestions = createAsyncThunk(
  'aptitude/fetchQuestions',
  async (filters, { rejectWithValue }) => {
    try {
      const params = new URLSearchParams();
      if (filters?.category) params.append('category', filters.category);
      if (filters?.topic) params.append('topic', filters.topic);
      if (filters?.difficulty) params.append('difficulty', filters.difficulty);
      if (filters?.limit) params.append('limit', filters.limit);
      if (filters?.offset) params.append('offset', filters.offset);

      const response = await axiosInstance.get(`/api/aptitude/questions?${params.toString()}`);
      return response.data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || 'Failed to fetch questions');
    }
  }
);

export const recordMcqAttempt = createAsyncThunk(
  'aptitude/recordAttempt',
  async (data, { rejectWithValue }) => {
    try {
      const response = await axiosInstance.post('/api/aptitude/attempt', data);
      return response.data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || 'Failed to record attempt');
    }
  }
);

export const fetchAptitudeStats = createAsyncThunk(
  'aptitude/fetchStats',
  async (_, { rejectWithValue }) => {
    try {
      const response = await axiosInstance.get('/api/aptitude/stats');
      return response.data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || 'Failed to fetch stats');
    }
  }
);

const initialState = {
  categories: [],
  questions: [],
  stats: null,
  isLoading: false,
  error: null,
  attemptResult: null,
};

const aptitudeSlice = createSlice({
  name: 'aptitude',
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
    clearQuestions: (state) => {
      state.questions = [];
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchCategories.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchCategories.fulfilled, (state, action) => {
        state.isLoading = false;
        state.categories = action.payload;
      })
      .addCase(fetchCategories.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })
      .addCase(fetchQuestions.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchQuestions.fulfilled, (state, action) => {
        state.isLoading = false;
        state.questions = action.payload;
      })
      .addCase(fetchQuestions.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })
      .addCase(recordMcqAttempt.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(recordMcqAttempt.fulfilled, (state, action) => {
        state.isLoading = false;
        state.attemptResult = action.payload;
      })
      .addCase(recordMcqAttempt.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })
      .addCase(fetchAptitudeStats.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(fetchAptitudeStats.fulfilled, (state, action) => {
        state.isLoading = false;
        state.stats = action.payload;
      })
      .addCase(fetchAptitudeStats.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      });
  },
});

export const { clearError, clearQuestions } = aptitudeSlice.actions;
export default aptitudeSlice.reducer;
