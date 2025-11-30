const path = require('path');
const HtmlWebpackPlugin = require('html-webpack-plugin');

module.exports = {
  entry: './src/index.tsx',
  output: {
    path: path.resolve(__dirname, 'dist'),
    filename: '[name].[contenthash].js',
    clean: true,
    assetModuleFilename: 'assets/[name][ext]'
  },
  resolve: {
    extensions: ['.tsx', '.ts', '.js', '.mjs'],
    fallback: { "fs": false, "path": false, "canvas": false }
  },
  module: {
    rules: [
      {
        test: /\.(ts|tsx)$/,
        use: 'ts-loader',
        exclude: /node_modules/,
      },
      {
        test: /\.css$/i,
        use: ['style-loader', 'css-loader', 'postcss-loader'],
      },
      {
        test: /pdf\.worker\.(min\.)?mjs$/,
        type: 'asset/resource',
        generator: { filename: 'assets/pdf.worker.min.mjs' }
      },
      {
        test: /\.mjs$/,
        include: /node_modules/,
        exclude: /pdf\.worker\.(min\.)?mjs$/,
        type: 'javascript/auto',
        resolve: { fullySpecified: false }
      }
    ],
  },
  plugins: [
    new HtmlWebpackPlugin({ template: './public/index.html' }),
  ],
  devServer: {
    static: { directory: path.join(__dirname, 'public') },
    compress: true,
    port: 3000,
    historyApiFallback: true,
  },
  performance: {
    hints: false
  }
};