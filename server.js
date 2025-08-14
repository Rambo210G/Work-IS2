import express from 'express';
import path from 'path';
import helmet from 'helmet';
import cors from 'cors';
import mongoose from 'mongoose';
import dotenv from 'dotenv';
import apiRoutes from './src/routes/api.js';


dotenv.config();


const app = express();


// --- Security ---
app.disable('x-powered-by');
app.use(helmet({
crossOriginEmbedderPolicy: false,
contentSecurityPolicy: {
useDefaults: true,
directives: {
"connect-src": ["'self'", 'https://stock-price-checker-proxy.freecodecamp.rocks'],
"img-src": ["'self'", 'data:'],
}
},
}));
app.use(cors());


// --- Static Frontend ---
const __dirname = path.resolve();
app.use('/public', express.static(path.join(__dirname, 'public')));


// --- DB ---
const mongoUri = process.env.MONGODB_URI;
if (!mongoUri) {
console.warn('[WARN] MONGODB_URI is not set. Likes will fail without DB.');
}
mongoose.set('strictQuery', true);
if (mongoUri) {
mongoose.connect(mongoUri)
.then(() => console.log('MongoDB connected'))
.catch(err => console.error('MongoDB connection error:', err));
}


// --- Routes ---
app.get('/', (req, res) => res.sendFile(path.join(__dirname, 'views', 'index.html')));
app.use('/api', apiRoutes);


// --- Error handler ---
app.use((err, req, res, next) => {
console.error(err);
res.status(500).json({ error: 'Internal Server Error' });
});


const port = process.env.PORT || 3000;
if (process.env.NODE_ENV !== 'test') {
app.listen(port, () => console.log(`Server listening on port ${port}`));
}


export default app;