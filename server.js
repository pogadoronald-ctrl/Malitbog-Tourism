const { app, connectToDb } = require('./src/app'); 
const port = process.env.PORT || 8080;

connectToDb()
    .then(() => {
        app.listen(port, () => {
            console.log(`App listening at http://localhost:${port}`);
        });
    })
    .catch((err) => {
        console.error(" Failed to start server:", err);
        process.exit(1);
    });
