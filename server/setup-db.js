const mysql = require('mysql2/promise');
const fs = require('fs');
const path = require('path');
require('dotenv').config();

async function setupDatabase() {
    try {
        // Connect without specifying database (to create it)
        const connection = await mysql.createConnection({
            host: process.env.DB_HOST || 'localhost',
            user: process.env.DB_USER || 'root',
            password: process.env.DB_PASSWORD || 'mysql',
            multipleStatements: true
        });

        console.log('Connected to MySQL');

        // Read the schema
        const schemaPath = path.join(__dirname, 'database_schema.sql');
        const schema = fs.readFileSync(schemaPath, 'utf8');
        
        // Execute all statements at once with multipleStatements
        const results = await connection.query(schema);
        console.log('✓ Database and tables created successfully');

        console.log('✅ Database setup completed successfully!');
        await connection.end();
        process.exit(0);
    } catch (error) {
        console.error('❌ Database setup failed:', error.message);
        process.exit(1);
    }
}

setupDatabase();
