var express = require('express');
var router = express.Router();
const os = require("os")
/* GET users listing. */
router.get('/marahbe', function(req, res, next) {
  res.json('hi everyone');
});


module.exports = router;
