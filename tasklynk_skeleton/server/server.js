require('dotenv').config();
const express = require('express');
const cors = require('cors');
const app = express();

// Allow CORS from local dev client and other origins in production via env
const CLIENT_ORIGIN = process.env.CLIENT_ORIGIN || 'http://localhost:3000';
app.use(cors({ origin: CLIENT_ORIGIN, credentials: true }));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
// mount routes
const authRoutes = require('./routes/authRoutes');
const userRoutes = require('./routes/userRoutes');
const jobRoutes = require('./routes/jobRoutes');
const fileRoutes = require('./routes/fileRoutes');

app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/jobs', jobRoutes);
app.use('/api/files', fileRoutes);

app.get('/ping', (req, res) => res.json({ pong: true }));

const PORT = process.env.PORT || 3000;
// Serve client build and fallback for SPA routes (so direct links like /login work)
const path = require('path');
const clientBuildPath = path.join(__dirname, '..', 'client', 'build');

// In production, serve the static files from client/build
if (require('fs').existsSync(clientBuildPath)) {
	app.use(express.static(clientBuildPath));

	// Return index.html for any non-API GET request
	app.get('*', (req, res, next) => {
		if (req.path.startsWith('/api/')) return next();
		res.sendFile(path.join(clientBuildPath, 'index.html'));
	});
} else {
	// Development hint: if client build not found, inform on root
	app.get('/', (req, res) => res.send('API server running. Start the client dev server at http://localhost:3000 for the SPA.'));
}

app.listen(PORT, () => console.log(`Server running on ${PORT}`));
