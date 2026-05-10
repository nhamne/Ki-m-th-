import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { examService } from '../../services';

export const fetchExams = createAsyncThunk('exam/fetchAll', async (params, { rejectWithValue }) => {
  try {
    const res = await examService.getAll(params);
    return res.data;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message);
  }
});

export const fetchExamById = createAsyncThunk('exam/fetchById', async (id, { rejectWithValue }) => {
  try {
    const res = await examService.getById(id);
    return res.data.data.exam;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message);
  }
});

const examSlice = createSlice({
  name: 'exam',
  initialState: {
    exams: [],
    currentExam: null,
    total: 0,
    isLoading: false,
    error: null,
  },
  reducers: {
    clearCurrentExam: (state) => { state.currentExam = null; },
    clearError: (state) => { state.error = null; },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchExams.pending, (state) => { state.isLoading = true; })
      .addCase(fetchExams.fulfilled, (state, action) => {
        state.isLoading = false;
        state.exams = action.payload.data.exams;
        state.total = action.payload.total;
      })
      .addCase(fetchExams.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })
      .addCase(fetchExamById.pending, (state) => { state.isLoading = true; })
      .addCase(fetchExamById.fulfilled, (state, action) => {
        state.isLoading = false;
        state.currentExam = action.payload;
      })
      .addCase(fetchExamById.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      });
  },
});

export const { clearCurrentExam, clearError } = examSlice.actions;
export default examSlice.reducer;
