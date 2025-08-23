var express = require('express');
var router = express.Router();
const os = require("os")
/* GET users listing. */
const memberController = require ("../Controllers/memberController")

const uploadfile= require("../middlewares/uploadFile")
router.post('/addMember', memberController.addMember);
router.post('/addMemberV2', memberController.addMemberV2);
router.post('/addMemberWithImage', uploadfile.single("user_Image"), memberController.addMemberWithImage);
router.get('/getMembers', memberController.getMembers);
router.put('/updateMember/:id', memberController.updateMember);
router.post('/assignMember', memberController.assignMember);


module.exports = router;