// In-memory or database order store fallback
let mockOrders = [
  {
    id: 'ORD-892401',
    userId: 'usr_rahul',
    customer: {
      name: 'Rahul Sharma',
      email: 'rahul.s@example.com',
      phone: '+91 98765 43210',
      address: '42 Marine Drive, Fort',
      city: 'Mumbai',
      state: 'Maharashtra',
      pincode: '400001'
    },
    items: [
      { id: '1', title: 'Blue Diamond Guppy (Pair)', price: 299, quantity: 2, imageUrl: 'https://images.unsplash.com/photo-1522069169874-c58ec4b76be5?auto=format&fit=crop&w=150&q=80' },
      { id: '2', title: 'Neocaridina Red Cherry Shrimp (Pack of 10)', price: 499, quantity: 1, imageUrl: 'https://images.unsplash.com/photo-1535591273668-578e31182c4f?auto=format&fit=crop&w=150&q=80' }
    ],
    totalPrice: 1097,
    status: 'Processing',
    paymentId: 'pay_Mz83910Klsd',
    paymentMethod: 'Razorpay UPI',
    paymentStatus: 'Paid',
    createdAt: new Date(Date.now() - 3600000 * 4).toISOString()
  },
  {
    id: 'ORD-892402',
    userId: 'usr_ananya',
    customer: {
      name: 'Ananya Iyer',
      email: 'ananya.iyer@example.com',
      phone: '+91 91234 56789',
      address: '108 Indiranagar 100ft Road',
      city: 'Bengaluru',
      state: 'Karnataka',
      pincode: '560038'
    },
    items: [
      { id: '3', title: 'Super Red Dragon Discus (Juvenile)', price: 2499, quantity: 1, imageUrl: 'https://images.unsplash.com/photo-1544551763-46a013bb70d5?auto=format&fit=crop&w=150&q=80' }
    ],
    totalPrice: 2499,
    status: 'Shipped',
    paymentId: 'pay_Nx98231Plq',
    paymentMethod: 'Razorpay Netbanking',
    paymentStatus: 'Paid',
    createdAt: new Date(Date.now() - 3600000 * 28).toISOString()
  },
  {
    id: 'ORD-892403',
    userId: 'usr_vikram',
    customer: {
      name: 'Vikram Mehta',
      email: 'vikram.m@example.com',
      phone: '+91 99887 76655',
      address: '15 Park Street, Near City Center',
      city: 'Kolkata',
      state: 'West Bengal',
      pincode: '700016'
    },
    items: [
      { id: '4', title: 'Anubias Nana Petite (Potted)', price: 350, quantity: 3, imageUrl: 'https://images.unsplash.com/photo-1518877593221-1f28583780b4?auto=format&fit=crop&w=150&q=80' }
    ],
    totalPrice: 1050,
    status: 'Delivered',
    paymentId: 'pay_Kj12093Mnc',
    paymentMethod: 'Razorpay Card',
    paymentStatus: 'Paid',
    createdAt: new Date(Date.now() - 3600000 * 72).toISOString()
  }
];

export const getOrders = async (req, res) => {
  try {
    res.json({
      success: true,
      orders: mockOrders
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error retrieving orders.' });
  }
};

export const updateOrderStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    const orderIndex = mockOrders.findIndex((o) => o.id === id);
    if (orderIndex !== -1) {
      mockOrders[orderIndex].status = status;
      mockOrders[orderIndex].updatedAt = new Date().toISOString();
      return res.json({ success: true, order: mockOrders[orderIndex] });
    }

    // If not found in mock, create/return valid stub
    const newOrder = { id, status, updatedAt: new Date().toISOString() };
    mockOrders.unshift(newOrder);
    res.json({ success: true, order: newOrder });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to update order status.' });
  }
};
