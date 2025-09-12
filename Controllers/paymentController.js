const Payment = require('../Models/paymentModel');

// Initiate Payment (déjà fait)
module.exports.initiatePayment = async (req, res) => {
  try {
    const { orderId, amount, method } = req.body;
    const payment = new Payment({ order: orderId, amount, method, status: 'pending' });
    await payment.save();
    res.status(201).json({ message: 'Payment initiated', payment });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Confirm Payment (déjà fait)
module.exports.confirmPayment = async (req, res) => {
  try {
    const { paymentId } = req.body;
    const payment = await Payment.findByIdAndUpdate(paymentId, { status: 'completed' }, { new: true });
    if (!payment) return res.status(404).json({ message: 'Payment not found' });
    res.status(200).json({ message: 'Payment confirmed', payment });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Récupérer un paiement par ID
module.exports.getPaymentById = async (req, res) => {
  try {
    const { id } = req.params;
    const payment = await Payment.findById(id).populate('order');
    if (!payment) return res.status(404).json({ message: 'Payment not found' });
    res.status(200).json({ payment });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Lister tous les paiements
module.exports.listPayments = async (req, res) => {
  try {
    const payments = await Payment.find().populate('order user');
    res.status(200).json({ payments });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
