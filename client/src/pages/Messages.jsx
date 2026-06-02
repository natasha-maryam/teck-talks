import React, { useEffect, useState } from 'react'
import { Eye } from 'lucide-react'
import {useNavigate} from 'react-router-dom'
import { useAuth } from '@clerk/react'
import moment from 'moment'
import api from '../api/axios'
import toast from 'react-hot-toast'
import Loading from '../components/Loading'
import { getMediaUrl } from '../utils/media'

const Messages = () => {

   const navigate = useNavigate()
   const {getToken} = useAuth()
   const [connections, setConnections] = useState([])
   const [conversationMap, setConversationMap] = useState({})
   const [loading, setLoading] = useState(true)

   const fetchConnections = async () => {
    try {
        setLoading(true)
        const token = await getToken()
        const [connectionsResponse, recentMessagesResponse] = await Promise.all([
            api.get('/api/user/connections', {
                headers: {Authorization: `Bearer ${token}`}
            }),
            api.get('/api/user/recent-messages', {
                headers: {Authorization: `Bearer ${token}`}
            })
        ])

        if(connectionsResponse.data.success){
            setConnections(connectionsResponse.data.connections)
        }else{
            toast.error(connectionsResponse.data.message)
        }

        if(recentMessagesResponse.data.success){
            const nextConversationMap = {}
            recentMessagesResponse.data.conversations.forEach((conversation)=>{
                nextConversationMap[conversation.user._id] = conversation
            })
            setConversationMap(nextConversationMap)
        }else{
            toast.error(recentMessagesResponse.data.message)
        }
    } catch (error) {
        toast.error(error.message)
    } finally {
        setLoading(false)
    }
   }

   useEffect(()=>{
    fetchConnections()
   },[])

   if(loading){
    return <Loading height='80vh'/>
   }

    return (
        <div className='min-h-screen relative bg-slate-50'>
            <div className='max-w-6xl mx-auto p-6'>
              {/* Title */}
               <div className='mb-8'>
                  <h1 className='text-3xl font-bold text-slate-900 mb-2'>Messages</h1>
                  <p className='text-slate-600'>Talk to your friends and family</p>
               </div>

               {/* Connected Users */}
               <div className='max-w-xl overflow-hidden rounded-2xl bg-white shadow'>
                  {connections.map((user)=>{
                    const conversation = conversationMap[user._id]
                    const lastMessage = conversation?.lastMessage
                    const unreadCount = conversation?.unread_count || 0

                    return (
                    <div key={user._id} onClick={()=> navigate(`/messages/${user._id}`)}
                    className='flex items-center gap-4 border-b border-slate-100 p-4 hover:bg-slate-50
                    active:bg-slate-100 cursor-pointer transition'>
                        <img src={getMediaUrl(user.profile_picture)} alt="" className='rounded-full
                         size-12 object-cover' />
                        <div className='min-w-0 flex-1'>
                          <div className='flex items-center justify-between gap-3'>
                            <p className='truncate font-medium text-slate-800'>{user.full_name}</p>
                            {lastMessage && <p className={`shrink-0 text-xs ${unreadCount ? 'font-semibold text-indigo-600' : 'text-slate-400'}`}>
                                {moment(lastMessage.createdAt).fromNow()}
                            </p>}
                          </div>
                          <div className='mt-1 flex items-center justify-between gap-3'>
                            <p className={`truncate text-sm ${unreadCount ? 'font-semibold text-slate-900' : 'text-slate-500'}`}>
                                {lastMessage ? (lastMessage.text || 'Photo') : `@${user.username}`}
                            </p>
                            {unreadCount > 0 && (
                                <span className='flex h-5 min-w-5 shrink-0 items-center justify-center rounded-full
                                bg-indigo-600 px-1.5 text-xs font-semibold text-white'>
                                    {unreadCount}
                                </span>
                            )}
                          </div>
                        </div>

                        <button onClick={(e)=> {e.stopPropagation(); navigate(`/profile/${user._id}`)}} 
                        className='size-9 flex items-center justify-center rounded-full bg-slate-100
                        hover:bg-slate-200 text-slate-700 active:scale-95 transition cursor-pointer'>
                            <Eye className="w-4 h-4"/>
                        </button>
                       </div>
                    )
                  })}
                  {connections.length === 0 && (
                    <p className='p-4 text-slate-500'>No connected users yet. Accept or send connection requests to start chatting.</p>
                  )}
               </div>
            </div>
        </div>
    )
}

export default Messages
