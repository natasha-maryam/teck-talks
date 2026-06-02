export const getMediaUrl = (path) => {
    if(!path) return ''
    if(path.startsWith('http') || path.startsWith('blob:')) return path

    const baseUrl = import.meta.env.VITE_BASEURL?.replace(/\/$/, '') || ''
    return `${baseUrl}/${path.replace(/\\/g, '/').replace(/^\//, '')}`
}
