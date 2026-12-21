const HtmlWebpackPlugin = require('html-webpack-plugin');
const MiniCssExtractPlugin = require('mini-css-extract-plugin');
const themes = require('./themes.config');

const entries = Object.keys(themes).map(name => [name, `./src/less/index.less?${name}`]);

module.exports = {
  entry: { app: './src/index.js', ...Object.fromEntries(entries) },
  output: { clean: true },
  devServer: { port: 'auto' },
  module: {
    rules: [
      { test: /\.js$/, exclude: /node_modules/, use: 'babel-loader' },
      {
        test: /\.less$/,
        use: [
          MiniCssExtractPlugin.loader,
          'css-loader',
          {
            loader: 'less-loader',
            options: {
              lessOptions: context => ({
                javascriptEnabled: true,
                modifyVars: themes[context.resourceQuery.slice(1)]
              })
            }
          }
        ]
      }
    ]
  },
  plugins: [
    new MiniCssExtractPlugin({ filename: '[name].css' }),
    new HtmlWebpackPlugin({ template: './src/index.html', chunks: ['app'] })
  ]
};
