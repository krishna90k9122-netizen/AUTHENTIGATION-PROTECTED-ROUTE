import fs from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const DB_DIR = path.join(__dirname, 'data');
const DB_FILE = path.join(DB_DIR, 'users.json');

// Initialize JSON database
async function initDb() {
  try {
    await fs.mkdir(DB_DIR, { recursive: true });
    try {
      await fs.access(DB_FILE);
    } catch {
      // If file doesn't exist, create it with an empty array
      await fs.writeFile(DB_FILE, JSON.stringify([]));
    }
  } catch (error) {
    console.error('Error initializing database:', error);
  }
}

// Read users from file
export async function getUsers() {
  await initDb();
  try {
    const data = await fs.readFile(DB_FILE, 'utf-8');
    return JSON.parse(data);
  } catch (error) {
    console.error('Error reading users from database:', error);
    return [];
  }
}

// Write users to file
export async function saveUsers(users) {
  await initDb();
  try {
    await fs.writeFile(DB_FILE, JSON.stringify(users, null, 2));
    return true;
  } catch (error) {
    console.error('Error writing users to database:', error);
    return false;
  }
}

// Add a new user
export async function addUser(user) {
  const users = await getUsers();
  users.push(user);
  await saveUsers(users);
  return user;
}

// Find user by email
export async function getUserByEmail(email) {
  const users = await getUsers();
  return users.find(u => u.email.toLowerCase() === email.toLowerCase());
}

// Find user by ID
export async function getUserById(id) {
  const users = await getUsers();
  return users.find(u => u.id === id);
}
