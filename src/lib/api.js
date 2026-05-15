import axios from 'axios'

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'https://seven-eleven-app-be.onrender.com',
})

export default api
