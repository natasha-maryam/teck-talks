import { configureStore } from '@reduxjs/toolkit'
import userReducer from '../feactures/user/userSlice.js'
import connectionsReducer from '../feactures/connections/connectionsSlice.js'
import messagesReducer from '../feactures/messages/messagesSlice.js'


export const store = configureStore({
    reducer: {
        user: userReducer,
        connections: connectionsReducer,
        messages: messagesReducer
    }
})