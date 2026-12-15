import { getDashboardAnalytics, buildDatabaseRecommendations } from '../utils/analyticsService.js';
import { Order } from '../models/Order.js';
import { normalizeChannelFilter, getDateRangeWindow } from '../utils/analyticsService.js';

export const getDashboard = async (req, res, next) => {
  try {
    const { dateRange = '30d', channel = 'all' } = req.query;

    const analytics = await getDashboardAnalytics(req.user._id, { dateRange, channel });
    const recommendations = await buildDatabaseRecommendations(req.user._id, { channel });

    const { start, end } = getDateRangeWindow(String(dateRange));
    const channelValue = normalizeChannelFilter(channel);
    const recentMatch = {
      user: req.user._id,
      orderDate: { $gte: start, $lte: end },
    };
    if (channelValue) recentMatch.channel = channelValue;

    const recentOrders = await Order.find(recentMatch)
      .populate('product', 'name sku')
      .sort({ orderDate: -1 })
      .limit(10)
      .lean();

    const sortedBySales = [...analytics.products].sort((a, b) => b.monthlySales - a.monthlySales);

    res.json({
      success: true,
      ...analytics,
      topSellingProducts: sortedBySales.slice(0, 5),
      slowSellingProducts: [...analytics.products]
        .sort((a, b) => a.monthlySales - b.monthlySales)
        .slice(0, 5),
      recentOrders: recentOrders.map((o) => ({
        id: String(o._id),
        orderNumber: o.orderNumber,
        sku: o.product?.sku || '',
        productName: o.product?.name || '',
        quantity: o.quantity,
        totalAmount: o.totalAmount,
        channel: o.channel,
        status: o.status,
        paymentMethod: o.paymentMethod,
        orderDate: o.orderDate,
      })),
      recommendations,
    });
  } catch (error) {
    next(error);
  }
};
