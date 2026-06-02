import Post from "../models/Post.js";
import User from "../models/User.js";


// Add post
export const addPost = async (req, res) => {
    try {
        const { userId } = req.auth();
        const { content, post_type } = req.body;
        const images = req.files

        let image_urls = []

        if(req.files && req.files.length > 0){
            image_urls = req.files.map(file=>file.path);
        }

        const post = await Post.create({
            user: userId,
            content,
            image_urls,
            post_type: image_urls.length > 0 ? "text_with_image": "text",
        });

        res.json({success: true, post, message: 'Post created successfully'});
    } catch (error) {
        console.log(error);
        res.json({success: false, message: error.message});
    }
    
}

// Get Post
export const getFeedPosts = async (req, res) => {
    try {
        const {userId} = req.auth()
        const user = await User.findById(userId)

        // User connections and following
        const userIds = [userId, ...user.connections, ...user.following]
        const posts = await Post.find({user: {$in: userIds}}).sort({createdAt: -1}).populate('user');

        res.json({success: true, posts})
    } catch (error) {
        console.log(error);
        res.json({success: false, message: error.message});
    }
}

// Like post
export const likePost = async (req, res) => {
    try {
        const {userId} = req.auth()
        const {postId} = req.body;

        const post = await Post.findById(postId)

        if(post.likes_count.includes(userId)){
            post.likes_count = post.likes_count.filter(user => user !==userId)
            await post.save()
            res.json({success: true, message: 'Post unliked'})
        }else{
            post.likes_count.push(userId)
            await post.save()
            res.json({success: true, message: 'Post liked'})
        }
       
    } catch (error) {
        console.log(error);
        res.json({success: false, message: error.message});
    }
}
