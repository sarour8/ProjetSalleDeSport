const OrderItem = require('../Models/orderItemModel');
const Product = require('../Models/productModel');
const Order = require('../Models/orderModel');

// Ajouter un item à une commande existante
module.exports.addOrderItem = async (req, res) => {
  const session = await OrderItem.startSession();
  session.startTransaction();

  try {
    const { orderId, productId, qty } = req.body;
     const userId = req.user._id;

    const product = await Product.findById(productId).session(session);
    if (!product) throw new Error('Product not found');
    if (product.stock < qty) throw new Error('Not enough stock');

    // Créer l'OrderItem
    const orderItem = new OrderItem({
      orderId,
      productId,
      qty,
      price: product.price
    });
    await orderItem.save({ session });

    // Décrémenter le stock
    product.stock -= qty;
    await product.save({ session });

    // Ajouter l'item à la commande
    const order = await Order.findById(orderId).session(session);
    order.items.push(orderItem._id);
    order.total += qty * product.price;
    await order.save({ session });

    await session.commitTransaction();
    session.endSession();

    res.status(201).json({ message: 'Order item added', orderItem });

  } catch (err) {
    await session.abortTransaction();
    session.endSession();
    res.status(500).json({ error: err.message });
  }
};

// Supprimer un item d'une commande et remettre le stock
module.exports.deleteOrderItem = async (req, res) => {
  const session = await OrderItem.startSession();
  session.startTransaction();

  try {
    const { id } = req.params;
    const orderItem = await OrderItem.findById(id).session(session);
    if (!orderItem) return res.status(404).json({ message: 'Order item not found' });

    const product = await Product.findById(orderItem.productId).session(session);
    const order = await Order.findById(orderItem.orderId).session(session);
        if (!order) throw new Error('Order not found');
     if (order.memberId.toString() !== req.user._id.toString()) {
      throw new Error('Unauthorized');
    }

    // Remettre le stock
    product.stock += orderItem.qty;
    await product.save({ session });

    // Supprimer l'item de la commande
    order.items = order.items.filter(i => i.toString() !== id);
    order.total -= orderItem.qty * orderItem.price;
    await order.save({ session });

    await OrderItem.findByIdAndDelete(id).session(session);

    await session.commitTransaction();
    session.endSession();

    res.status(200).json({ message: 'Order item deleted and stock updated' });

  } catch (err) {
    await session.abortTransaction();
    session.endSession();
    res.status(500).json({ error: err.message });
  }
};

// Lister les items d'une commande
module.exports.listOrderItems = async (req, res) => {
  try {
    const { orderId } = req.params;
    const items = await OrderItem.find({ orderId }).populate('productId', 'name price category');
    res.status(200).json({ items });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

