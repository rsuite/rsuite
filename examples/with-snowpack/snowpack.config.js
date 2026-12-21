module.exports = {
  mount: {
    public: '/',
    src: '/assets'
  },
  packageOptions: { knownEntrypoints: ['react-dom'] },
  devOptions: {
    open: 'none',
    port: Number(process.env.PORT) || 8080
  }
};
