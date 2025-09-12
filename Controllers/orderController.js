const Order = require('../Models/orderModel');
const OrderItem = require('../Models/orderItemModel');
const Product = require('../Models/productModel');

// Créer une commande
module.exports.placeOrder = async (req, res) => {
  const session = await Order.startSession();
  session.startTransaction();

  try {
const userId = req.user._id; 
    const { items } = req.body; 
     if (!items || items.length === 0) {
      throw new Error('No items provided');
    }
    
    // Vérifier le stock
    for (const item of items) {
      const product = await Product.findById(item.productId).session(session);
      if (!product) {
        throw new Error(`Product not found: ${item.productId}`);
      }
      if (product.stock < item.qty) {
        throw new Error(`Not enough stock for product ${product.name}`);
      }
    }

    // Créer OrderItems et réduire le stock
    const orderItemsIds = [];
    let total = 0;

    for (const item of items) {
      const product = await Product.findById(item.productId).session(session);
      
      const orderItem = new OrderItem({
        orderId: null, // On ajoutera l'orderId après création de la commande
        productId: product._id,
        qty: item.qty,
        price: product.price
      });
      await orderItem.save({ session });
      orderItemsIds.push(orderItem._id);

      // Décrémenter le stock
      product.stock -= item.qty;
      await product.save({ session });

      total += product.price * item.qty;
    }

    // Créer la commande
    const newOrder = new Order({
      memberId: userId,
      total,
      items: orderItemsIds,
      status: 'pending'
    });
    await newOrder.save({ session });

    // Lier les orderItems à l'orderId
    await OrderItem.updateMany(
      { _id: { $in: orderItemsIds } },
      { $set: { orderId: newOrder._id } },
      { session }
    );

    await session.commitTransaction();
    session.endSession();

    res.status(201).json({ message: 'Order placed', order: newOrder });

  } catch (err) {
    await session.abortTransaction();
    session.endSession();
    res.status(500).json({ error: err.message });
  }
};

// Annuler une commande et remettre le stock
module.exports.cancelOrder = async (req, res) => {
  const session = await Order.startSession();
  session.startTransaction();

  try {
    const { id } = req.params;
    const order = await Order.findById(id).populate('items').session(session);
    if (!order) return res.status(404).json({ message: 'Order not found' });

    if (order.status === 'cancelled') {
      return res.status(400).json({ message: 'Order already cancelled' });
    }

    // Remettre le stock
    for (const itemId of order.items) {
      const orderItem = await OrderItem.findById(itemId).session(session);
      const product = await Product.findById(orderItem.productId).session(session);
      product.stock += orderItem.qty;
      await product.save({ session });
    }

    // Mettre à jour le statut
    order.status = 'cancelled';
    await order.save({ session });

    await session.commitTransaction();
    session.endSession();

    res.status(200).json({ message: 'Order cancelled and stock updated', order });

  } catch (err) {
    await session.abortTransaction();
    session.endSession();
    res.status(500).json({ error: err.message });
  }
};

// Détails d'une commande
module.exports.getOrderById = async (req, res) => {
  try {
    const { id } = req.params;
    const order = await Order.findById(id)
      .populate({
        path: 'items',
        populate: { path: 'productId', select: 'name price category' }
      });
    if (!order) return res.status(404).json({ message: 'Order not found' });
    res.status(200).json({ order });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Lister toutes les commandes
module.exports.listOrders = async (req, res) => {
  try {
    const orders = await Order.find()
      .populate({
        path: 'items',
        populate: { path: 'productId', select: 'name price category' }
      })
      .populate('memberId', 'name email');
    res.status(200).json({ orders });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Mettre à jour le statut d'une commande
module.exports.updateOrderStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;
    const order = await Order.findByIdAndUpdate(id, { status }, { new: true });
    if (!order) return res.status(404).json({ message: 'Order not found' });
    res.status(200).json({ message: 'Order status updated', order });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
module.exports.cleanupCancelledOrders = async () => {
  const cutoffDate = new Date();
  cutoffDate.setDate(cutoffDate.getDate() - 2); // commandes annulées depuis 2 jours

  const ordersToDelete = await Order.find({ status: 'cancelled', updatedAt: { $lt: cutoffDate } });

  for (const order of ordersToDelete) {
    await OrderItem.deleteMany({ _id: { $in: order.items } });
    await Order.findByIdAndDelete(order._id);
  }

  console.log(`${ordersToDelete.length} cancelled orders cleaned up.`);
};

