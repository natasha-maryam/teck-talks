import { createSlice, createAsyncThunk } from '@reduxjs/toolkit'
import api from '../../api/axios.js'
import toast from 'react-hot-toast'

const initialState = {
    value: null,
    loading: false,
    error: null
}

export const fetchUser = createAsyncThunk('user/fetchUser', async (token) => {
    const {data} = await api.get('/api/user/data', {
        headers: {Authorization: `Bearer ${token}`}
    })
    return data.success ? data.user : null
})

export const syncUser = createAsyncThunk('user/syncUser', async ({userData, token}) => {
    const {data} = await api.post('/api/user/sync', userData, {
        headers: {Authorization: `Bearer ${token}`}
    })
    if(!data.success){
        throw new Error(data.message || 'Unable to sync user')
    }
    return data.user
})

export const updateUser = createAsyncThunk('user/update', async ({userData, token}) => {
    const {data} = await api.post('/api/user/update', userData, {
        headers: {Authorization: `Bearer ${token}`}
    })
    if(data.success){
        toast.success(data.message)
        return data.user
    }else{
        toast.error(data.message)
        return null
    }
})

const userSlice = createSlice({
    name: 'user',
    initialState,
    reducers: {
        setUser: (state, action)=>{
            state.value = action.payload
            state.loading = false
            state.error = null
        },
        clearUser: (state)=>{
            state.value = null
            state.loading = false
            state.error = null
        },
    },
    extraReducers: (builder) =>{
       builder.addCase(fetchUser.pending, (state)=>{
        state.loading = true;
        state.error = null;
       })
       builder.addCase(fetchUser.fulfilled, (state, action)=>{
          state.value = action.payload
          state.loading = false
          state.error = null
       }).addCase(fetchUser.rejected, (state, action)=>{
          state.loading = false
          state.error = action.error.message
       }).addCase(syncUser.pending, (state)=>{
          state.loading = true
          state.error = null
       }).addCase(syncUser.fulfilled, (state, action)=>{
          state.value = action.payload
          state.loading = false
          state.error = null
       }).addCase(syncUser.rejected, (state, action)=>{
          state.loading = false
          state.error = action.error.message
       }).addCase(updateUser.fulfilled, (state, action)=>{
          state.value = action.payload
          state.loading = false
       })
    }
})

export const { setUser, clearUser } = userSlice.actions
export default userSlice.reducer