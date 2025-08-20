const http = require('http');
const fs = require('fs');
const path = require('path');
const { parse } = require('querystring');

const server = http.createServer((req, res) => {
    if (req.method === 'POST' && req.url === '/signup') {
        let body = '';

        req.on('data', chunk => {
            body += chunk.toString();
        });

        req.on('end', () => {
            const { firstName, lastName, email, password } = parse(body);

            const usersPath = path.join(__dirname, 'login.js');
            const usersContent = fs.readFileSync(usersPath, 'utf-8');
            let users;

            try {
                users = JSON.parse(usersContent.match(/const users = (\[.*\]);/s)[1]);
            } catch (error) {
                res.writeHead(500, { 'Content-Type': 'application/json' });
                return res.end(JSON.stringify({ error: 'Error reading users data' }));
            }

            const existingUser = users.find(user => user.email === email);
            if (existingUser) {
                res.writeHead(400, { 'Content-Type': 'application/json' });
                return res.end(JSON.stringify({ error: 'An account with this email already exists.' }));
            }

            const newUser = {
                id: users.length + 1,
                firstName,
                lastName,
                email,
                password
            };

            users.push(newUser);

            const newUsersContent = `const users = ${JSON.stringify(users, null, 4)};\n\nmodule.exports = users;`;

            fs.writeFileSync(usersPath, newUsersContent);

            res.writeHead(201, { 'Content-Type': 'application/json' });
            res.end(JSON.stringify({ message: 'Signup successful!' }));
        });
    } else {
        res.writeHead(404, { 'Content-Type': 'text/plain' });
        res.end('Not Found');
    }
});

server.listen(3000, () => {
    console.log('Server running at http://localhost:3000');
});
