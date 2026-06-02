
import Message from "../models/Message.js";

// create an empty object to store SS event connections

const connections = {};

// Controller function for the SSE enpoint
export const sseController = (req, res)=>{
   const {userId} = req.params
   console.log('New client connected: ', userId)

  // SSE header
  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection', 'keep-alive');
  res.setHeader('Access-Control-Allow-Origin', '*');

  // Add the client's reponse object to the connections object
  connections[userId] = res

  // send an initial event to the client
  res.write('data: Connected to SSE stream\n\n');

  //Handle client diconnection
  req.on('close', ()=>{
    // Remove the clients response object  from the connections array
    delete connections[userId];
    console.log('Client disconnected');
  })
}

// Send Message
export const sendMessage = async (req, res) => {
    try {
        const {userId} = req.auth();
        const {to_user_id, text} = req.body;
        const image = req.file;

        let media_url = '';
        let message_type = image ? 'image' : 'text';

        if(req.file){
            media_url = req.file.path;
            message_type = 'image';
        }

        const message = await Message.create({
            from_user_id: userId,
            to_user_id,
            text,
            message_type,
            media_url
        })

        res.json({success: true, message});

        // Send message to to_user_id using SSE

        const messageWithUserData = await Message.findById(message._id).populate('from_user_id');

        if(connections[to_user_id]){
            connections[to_user_id].write(`data: ${JSON.stringify(messageWithUserData)}\n\n`)
        }
    } catch (error) {
        console.log(error);
        res.json({success: false, message: error.message});
    }
}

// Get chat Messages
export const getChatMessages = async (req, res) => {
    try {
        const {userId}= req.auth();
        const {to_user_id} = req.body;

        const messages = await Message.find({
            $or: [
                {from_user_id: userId, to_user_id},
                {from_user_id: to_user_id, to_user_id: userId},
            ]
        }).sort({createdAt: -1})

        // mark messages as seen
        await Message.updateMany({from_user_id: to_user_id, to_user_id: userId}, {seen:true})

         res.json({success: true, messages });
    } catch (error) {
        res.json({success: false, message: error.message});
    }
}
// getUserRecent messages
export const getUserRecentMesages = async (req, res) => {
    try {
        const {userId} = req.auth();

        const messages = await Message.find({
            $or: [
                {from_user_id: userId},
                {to_user_id: userId},
            ]
        })
        .sort({createdAt: -1})
        .populate('from_user_id to_user_id');

        const conversationsByUser = new Map();

        for(const message of messages){
            const fromUserId = String(message.from_user_id?._id || message.from_user_id);
            const toUserId = String(message.to_user_id?._id || message.to_user_id);
            const otherUserId = fromUserId === userId ? toUserId : fromUserId;

            if(!conversationsByUser.has(otherUserId)){
                conversationsByUser.set(otherUserId, {
                    user: fromUserId === userId ? message.to_user_id : message.from_user_id,
                    lastMessage: message,
                    unread_count: 0,
                });
            }

            if(toUserId === userId && !message.seen){
                conversationsByUser.get(otherUserId).unread_count += 1;
            }
        }

        res.json({success: true, conversations: Array.from(conversationsByUser.values()) });
    } catch (error) {
         res.json({success: false, message: error.message});
    }
}