var express = require('express');
var router = express.Router();
const os = require("os")
/* GET users listing. */
const osController = require ("../Controllers/osController")
router.get('/getOsInformation', osController.getOsInformation );
module.exports = router;