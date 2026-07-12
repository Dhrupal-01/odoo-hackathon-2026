import { sendSuccess } from '../utils/response.js';
import asyncHandler from '../utils/asyncHandler.js';
import { getCurrentUser, loginUser } from '../services/authService.js';
import { users } from '../db/users.js';

// Simple mock token generator (in real app use JWT)
const generateMockToken = (user) => `mock-token-${user.id}`;

export const login = asyncHandler(async (req, res) => {
  const result = await loginUser(req.validated.body);

  return sendSuccess(res, {
    status: 200,
    message: 'Login successful.',
    data: result
  });
});

export const me = asyncHandler(async (req, res) => {
  const user = await getCurrentUser(req.user.id);

  return sendSuccess(res, {
    status: 200,
    message: 'Authenticated user retrieved successfully.',
    data: { user }
  });
});

export const loginHandler = (req, res) => {
  const { email, password } = req.body;
  if (typeof email !== 'string' || typeof password !== 'string') {
    return res.status(400).json({ success: false, message: 'Email and password are required.' });
  }

  const normalizedEmail = email.trim().toLowerCase();
  const user = users.find(u => u.email.toLowerCase() === normalizedEmail && u.password === password);
  if (!user) {
    return res.status(401).json({ success: false, message: 'Invalid email or password.' });
  }
  
  if (user.isActive === false) {
    return res.status(403).json({ success: false, message: 'Account pending administrator approval.' });
  }

  const token = generateMockToken(user);
  return res.json({ success: true, token, user: { id: user.id, name: user.name, email: user.email, role: user.role } });
};

export const registerHandler = (req, res) => {
  const { name, email, employeeId, phone, department, password } = req.body;

  // Basic empty field checks
  if (!name || !email || !employeeId || !phone || !department || !password) {
    return res.status(400).json({ success: false, message: 'All fields are required.' });
  }

  const normalizedEmail = email.trim().toLowerCase();
  const normalizedEmployeeId = employeeId.trim().toUpperCase();

  // Validate duplicate email
  const emailExists = users.some(u => u.email.toLowerCase() === normalizedEmail);
  if (emailExists) {
    return res.status(400).json({ success: false, message: 'Email already exists.' });
  }

  // Validate duplicate employee ID
  const employeeIdExists = users.some(u => u.employeeId.toUpperCase() === normalizedEmployeeId);
  if (employeeIdExists) {
    return res.status(400).json({ success: false, message: 'Employee ID already exists.' });
  }

  // Validate password strength
  const hasUppercase = /[A-Z]/.test(password);
  const hasLowercase = /[a-z]/.test(password);
  const hasNumber = /[0-9]/.test(password);
  const hasSpecial = /[^A-Za-z0-9]/.test(password);
  if (password.length < 8 || !hasUppercase || !hasLowercase || !hasNumber || !hasSpecial) {
    return res.status(400).json({ success: false, message: 'Weak password. Requirements not met.' });
  }

  // Create new user record
  const newUser = {
    id: users.length + 1,
    name: name.trim(),
    email: normalizedEmail,
    employeeId: normalizedEmployeeId,
    phone: phone.trim(),
    department,
    password,
    role: 'Employee',
    isActive: false, // Must be approved by admin
    createdAt: new Date()
  };

  users.push(newUser);

  return res.status(201).json({
    success: true,
    message: 'Registration submitted successfully. Your account is pending administrator approval.',
    user: {
      id: newUser.id,
      name: newUser.name,
      email: newUser.email,
      employeeId: newUser.employeeId,
      role: newUser.role,
      isActive: newUser.isActive
    }
  });
};
