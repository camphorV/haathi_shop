export default {
  routes: [
    {
      method: 'GET',
      path: '/products/preview/:slug',
      handler: 'product.preview',
      config: {
        auth: false,
      },
    },
  ],
};
