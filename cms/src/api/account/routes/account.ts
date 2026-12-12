export default {
  routes: [
    {
      method: 'GET',
      path: '/account/profile',
      handler: 'account.profile',
    },
    {
      method: 'PUT',
      path: '/account/profile',
      handler: 'account.updateProfile',
    },
    {
      method: 'POST',
      path: '/account/saved/:documentId',
      handler: 'account.toggleSaved',
    },
  ],
};
