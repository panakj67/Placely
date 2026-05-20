import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import axiosInstance from '../../api/axiosInstance';

export const analyzePerformance = createAsyncThunk(
  'mentor/analyze',
  async (_, { rejectWithValue }) => {
    try {
      const response = await axiosInstance.get('/api/mentor/analyze');
      return response.data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || 'Failed to analyze performance');
    }
  }
);

export const fetchConversations = createAsyncThunk(
  'mentor/fetchConversations',
  async (_, { rejectWithValue }) => {
    try {
      const response = await axiosInstance.get('/api/mentor/conversations');
      return response.data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || 'Failed to fetch conversations');
    }
  }
);

export const createConversation = createAsyncThunk(
  'mentor/createConversation',
  async (data, { rejectWithValue }) => {
    try {
      const response = await axiosInstance.post('/api/mentor/conversations', data);
      return response.data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || 'Failed to create conversation');
    }
  }
);

export const sendMessage = createAsyncThunk(
  'mentor/sendMessage',
  async (data, { rejectWithValue }) => {
    try {
      const response = await axiosInstance.post('/api/mentor/messages', data);
      return response.data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || 'Failed to send message');
    }
  }
);

export const chatWithMentor = createAsyncThunk(
  'mentor/chat',
  async (data, { rejectWithValue }) => {
    try {
      const response = await axiosInstance.post('/api/mentor/chat', data);
      return response.data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || 'Chat failed');
    }
  }
);

const initialState = {
  insights: null,
  conversations: [],
  currentConversation: null,
  chatMessages: [],
  isLoading: false,
  error: null,
};

const mentorSlice = createSlice({
  name: 'mentor',
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
    clearConversation: (state) => {
      state.currentConversation = null;
      state.chatMessages = [];
    },
    addChatMessage: (state, action) => {
      state.chatMessages.push(action.payload);
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(analyzePerformance.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(analyzePerformance.fulfilled, (state, action) => {
        state.isLoading = false;
        state.insights = action.payload;
      })
      .addCase(analyzePerformance.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })
      .addCase(fetchConversations.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(fetchConversations.fulfilled, (state, action) => {
        state.isLoading = false;
        state.conversations = action.payload;
      })
      .addCase(fetchConversations.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })
      .addCase(createConversation.fulfilled, (state, action) => {
        state.currentConversation = action.payload;
      })
      .addCase(sendMessage.fulfilled, (state, action) => {
        state.chatMessages.push(action.payload);
      })
      .addCase(chatWithMentor.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(chatWithMentor.fulfilled, (state, action) => {
        state.isLoading = false;
        state.chatMessages.push(action.payload);
      })
      .addCase(chatWithMentor.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      });
  },
});

export const { clearError, clearConversation, addChatMessage } = mentorSlice.actions;
export default mentorSlice.reducer;
