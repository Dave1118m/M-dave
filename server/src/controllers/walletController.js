const { Web3 } = require('web3');
const pool = require('../config/db');
const { decrypt } = require('../utils/crypto');

// Initialize Web3 with a default provider. In production, use your own node (Infura/Alchemy)
const rpcUrl = process.env.RPC_URL || 'https://cloudflare-eth.com';
const web3 = new Web3(new Web3.providers.HttpProvider(rpcUrl));

exports.getBalance = async (req, res) => {
    try {
        const userId = req.userId;
        const [wallets] = await pool.query('SELECT address FROM wallets WHERE user_id = ?', [userId]);

        if (wallets.length === 0) {
            return res.status(404).json({ message: 'Wallet not found for user' });
        }

        const address = wallets[0].address;
        
        // Fetch balance from blockchain
        const balanceWei = await web3.eth.getBalance(address);
        const balanceEth = web3.utils.fromWei(balanceWei, 'ether');

        res.json({ address, balance: balanceEth, currency: 'ETH' });

    } catch (error) {
        console.error('Get balance error:', error);
        res.status(500).json({ message: 'Internal server error' });
    }
};

exports.sendTransaction = async (req, res) => {
    const { toAddress, amount } = req.body;
    const userId = req.userId;

    if (!toAddress || !amount || amount <= 0) {
        return res.status(400).json({ message: 'Invalid recipient address or amount' });
    }

    let connection;
    try {
        connection = await pool.getConnection();

        const [wallets] = await connection.query('SELECT address, encrypted_private_key FROM wallets WHERE user_id = ?', [userId]);
        
        if (wallets.length === 0) {
            return res.status(404).json({ message: 'Wallet not found' });
        }

        const wallet = wallets[0];
        const privateKey = decrypt(wallet.encrypted_private_key);
        
        // Add account to web3 wallet to sign transactions
        const account = web3.eth.accounts.privateKeyToAccount(privateKey);
        web3.eth.accounts.wallet.add(account);

        const amountWei = web3.utils.toWei(amount.toString(), 'ether');

        // Estimate gas
        const tx = {
            from: account.address,
            to: toAddress,
            value: amountWei,
        };

        const gas = await web3.eth.estimateGas(tx);
        tx.gas = gas;

        // Send transaction
        const receipt = await web3.eth.sendTransaction(tx);

        // Record transaction in database
        await connection.query(
            'INSERT INTO transactions (wallet_id, tx_hash, type, amount, to_address, status) VALUES (?, ?, ?, ?, ?, ?)',
            [wallet.id, receipt.transactionHash, 'SEND', amount, toAddress, 'CONFIRMED']
        );

        res.json({ message: 'Transaction sent successfully', txHash: receipt.transactionHash });

    } catch (error) {
        console.error('Send transaction error:', error);
        res.status(500).json({ message: 'Failed to send transaction. Check balance and inputs.', error: error.message });
    } finally {
        if (connection) connection.release();
    }
};
