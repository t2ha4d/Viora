// Local development only; on Vercel the app is run by the platform.
import app from './app.js'

const port = Number(process.env.PORT) || 3001
app.listen(port, () => console.log(`API on http://localhost:${port}/api`))
