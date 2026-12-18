require("dotenv").config();
const app = require("./src/app");
const ConnectToDB = require("./src/config/database");

const PORT = process.env.PORT || 3000;

ConnectToDB()

app.listen(PORT,() => {
 console.log(`App is running on port ${PORT}`);
 
})
