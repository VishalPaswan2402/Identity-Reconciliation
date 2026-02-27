const express = require("express");
const dotenv = require("dotenv");
const cors = require('cors')
dotenv.config();
const identityRoute = require("./routes/identityRoute");
const app = express();
app.use(express.json());
app.use(cors());
const port = process.env.PORT || 3000;

app.use('/', identityRoute);

app.listen(port, () => {
    console.log("Server is running on port...", port);
})
