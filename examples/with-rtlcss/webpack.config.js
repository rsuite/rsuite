const HtmlWebpackPlugin = require('html-webpack-plugin');
const MiniCssExtractPlugin = require('mini-css-extract-plugin');
const RtlCssPlugin = require('rtlcss-webpack-plugin');

module.exports = {
  entry: { app: './src/index.js', style: './src/index.css' },
  output: { clean: true },
  devServer: { port: 'auto' },
  module: {
    rules: [
      { test: /\.js$/, exclude: /node_modules/, use: 'babel-loader' },
      { test: /\.css$/, include: /node_modules/, use: ['style-loader', 'css-loader'] },
      { test: /\.css$/, exclude: /node_modules/, use: [MiniCssExtractPlugin.loader, 'css-loader'] }
    ]
  },
  plugins: [
    new MiniCssExtractPlugin({ filename: 'style.css' }),
    new RtlCssPlugin('style.rtl.css'),
    new HtmlWebpackPlugin({ template: './src/index.html', chunks: ['app'] })
  ]
};
