const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const { Web3 } = require('web3'); // In web3.js v4.x, Web3 is destructured
const pool = require('../config/db');
const { encrypt } = require('../utils/crypto');

const web3 = new Web3(); // Used purely for offline account generation

exports.register = async (req, res) => {
    const { username, password } = req.body;

    if (!username || !password) {
        return res.status(400).json({ message: 'Username and password are required' });
    }

    let connection;
    try {
        connection = await pool.getConnection();
        await connection.beginTransaction();

        // Check if user exists
        const [existingUsers] = await connection.query('SELECT * FROM users WHERE username = ?', [username]);
        if (existingUsers.length > 0) {
            await connection.rollback();
            return res.status(400).json({ message: 'Username already exists' });
        }

        // Hash password
        const passwordHash = await bcrypt.hash(password, 10);

        // Insert user
        const [userResult] = await connection.query(
            'INSERT INTO users (username, password_hash) VALUES (?, ?)',
            [username, passwordHash]
        );
        const userId = userResult.insertId;

        // Generate Web3 Wallet
        const account = web3.eth.accounts.create();
        const address = account.address;
        const privateKey = account.privateKey;

        // Encrypt private key
        const encryptedPrivateKey = encrypt(privateKey);

        // Insert wallet
        await connection.query(
            'INSERT INTO wallets (user_id, address, encrypted_private_key) VALUES (?, ?, ?)',
            [userId, address, encryptedPrivateKey]
        );

        await connection.commit();

        res.status(201).json({ message: 'User registered successfully', address });

    } catch (error) {
        if (connection) await connection.rollback();
        console.error('Registration error:', error);
        res.status(500).json({ message: 'Internal server error' });
    } finally {
        if (connection) connection.release();
    }
};

exports.login = async (req, res) => {
    const { username, password } = req.body;

    try {
        const [users] = await pool.query('SELECT * FROM users WHERE username = ?', [username]);
        
        if (users.length === 0) {
            return res.status(401).json({ message: 'Invalid credentials' });
        }

        const user = users[0];
        const isMatch = await bcrypt.compare(password, user.password_hash);

        if (!isMatch) {
            return res.status(401).json({ message: 'Invalid credentials' });
        }

        const token = jwt.sign({ id: user.id, username: user.username }, process.env.JWT_SECRET, {
            expiresIn: '24h'
        });

        // Get user wallet
        const [wallets] = await pool.query('SELECT address FROM wallets WHERE user_id = ?', [user.id]);
        const walletAddress = wallets.length > 0 ? wallets[0].address : null;

        res.json({
            message: 'Logged in successfully',
            token,
            user: { id: user.id, username: user.username, walletAddress }
        });

    } catch (error) {
        console.error('Login error:', error);
        res.status(500).json({ message: 'Internal server error' });
    }
};
