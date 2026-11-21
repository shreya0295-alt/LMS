import dns from 'node:dns';
dns.setServers(['8.8.8.8', '1.1.1.1']);
import 'dotenv/config';
import express from 'express';
import mongoose from 'mongoose';
import authRoutes from './routes/authRoutes.js';
import studentRoutes from './routes/studentRoutes.js';
import courseRoutes from './routes/courseRoutes.js';
import facultyRoutes from './routes/facultyRoutes.js';

const app = express();
app.use(express.json());
app.use('/students', studentRoutes);
app.use('/auth', authRoutes);
app.use('/courses', courseRoutes);
app.use('/faculty', facultyRoutes);

// app.get('/', (req, res) => {
//     res.send("Authentication server is running")
// })
// console.log("Mongoo URI Loaded", !!process.env.MONGODB_URI);

mongoose.connect(process.env.MONGO_URI)
    .then(() => {
        console.log("MongooDB connected Successfully")
        app.listen(5000, () => {
            console.log("Server is running 5000 port");
        });
    })
    .catch((err) => {
        console.log("MongooDB connecteion failed")
    })


