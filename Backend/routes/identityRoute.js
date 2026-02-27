const express = require("express");
const router = express.Router();
const { identityContact } = require("../controllers/identityController");

router.post("/identify", identityContact);

module.exports = router;