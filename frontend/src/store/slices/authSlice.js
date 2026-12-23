import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { authService } from '../../services/authService';

export const fetchMe = createAsyncThunk('auth/me', async (_, { rejectWithValue }) => {
  try { return await authService.me(); } catch (e) { return rejectWithValue(e.response?.data?.message || 'Not authenticated'); }
});
export const loginUser = createAsyncThunk('auth/login', async (payload, { rejectWithValue }) => {
  try { return await authService.login(payload); } catch (e) { return rejectWithValue(e.response?.data?.message || 'Login failed'); }
});
export const registerUser = createAsyncThunk('auth/register', async (payload, { rejectWithValue }) => {
  try { return await authService.register(payload); } catch (e) { return rejectWithValue(e.response?.data?.message || 'Registration failed'); }
});
export const logoutUser = createAsyncThunk('auth/logout', async () => { await authService.logout(); return true; });

const slice = createSlice({
  name: 'auth',
  initialState: { user: null, status: 'idle', error: null },
  reducers: { setUser(state, action) { state.user = action.payload; } },
  extraReducers: (b) => {
    b.addCase(fetchMe.pending, (s) => { s.status = 'loading'; s.error = null; })
     .addCase(fetchMe.fulfilled, (s, a) => { s.user = a.payload?.data?.user || null; s.status = 'succeeded'; })
     .addCase(fetchMe.rejected, (s) => { s.user = null; s.status = 'succeeded'; })
     .addCase(loginUser.pending, (s) => { s.status = 'loading'; s.error = null; })
     .addCase(loginUser.fulfilled, (s, a) => { s.user = a.payload?.data?.user || null; s.status = 'succeeded'; s.error = null; })
     .addCase(loginUser.rejected, (s, a) => { s.error = a.payload; s.status = 'failed'; })
     .addCase(registerUser.fulfilled, (s) => { s.error = null; })
     .addCase(registerUser.rejected, (s, a) => { s.error = a.payload; })
     .addCase(logoutUser.fulfilled, (s) => { s.user = null; s.status = 'succeeded'; s.error = null; });
  },
});

export const { setUser } = slice.actions;
export default slice.reducer;
