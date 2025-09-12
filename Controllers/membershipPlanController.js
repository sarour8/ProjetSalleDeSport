const MembershipPlan = require('../Models/membershipPlanModel');

// Ajouter un plan
module.exports.addMembershipPlan = async (req, res) => {
  try {
    const { name, duration, price, benefits } = req.body;
    const plan = new MembershipPlan({ name, duration, price, benefits });
    await plan.save();
    res.status(201).json({ message: 'Membership plan added', plan });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Mettre à jour un plan
module.exports.updateMembershipPlan = async (req, res) => {
  try {
    const { id } = req.params;
    const plan = await MembershipPlan.findByIdAndUpdate(id, req.body, { new: true });
    if (!plan) return res.status(404).json({ message: 'Plan not found' });
    res.status(200).json({ message: 'Plan updated', plan });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Supprimer un plan
module.exports.deleteMembershipPlan = async (req, res) => {
  try {
    const { id } = req.params;
    const plan = await MembershipPlan.findByIdAndDelete(id);
    if (!plan) return res.status(404).json({ message: 'Plan not found' });
    res.status(200).json({ message: 'Plan deleted', plan });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Récupérer un plan par ID
module.exports.getMembershipPlanById = async (req, res) => {
  try {
    const { id } = req.params;
    const plan = await MembershipPlan.findById(id);
    if (!plan) return res.status(404).json({ message: 'Plan not found' });
    res.status(200).json({ plan });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Lister tous les plans
module.exports.listMembershipPlans = async (req, res) => {
  try {
    const plans = await MembershipPlan.find();
    res.status(200).json({ plans });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
