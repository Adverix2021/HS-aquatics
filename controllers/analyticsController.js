import Order from '../models/Order.js';

export const getSalesAnalytics = async (req, res) => {
  try {
    let mongoOrders = [];
    try {
      mongoOrders = await Order.find({}).sort({ createdAt: -1 }).populate('user', 'name email').lean();
    } catch (err) {
      console.warn('Mongoose query notice (analytics):', err?.message || err);
    }

    // Default mock fallback orders if database is empty or initial seed
    const mockOrdersFallback = [];

    const sourceOrders = mongoOrders.length > 0 ? mongoOrders : mockOrdersFallback;

    // 1. Total Revenue (Paid or Delivered orders)
    const paidOrDeliveredOrders = sourceOrders.filter(
      (o) =>
        o.paymentStatus === 'Paid' ||
        o.shippingStatus === 'Delivered' ||
        o.status === 'Delivered' ||
        o.status === 'Paid' ||
        (!o.paymentStatus && !o.shippingStatus)
    );

    const totalRevenue = paidOrDeliveredOrders.reduce(
      (sum, o) => sum + (Number(o.totalAmount || o.totalPrice) || 0),
      0
    );

    // 2. Total Orders
    const totalOrders = paidOrDeliveredOrders.length || sourceOrders.length;

    // 3. Average Order Value (AOV)
    const averageOrderValue = totalOrders > 0 ? Math.round((totalRevenue / totalOrders) * 100) / 100 : 0;

    // 4. Recent 5 Orders
    const recentOrders = sourceOrders.slice(0, 5).map((o) => {
      const orderId = String(o.id || o._id || 'ORD-UNKNOWN');
      const customerName =
        o.user?.name ||
        o.shippingAddress?.label ||
        o.customer?.name ||
        o.customerName ||
        'Valued Customer';
      const amount = Number(o.totalAmount || o.totalPrice) || 0;
      const status = o.shippingStatus || o.status || 'Processing';
      const date = o.createdAt || new Date().toISOString();

      return {
        id: orderId,
        customerName,
        date,
        amount,
        status,
        paymentStatus: o.paymentStatus || 'Paid'
      };
    });

    // 5. Sales Over Time (Grouped by date)
    const salesMap = new Map();
    sourceOrders.forEach((o) => {
      const dateObj = new Date(o.createdAt || Date.now());
      const dateKey = dateObj.toISOString().split('T')[0]; // YYYY-MM-DD
      const formattedDate = dateObj.toLocaleDateString('en-IN', { month: 'short', day: 'numeric' });
      const amt = Number(o.totalAmount || o.totalPrice) || 0;

      if (!salesMap.has(dateKey)) {
        salesMap.set(dateKey, { date: formattedDate, rawDate: dateKey, revenue: 0, ordersCount: 0 });
      }
      const entry = salesMap.get(dateKey);
      entry.revenue += amt;
      entry.ordersCount += 1;
    });

    const salesOverTime = Array.from(salesMap.values())
      .sort((a, b) => a.rawDate.localeCompare(b.rawDate))
      .map(({ date, revenue, ordersCount }) => ({
        date,
        revenue,
        ordersCount
      }));

    res.json({
      success: true,
      analytics: {
        totalRevenue,
        totalOrders,
        averageOrderValue,
        recentOrders,
        salesOverTime
      }
    });
  } catch (error) {
    console.error('Error fetching sales analytics:', error);
    res.status(500).json({ success: false, message: 'Server error retrieving sales analytics.' });
  }
};
