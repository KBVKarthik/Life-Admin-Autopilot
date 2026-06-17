const { db, runAsync, allAsync } = require('./db')
const bcrypt = require('bcrypt');

async function createUser(email, password, name) {
  const hash = await bcrypt.hash(password, 10);
  const res = await runAsync(db(), 'INSERT INTO users (email,password_hash,name) VALUES (?,?,?)', [email, hash, name]);
  return { id: res.lastID, email, name };
}

async function findUserByEmail(email) {
  const rows = await allAsync(db(), 'SELECT * FROM users WHERE email = ?', [email]);
  return rows[0];
}

async function createHousehold(ownerId, name) {
  const res = await runAsync(db(), 'INSERT INTO households (owner_id,name) VALUES (?,?)', [ownerId, name]);
  return { id: res.lastID, owner_id: ownerId, name };
}

async function addMember(householdId, name, dob) {
  const res = await runAsync(db(), 'INSERT INTO members (household_id,name,dob) VALUES (?,?,?)', [householdId, name, dob]);
  return { id: res.lastID, household_id: householdId, name, dob };
}

async function saveDocument(householdId, uploaderId, filename, textContent, extractedJson) {
  const res = await runAsync(db(), 'INSERT INTO documents (household_id,uploader_id,filename,text_content,extracted_json) VALUES (?,?,?,?,?)', [householdId, uploaderId, filename, textContent, JSON.stringify(extractedJson || {})]);
  return { id: res.lastID };
}

async function createTask(householdId, title, description, due_date, amount, score, metadata) {
  const res = await runAsync(db(), 'INSERT INTO tasks (household_id,title,description,due_date,amount,priority_score,metadata) VALUES (?,?,?,?,?,?,?)', [householdId, title, description, due_date, amount, score, JSON.stringify(metadata || {})]);
  return { id: res.lastID };
}

async function listUpcomingTasks(householdId) {
  return await allAsync(db(), 'SELECT * FROM tasks WHERE household_id = ? AND completed = 0 ORDER BY due_date ASC', [householdId]);
}

module.exports = { createUser, findUserByEmail, createHousehold, addMember, saveDocument, createTask, listUpcomingTasks };
