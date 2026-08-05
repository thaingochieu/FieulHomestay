import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.join(__dirname, '..');

const publicDir = path.join(rootDir, 'public');
const frontendDir = path.join(rootDir, 'frontend');
const adminDistDir = path.join(rootDir, 'admin', 'dist');

// Create public directory if it doesn't exist
if (!fs.existsSync(publicDir)) {
  fs.mkdirSync(publicDir, { recursive: true });
}

// Function to copy directory recursively
function copyDir(src, dest) {
  if (!fs.existsSync(src)) {
    console.warn(`Warning: Source directory does not exist: ${src}`);
    return;
  }
  
  if (!fs.existsSync(dest)) {
    fs.mkdirSync(dest, { recursive: true });
  }

  const entries = fs.readdirSync(src, { withFileTypes: true });

  for (const entry of entries) {
    const srcPath = path.join(src, entry.name);
    const destPath = path.join(dest, entry.name);

    if (entry.isDirectory()) {
      copyDir(srcPath, destPath);
    } else {
      fs.copyFileSync(srcPath, destPath);
    }
  }
}

console.log('Copying frontend files to public/...');
copyDir(frontendDir, path.join(publicDir, 'frontend'));

console.log('Copying admin dist files to public/admin...');
if (fs.existsSync(adminDistDir)) {
  copyDir(adminDistDir, path.join(publicDir, 'admin'));
} else {
  console.warn('Warning: admin/dist does not exist. Run `npm run build:admin` first.');
  // Create an empty admin dir to prevent 404s if admin wasn't built
  fs.mkdirSync(path.join(publicDir, 'admin'), { recursive: true });
}

console.log('Static files copied successfully!');
