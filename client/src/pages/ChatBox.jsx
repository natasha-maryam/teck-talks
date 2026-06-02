import React, { useEffect, useRef, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, ImageIcon, SendHorizonal } from 'lucide-react'
import { useAuth } from '@clerk/react'
import { useSelector } from 'react-redux'
import moment from 'moment'
import toast from 'react-hot-toast'
import api from '../api/axios'
import Loading from '../components/Loading'
import { getMediaUrl } from '../utils/media'

const ChatBox = () => {

    const {userId} = useParams()
    const navigate = useNavigate()
    const currentUser = useSelector((state)=>state.user.value)
    const {getToken} = useAuth()
    const [messages, setMessages] = useState([])
    const [text, setText] = useState('')
    const [image, setImage] = useState(null)
    const [user, setUser] = useState(null)
    const [loading, setLoading] = useState(true)
    const messagesEndRef = useRef(null)

    const sendMessage = async () => {
        if(!text.trim() && !image) return

        try {
            const token = await getToken()
            const formData = new FormData()
            formData.append('to_user_id', userId)
            formData.append('text', text)
            if(image){
                formData.append('image', image)
            }

            const {data} = await api.post('/api/message/send', formData, {
                headers: {Authorization: `Bearer ${token}`}
            })

            if(data.success){
                setMessages((prev)=>[...prev, data.message])
                setText('')
                setImage(null)
            }else{
                toast.error(data.message)
            }
        } catch (error) {
            toast.error(error.message)
        }
    }

    const fetchChat = async () => {
        try {
            setLoading(true)
            const token = await getToken()
            const [profileResponse, messagesResponse] = await Promise.all([
                api.post('/api/user/profiles', {profileId: userId}),
                api.post('/api/message/get', {to_user_id: userId}, {
                    headers: {Authorization: `Bearer ${token}`}
                })
            ])

            if(profileResponse.data.success){
                setUser(profileResponse.data.profile)
            }else{
                toast.error(profileResponse.data.message)
            }

            if(messagesResponse.data.success){
                setMessages(messagesResponse.data.messages.reverse())
            }else{
                toast.error(messagesResponse.data.message)
            }
        } catch (error) {
            toast.error(error.message)
        } finally {
            setLoading(false)
        }
    }

    useEffect(()=>{
        messagesEndRef.current?.scrollIntoView({behavior: "smooth"})
    },[messages])

    useEffect(()=>{
        fetchChat()
    },[userId])

    useEffect(()=>{
        if(!currentUser?._id) return

        const eventSource = new EventSource(`${import.meta.env.VITE_BASEURL}/api/message/${currentUser._id}`)
        eventSource.onmessage = async (event) => {
            if(event.data === 'Connected to SSE stream') return

            const message = JSON.parse(event.data)
            const fromUserId = message.from_user_id?._id || message.from_user_id
            if(fromUserId === userId){
                setMessages((prev)=>[...prev, message])

                const token = await getToken()
                api.post('/api/message/get', {to_user_id: userId}, {
                    headers: {Authorization: `Bearer ${token}`}
                }).catch(()=>{})
            }
        }

        return () => eventSource.close()
    },[currentUser?._id, getToken, userId])

    if(loading){
        return <Loading height='80vh'/>
    }

    return user && (
        <div className='flex h-screen flex-col bg-slate-100'>
            <div className='flex items-center gap-3 p-3 md:px-10 xl:pl-42 bg-white border-b border-gray-200 shadow-sm'>
                <button onClick={()=> navigate('/messages')} className='size-9 flex items-center justify-center
                rounded-full hover:bg-slate-100 active:scale-95 transition cursor-pointer text-slate-700'>
                    <ArrowLeft size={20}/>
                </button>
                <img src={getMediaUrl(user.profile_picture)} alt="" className='size-10 rounded-full object-cover'/>
                <div>
                    <p className="font-medium">{user.full_name}</p>
                    <p className='text-sm text-gray-500 -mt-1.5'>@{user.username}</p>
                </div>
            </div>
              <div className='h-full overflow-y-scroll bg-gradient-to-b from-slate-100 to-indigo-50 p-4 md:px-10'>
                <div className='mx-auto flex max-w-4xl flex-col gap-3'>
                    {
                        [...messages].sort((a,b)=> new Date(a.createdAt) - new Date(b.createdAt)).
                        map((message, index)=>{
                            const fromUserId = message.from_user_id?._id || message.from_user_id
                            const isOwn = fromUserId === currentUser?._id

                            return (
                            <div key={message._id || index} className={`flex ${isOwn ? 'justify-end' : 'justify-start'}`}>
                                <div className={`max-w-[75%] rounded-2xl px-3 py-2 text-sm shadow
                                ${isOwn
                                    ? 'rounded-br-sm bg-indigo-600 text-white'
                                    : 'rounded-bl-sm bg-white text-slate-800'}`}>
                                    {
                                    message.message_type === 'image' && <img src={getMediaUrl(message.media_url)} 
                                    className='mb-2 max-h-72 w-full rounded-xl object-cover' alt="" />
                                     }
                                    {message.text && <p className='whitespace-pre-wrap break-words'>{message.text}</p>}
                                    <p className={`mt-1 text-right text-[10px] ${isOwn ? 'text-indigo-100' : 'text-slate-400'}`}>
                                        {moment(message.createdAt).format('h:mm A')}
                                    </p>
                                </div>

                            </div>
                        )})
                    }
                <div ref={messagesEndRef} />
             </div>
           </div>
           <div className='bg-slate-100 px-4 py-3'>
            <div className='flex items-center gap-3 pl-5 p-1.5 bg-white w-full max-w-xl mx-auto border 
            border-gray-200 shadow rounded-full'>
                <input type="text" className=' flex-1 outline-none text-slate-700' placeholder='Type a message...' 
                onKeyDown={e=>e.key === 'Enter' && sendMessage()} onChange={(e)=>setText(e.target.value)} 
                value={text} />
                <label htmlFor="image">
                    {
                        image 
                        ? <img src={URL.createObjectURL(image)} alt="" className='h-8 rounded' /> 
                        : <ImageIcon className='size-7 text-gray-400 cursor-pointer'/>
                    }
                    <input type="file" id='image' accept="image/*" hidden onChange={(e)=>setImage(e.target.files[0])}/>
                </label>

                <button onClick={sendMessage} className='bg-gradient-to-br from-indigo-500 to-purple-600 hover:from-indigo-700
                hover:to-purple-800 active:scale-95 cursor-pointer text-white p-2 rounded-full'>
                    <SendHorizonal size={18}/>
                </button>
            </div> 
           </div>
        </div>
    )
}

export default ChatBox
