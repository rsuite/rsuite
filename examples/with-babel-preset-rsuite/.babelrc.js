module.exports = {
  presets: [
    '@babel/preset-env',
    '@babel/preset-react',
    ['rsuite', { libraryDirectory: 'esm', style: false }]
  ]
};
