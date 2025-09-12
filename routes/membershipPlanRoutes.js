const express = require('express');
const router = express.Router();
const membershipPlanController = require('../Controllers/membershipPlanController');
const {requireAuthUser} = require ("../middlewares/authmiddlewares");
const {checkRole} = require("../middlewares/checkRoleMiddlewares");

// Membership Plans
router.post('/addMembershipPlan', requireAuthUser, checkRole(['admin']), membershipPlanController.addMembershipPlan);
router.put('/updateMembershipPlan/:id', requireAuthUser, checkRole(['admin']), membershipPlanController.updateMembershipPlan);
router.delete('/deleteMembershipPlan/:id', requireAuthUser, checkRole(['admin']), membershipPlanController.deleteMembershipPlan);
router.get('/getMembershipPlanById/:id', requireAuthUser, membershipPlanController.getMembershipPlanById);
router.get('/listMembershipPlans', requireAuthUser, membershipPlanController.listMembershipPlans);

module.exports = router;
