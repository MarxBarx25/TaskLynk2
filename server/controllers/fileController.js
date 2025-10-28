import multer from 'multer';
import pool from '../config/db.js';
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, 'uploads/'),
  filename: (req, file, cb) => {
    const unique = Date.now() + '-' + Math.round(Math.random()*1E9);
    cb(null, unique + '-' + file.originalname);
  }
});
export const upload = multer({ storage });

export async function uploadFileHandler(req, res) {
  try {
    const { job_id, uploader_id, file_type } = req.body;
    if (!req.file) return res.status(400).json({ message: 'No file' });
    const filename = req.file.filename;
    const url = `/uploads/${filename}`;
    await pool.query('INSERT INTO files (job_id, uploader_id, filename, url, file_type) VALUES (?, ?, ?, ?, ?)', [job_id, uploader_id, filename, url, file_type || 'attachment']);
    res.json({ message: 'Uploaded', url });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
}
