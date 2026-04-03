const path = require("path");
const HtmlWebpackPlugin = require("html-webpack-plugin");

module.exports = {
  mode: "development",
  entry: "./src/project.js",
  output: {
    filename: "main.js",
    path: path.resolve(__dirname, "dist"),
    clean: true,
  },
  plugins: [
    new HtmlWebpackPlugin({
      template: "./src/template.html",
    }),
  ],
  module: {
  rules: [
    {
      test: /\.css$/i,
      use: ["style-loader", "css-loader"],
    },
  ],
},

  devServer: {
    port: 3000,
    hot: true,
    // liveReload: false,
    open: { app: { name: "chrome" } },
    static: false,
    historyApiFallback: true,
    watchFiles: ["./src/template.html"]
  }
};
