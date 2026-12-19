// import bcrypt from 'bcryptjs';
// import jwt from 'jsonwebtoken';
// import User from '../models/User.js';

// const signToken = (user) =>
//   jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET, {
//     expiresIn: '7d',
//   });

// const publicUser = (user) => ({
//   id: user._id,
//   name: user.name,
//   email: user.email,
//   role: user.role,
// });

// // POST /api/auth/register
// export async function register(req, res) {
//   const { name, email, password } = req.body;

//   if (
//     typeof name !== 'string' ||
//     typeof email !== 'string' ||
//     typeof password !== 'string' ||
//     !name || !email || !password
//   ) {
//     return res.status(400).json({ message: 'name, email and password are required' });
//   }
//   if (password.length < 6) {
//     return res.status(400).json({ message: 'Password must be at least 6 characters' });
//   }

//   const hashed = await bcrypt.hash(password, 10);
//   // role is NOT taken from req.body, so nobody can register as admin
//   const user = await User.create({ name, email, password: hashed });

//   res.status(201).json({ token: signToken(user), user: publicUser(user) });
// }

// // POST /api/auth/login
// export async function login(req, res) {
//   const { email, password } = req.body;

//   if (typeof email !== 'string' || typeof password !== 'string') {
//     return res.status(400).json({ message: 'email and password are required' });
//   }

//   const user = await User.findOne({ email: email.toLowerCase() }).select('+password');
//   const ok = user && (await bcrypt.compare(password, user.password));

//   if (!ok) {
//     // same message for both cases, so attackers can't tell which emails exist
//     return res.status(401).json({ message: 'Invalid email or password' });
//   }

//   res.json({ token: signToken(user), user: publicUser(user) });
// }

// // GET /api/auth/me  (used by React to restore the user after a refresh)
// export async function getMe(req, res) {
//   const user = await User.findById(req.user.id);
//   if (!user) return res.status(404).json({ message: 'User not found' });
//   res.json({ user: publicUser(user) });
// }



export async function login(req, res) {
  try {
    const { email, password } = req.body;

    if (typeof email !== 'string' || typeof password !== 'string') {
      return res.status(400).json({ message: 'email and password are required' });
    }

    const user = await User.findOne({
      email: email.toLowerCase()
    }).select('+password');

    const ok = user && (await bcrypt.compare(password, user.password));

    if (!ok) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    res.json({ token: signToken(user), user: publicUser(user) });

  } catch (error) {
    console.error('LOGIN ERROR:', error);
    res.status(500).json({ message: 'Login failed' });
  }
}