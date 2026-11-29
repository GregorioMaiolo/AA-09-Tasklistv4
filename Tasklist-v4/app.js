require('dotenv').config();
const express = require('express');
const session = require('express-session');
const app = express();
const PORT = 3000;

const taskRoutes = require('./routes/taskroutes');
const userRoutes = require('./routes/userroutes');
const authRoutes = require('./routes/authroutes');
const authMiddleware = require('./middleware/auth-middleware');

if (!process.env.SESSION_SECRET) {
    throw new Error('Die Umgebungsvariable SESSION_SECRET ist erforderlich.');
}

app.set('view engine', 'ejs');
app.set('views', __dirname + '/views');

app.use(express.urlencoded({ extended: true }));
app.use(session({
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    cookie: {
        httpOnly: true,
        sameSite: 'lax',
        maxAge: 2 * 60 * 60 * 1000, // 2 Stunden
        secure: process.env.NODE_ENV === 'production'
    }
}));
app.use(authMiddleware.loadCurrentUser);

app.use('/', taskRoutes);
app.use('/', userRoutes);
app.use('/', authRoutes);

app.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
});