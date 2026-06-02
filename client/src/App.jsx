import React from 'react'
import { Route, Routes } from 'react-router-dom'
import Login from './pages/Login'
import Feed from './pages/Feed'
import Messages from './pages/Messages'
import ChatBox from './pages/ChatBox'
import Connections from './pages/Connections'
import Discover from './pages/Discover'
import Profile from './pages/Profile'
import CreatePost from './pages/CreatePost'
import {useUser, useAuth} from '@clerk/react'
import  Layout  from './pages/Layout'
import {Toaster} from 'react-hot-toast'
import { useEffect } from 'react'
import {useDispatch} from 'react-redux'
import { clearUser, fetchUser, setUser, syncUser } from './feactures/user/userSlice'
import Loading from './components/Loading'

const getUsernameFromUser = (user) => {
  return user.username || user.emailAddresses?.[0]?.emailAddress?.split('@')[0] || user.id
}

const mapClerkUser = (user) => ({
  _id: user.id,
  email: user.emailAddresses?.[0]?.emailAddress || '',
  full_name: user.fullName || getUsernameFromUser(user),
  username: getUsernameFromUser(user),
  bio: 'Hey there! I am using PingUp.',
  profile_picture: user.imageUrl || '',
  cover_photo: '',
  location: '',
  followers: [],
  following: [],
  connections: [],
  posts: [],
  is_verified: true,
})

const App = () => {
  const {user, isLoaded} = useUser()
  const {getToken} = useAuth()

 const dispatch = useDispatch()

  useEffect(()=>{
    const fetchData = async () => {
      if(!isLoaded) return;
      if(!user) {
        dispatch(clearUser());
        return;
      }
     try {
      const token = await getToken();
      const backendUser = await dispatch(fetchUser(token)).unwrap();
      if(!backendUser){
        await dispatch(syncUser({userData: mapClerkUser(user), token})).unwrap();
      }
     } catch (error) {
      console.log("Error feteching user:", error)
      dispatch(setUser(mapClerkUser(user)));
     }
    };
    fetchData()
    
  },[dispatch, getToken, isLoaded, user])

  if(!isLoaded){
    return <Loading />
  }

  return (
    <>
    <Toaster />
     <Routes>
      <Route path='/' element={ !user ? <Login/>: <Layout/>}>
        <Route index element={<Feed/>}/>
         <Route path='messages' element={<Messages/>}/>
         <Route path='messages/:userId' element={<ChatBox/>}/>
         <Route path='connections' element={<Connections/>}/>
         <Route path='discover' element={<Discover/>}/>
         <Route path='profile' element={<Profile/>}/>
         <Route path='profile/:profileId' element={<Profile/>}/>
         <Route path='create-post' element={<CreatePost/>}/>
      </Route>
     </Routes>
    </>
  )
}

export default App