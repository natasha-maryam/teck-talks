import React, { useEffect, useState } from 'react'
import {Users, UserPlus, UserCheck, UserRoundPen, MessageSquare} from 'lucide-react'
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@clerk/react'
import api from '../api/axios'
import toast from 'react-hot-toast'
import Loading from '../components/Loading'
import { getMediaUrl } from '../utils/media'

const Connections = () => {

    const [currentTab, setCurrentTab] = useState('Followers')
    const [connections, setConnections] = useState([])
    const [followers, setFollowers] = useState([])
    const [following, setFollowing] = useState([])
    const [pendingConnections, setPendingConnections] = useState([])
    const [loading, setLoading] = useState(true)
     
    const navigate = useNavigate()
    const {getToken} = useAuth()

    const fetchConnections = async () => {
        try {
            setLoading(true)
            const token = await getToken()
            const {data} = await api.get('/api/user/connections', {
                headers: {Authorization: `Bearer ${token}`}
            })

            if(data.success){
                setConnections(data.connections)
                setFollowers(data.followers)
                setFollowing(data.following)
                setPendingConnections(data.pendingConnections)
            }else{
                toast.error(data.message)
            }
        } catch (error) {
            toast.error(error.message)
        } finally {
            setLoading(false)
        }
    }

    const handleAccept = async (id) => {
        const token = await getToken()
        const {data} = await api.post('/api/user/accept', {id}, {
            headers: {Authorization: `Bearer ${token}`}
        })

        if(data.success){
            toast.success(data.message)
            fetchConnections()
        }else{
            toast.error(data.message)
        }
    }

    const handleUnfollow = async (id) => {
        const token = await getToken()
        const {data} = await api.post('/api/user/unfollow', {id}, {
            headers: {Authorization: `Bearer ${token}`}
        })

        if(data.success){
            toast.success(data.message)
            fetchConnections()
        }else{
            toast.error(data.message)
        }
    }

    useEffect(()=>{
        fetchConnections()
    },[])

    const dataArray = [
        {label: 'Followers', value: followers, icon: Users},
        {label: 'Following', value: following, icon: UserCheck},
        {label: 'Pending', value: pendingConnections, icon: UserRoundPen},
        {label: 'Connections', value: connections, icon: UserPlus},
    ]

    if(loading){
        return <Loading height='80vh'/>
    }

    return (
        <div className='min-h-screen bg-slate-50'>
            <div className='max-w-6xl mx-auto p-6'>

               {/* Title */}
               <div className='mb-8'>
                  <h1 className='text-3xl font-bold text-slate-900 mb-2'>Connections</h1>
                  <p className='text-slate-600'>Manage your network and discover new connections</p>
               </div>

               {/* Counts */}
               <div className='mb-8 flex flex-wrap gap-6'>
                {dataArray.map((item, index)=>(
                    <div key={index} className='flex flex-col items-center justify-center
                    gap-1 border h-20 w-40 border-gray-200 bg-white shadow rounded-md'>
                        <b>{item.value.length}</b>
                        <p className='text-slate-600'>{item.label}</p>
                    </div>
                ))}
               </div>

               {/* Tabs */}
               <div className='inline-flex flex-wrap items-center border border-gray-200
               rounded-md p-1 bg-white shadow-sm'>
                {
                dataArray.map((tab)=>(
                    <button onClick={()=>setCurrentTab(tab.label)} key={tab.label}
                     className={`cursor-pointer flex items-center px-3 py-1 text-sm rounded-md
                     transition-colors ${currentTab === tab.label ? 'bg-white font-medium text-black'
                    :'text-gray-500 hover:text-black'}`}>
                     <tab.icon className='w-4 h-4'/>
                     <span className='ml-1'>{tab.label}</span>
                     {tab.count !== undefined && (
                        <span className='ml-2 text-xs bg-gray-100 text-gray-700 px-2 py-0.5
                        rounded-full'>{tab.count}</span>
                     )}
                    </button>
                ))
                }
               </div>

               {/* Connections */}

               <div className='flex flex-wrap gap-6 mt-6'>
                 {dataArray.find((item)=>item.label === currentTab).value.map((user)=>(
                    <div key={user._id} className='w-full max-w-88 flex gap-5 p-6 bg-white
                    shadow rounded-md'>
                        <img src={getMediaUrl(user.profile_picture)} alt="" className="rounded-full w-12
                        h-12 object-cover shadow-md mx-auto"/>
                        <div className='flex-1'>
                           <p className="font-medium text-slate-700">{user.full_name}</p>
                           <p className="text-slate-700">@{user.username}</p>
                           <p className="text-sm text-gray-600">{user.bio?.slice(0, 30)}...</p>
                           <div className='flex max-sm:flex-col gap-2 mt-4'>
                            {
                                <button onClick={()=> navigate(`/profile/${user._id}`)} 
                                className='w-full p-2 text-sm rounded bg-gradient-to-r
                                from-indigo-500 to-purple-600 hover:from-indigo-600
                                hover:to-purple-700 active:scale-95 transition text-white
                                cursor-pointer'>
                                    View Profile
                                </button>
                            }
                            {
                                currentTab === 'Following' && (
                                    <button onClick={()=> handleUnfollow(user._id)} className='w-full p-2 text-sm rounded bg-slate-100
                                    hover:bg-slate-200 text-black active:scale-95 transition
                                    cursor-pointer'>
                                        Unfollow
                                    </button>
                                )
                            }
                            {
                                currentTab === 'Pending' && (
                                    <button onClick={()=> handleAccept(user._id)} className='w-full p-2 text-sm rounded bg-slate-100
                                    hover:bg-slate-200 text-black active:scale-95 transition
                                    cursor-pointer'>
                                        Accept
                                    </button>
                                )
                            }
                            {
                                currentTab === 'Connections' && (
                                    <button onClick={()=> navigate(`/messages/${user._id}`)}
                                     className='w-full p-2 text-sm rounded bg-slate-100
                                    hover:bg-slate-200 text-slate-800 active:scale-95 transition
                                    cursor-pointer flex items-center justify-center gap-1'>
                                        <MessageSquare className='w-4 h-4'/>
                                        Message
                                    </button>
                                )
                            }
                           </div>
                        </div>
                    </div>
                 ))}
               </div>

            </div>
        </div>
    )
}

export default Connections
