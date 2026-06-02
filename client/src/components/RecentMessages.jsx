import React, { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import moment from 'moment'
import { useAuth } from '@clerk/react'
import api from '../api/axios'
import { getMediaUrl } from '../utils/media'

const RecentMessages = () => {

     const [conversations, setConversations] = useState([])
     const {getToken} = useAuth()

     const fetchRecentMessages = async () => {
        const token = await getToken()
        const {data} = await api.get('/api/user/recent-messages', {
            headers: {Authorization: `Bearer ${token}`}
        })

        if(data.success){
            setConversations(data.conversations)
        }
     }

     useEffect(()=>{
        fetchRecentMessages()
     },[])

    return (
        <div className='bg-white max-w-xs mt-4 p-4 min-h-20 rounded-md shadow text-xs
        text-slate-800'>
            <h3 className='font-semibold text-slate-8 mb-4'>Recent Messages</h3>
            <div className='flex flex-col max-h-56 overflow-y-scroll no-scrollbar'>
                {
                    conversations.map((conversation, index)=>(
                        <Link to={`/messages/${conversation.user._id}`} key={index}
                         className='flex items-start gap-2 py-2 hover:bg-slate-100'>
                            <img src={getMediaUrl(conversation.user.profile_picture)} alt=""
                            className='w-8 h-8 rounded-full object-cover' />
                           <div className='w-full'>
                            <div className='flex justify-between' >
                                <p className='font-medium'>{conversation.user.full_name}</p>
                                <p className='text-[10px] text-slate-400'>{moment
                                (conversation.lastMessage.createdAt).fromNow()}</p>
                            </div>
                            <div className='flex justify-between'>
                                <p className='text-gray-500'>{conversation.lastMessage.text || 'Media'}</p>
                                {conversation.unread_count > 0 && <p className='bg-indigo-500
                                text-white min-w-4 h-4 px-1 flex items-center justify-center
                                rounded-full text-[10px]'>{conversation.unread_count}</p>}
                            </div>
                            </div>
                        </Link>
                    ))
                   
                }

            </div>
        </div>
    )
}

export default RecentMessages
