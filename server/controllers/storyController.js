import Story from "../models/Story.js";
import User from "../models/User.js";


//Add user story
export const addUserStory = async (req, res) => {
    try {
        const {userId} = req.auth();
        const {content, background_color} = req.body;
        let media_url = "";
        let media_type = "text";

        if(req.file){
          media_url = req.file.path;

          if(req.file.mimetype.startsWith("image")){
            media_type = "image";
          }else if(req.file.mimetype.startsWith("video")){
            media_type = "video";
          }
        }
         //Create story
        const story = await Story.create({
            user: userId,
            content,
            media_url,
            media_type,
            background_color
        });

        res.json({success: true});

    } catch (error) {
        console.log(error);
        res.json({ success: false, message: error.message});
    }
}

// Get User story
export const getStories = async (req, res) => {
    try {
       const { userId} = req.auth();
       const user = await User.findById(userId)

       //User connections and followings
       const userIds = [userId, ...user.connections, ...user.following]

       const stories = await Story.find({
        user: {$in: userIds}
       }).populate('user').sort({ createdAt: -1});
        
        res.json({ success: true, stories});
    } catch (error) {
        console.log(error);
        res.json({ success: false, message: error.message});
    }
}
