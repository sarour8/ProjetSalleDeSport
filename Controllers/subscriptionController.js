const Subscription = require('../Models/subscriptionModel');

// Créer un abonnement
module.exports.subscribeToPlan = async (req, res) => {
  try {
    const { userId, planId, startDate, endDate } = req.body;
    const subscription = new Subscription({ user: userId, plan: planId, startDate, endDate, status: 'active' });
    await subscription.save();
    res.status(201).json({ message: 'Subscribed successfully', subscription });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Annuler un abonnement
module.exports.cancelSubscription = async (req, res) => {
  try {
    const { id } = req.params;
    const subscription = await Subscription.findByIdAndUpdate(id, { status: 'canceled' }, { new: true });
    if (!subscription) return res.status(404).json({ message: 'Subscription not found' });
    res.status(200).json({ message: 'Subscription canceled', subscription });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Récupérer un abonnement
module.exports.getSubscriptionById = async (req, res) => {
  try {
    const { id } = req.params;
    const subscription = await Subscription.findById(id).populate('user plan');
    if (!subscription) return res.status(404).json({ message: 'Subscription not found' });
    res.status(200).json({ subscription });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Lister tous les abonnements
module.exports.listSubscriptions = async (req, res) => {
  try {
    const subscriptions = await Subscription.find().populate('user plan');
    res.status(200).json({ subscriptions });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
