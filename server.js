const app = require('./src/app');  // This imports the app instance from src/app.js
const port = process.env.PORT || 8080;

// Start the server
app.listen(port, () => {
    console.log(`App listening on http://localhost:${port}`);
});
