import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import axiosInstance from '../../api/axiosInstance';

export const fetchAdminMcqs = createAsyncThunk(
  'admin/fetchMcqs',
  async (_, { rejectWithValue }) => {
    try {
      const response = await axiosInstance.get('/api/admin/mcqs');
      return response.data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || 'Failed to fetch MCQs');
    }
  }
);

export const createAdminMcq = createAsyncThunk(
  'admin/createMcq',
  async (data, { rejectWithValue }) => {
    try {
      const response = await axiosInstance.post('/api/admin/mcqs', data);
      return response.data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || 'Failed to create MCQ');
    }
  }
);

export const fetchAdminProblems = createAsyncThunk(
  'admin/fetchProblems',
  async (_, { rejectWithValue }) => {
    try {
      const response = await axiosInstance.get('/api/admin/problems');
      return response.data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || 'Failed to fetch problems');
    }
  }
);

export const createAdminProblem = createAsyncThunk(
  'admin/createProblem',
  async (data, { rejectWithValue }) => {
    try {
      const response = await axiosInstance.post('/api/admin/problems', data);
      return response.data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || 'Failed to create problem');
    }
  }
);

export const fetchAdminMocks = createAsyncThunk(
  'admin/fetchMocks',
  async (_, { rejectWithValue }) => {
    try {
      const response = await axiosInstance.get('/api/admin/mocks');
      return response.data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || 'Failed to fetch mocks');
    }
  }
);

export const createAdminMock = createAsyncThunk(
  'admin/createMock',
  async (data, { rejectWithValue }) => {
    try {
      const response = await axiosInstance.post('/api/admin/mocks', data);
      return response.data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || 'Failed to create mock');
    }
  }
);

export const fetchAdminUsers = createAsyncThunk(
  'admin/fetchUsers',
  async (_, { rejectWithValue }) => {
    try {
      const response = await axiosInstance.get('/api/admin/users');
      return response.data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || 'Failed to fetch users');
    }
  }
);

export const fetchAdminCategories = createAsyncThunk(
  'admin/fetchCategories',
  async (_, { rejectWithValue }) => {
    try {
      const response = await axiosInstance.get('/api/admin/categories');
      return response.data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || 'Failed to fetch categories');
    }
  }
);

export const createAdminCategory = createAsyncThunk(
  'admin/createCategory',
  async (data, { rejectWithValue }) => {
    try {
      const response = await axiosInstance.post('/api/admin/categories/aptitude', data);
      return response.data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || 'Failed to create category');
    }
  }
);

const initialState = {
  mcqs: [],
  problems: [],
  mocks: [],
  users: [],
  categories: [],
  isLoading: false,
  error: null,
};

const adminSlice = createSlice({
  name: 'admin',
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchAdminMcqs.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchAdminMcqs.fulfilled, (state, action) => {
        state.isLoading = false;
        state.mcqs = action.payload;
      })
      .addCase(fetchAdminMcqs.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })
      .addCase(createAdminMcq.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(createAdminMcq.fulfilled, (state, action) => {
        state.isLoading = false;
        state.mcqs.push(action.payload);
      })
      .addCase(createAdminMcq.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })
      .addCase(fetchAdminProblems.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(fetchAdminProblems.fulfilled, (state, action) => {
        state.isLoading = false;
        state.problems = action.payload;
      })
      .addCase(fetchAdminProblems.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })
      .addCase(createAdminProblem.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(createAdminProblem.fulfilled, (state, action) => {
        state.isLoading = false;
        state.problems.push(action.payload);
      })
      .addCase(createAdminProblem.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })
      .addCase(fetchAdminMocks.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(fetchAdminMocks.fulfilled, (state, action) => {
        state.isLoading = false;
        state.mocks = action.payload;
      })
      .addCase(fetchAdminMocks.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })
      .addCase(createAdminMock.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(createAdminMock.fulfilled, (state, action) => {
        state.isLoading = false;
        state.mocks.push(action.payload);
      })
      .addCase(createAdminMock.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })
      .addCase(fetchAdminUsers.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(fetchAdminUsers.fulfilled, (state, action) => {
        state.isLoading = false;
        state.users = action.payload;
      })
      .addCase(fetchAdminUsers.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })
      .addCase(fetchAdminCategories.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(fetchAdminCategories.fulfilled, (state, action) => {
        state.isLoading = false;
        state.categories = action.payload;
      })
      .addCase(fetchAdminCategories.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })
      .addCase(createAdminCategory.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(createAdminCategory.fulfilled, (state, action) => {
        state.isLoading = false;
        state.categories.push(action.payload);
      })
      .addCase(createAdminCategory.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      });
  },
});

export const { clearError } = adminSlice.actions;
export default adminSlice.reducer;
