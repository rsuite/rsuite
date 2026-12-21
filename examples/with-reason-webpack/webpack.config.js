const { DefinePlugin } = require('webpack');
const HtmlWebpackPlugin = require('html-webpack-plugin');

module.exports = {
  entry: './src/index.bs.js',
  output: { clean: true },
  devServer: { port: 'auto' },
  module: {
    rules: [
      { test: /\.css$/, use: ['style-loader', 'css-loader'] }
    ]
  },
  plugins: [
    // React Suite 4 reads this flag at runtime.
    new DefinePlugin({ 'process.env.RUN_ENV': JSON.stringify('browser') }),
    new HtmlWebpackPlugin({ template: './src/index.html' })
  ]
};
