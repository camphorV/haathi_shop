export default {
  routes: [
    {
      method: 'POST',
      path: '/orders/checkout',
      handler: 'order.checkout',
    },
    {
      method: 'GET',
      path: '/orders/mine',
      handler: 'order.mine',
    },
    {
      method: 'POST',
      path: '/stripe/webhook',
      handler: 'order.webhook',
      config: {
        auth: false,
      },
    },
  ],
};
