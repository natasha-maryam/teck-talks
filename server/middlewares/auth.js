export const protect = async (req, res, next) => {
    try {
        const {userId} = await req.auth();
        if(!userId){
            console.log(`Auth failed for ${req.method} ${req.originalUrl}`)
            return res.json({success: false, message: "not authenticated"})
        }
        console.log(`Authenticated ${req.method} ${req.originalUrl} for ${userId}`)
        next()
    } catch (error) {
        console.log(`Auth error for ${req.method} ${req.originalUrl}:`, error.message)
        res.json({success: false, message: error.message })
    }
}