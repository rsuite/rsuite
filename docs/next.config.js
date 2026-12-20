const path = require('path');
const MiniCssExtractPlugin = require('mini-css-extract-plugin');
const CssMinimizerPlugin = require('css-minimizer-webpack-plugin');
const ForkTsCheckerWebpackPlugin = require('fork-ts-checker-webpack-plugin');
const pkg = require('./package.json');
const markdownRenderer = require('./scripts/markdown-renderer');
const { format } = require('date-fns');

const resolveToStaticPath = relativePath => path.resolve(__dirname, relativePath);
const SVG_LOGO_PATH = resolveToStaticPath('./components/icons/svg');

const netlifyContext = process.env.NETLIFY === 'true' ? process.env.CONTEXT : undefined;
const buildEnv = process.env.DOCS_BUILD_ENV || netlifyContext || 'local';
const __USE_SRC__ = buildEnv !== 'production';
const __DEV__ = buildEnv === 'local' || buildEnv === 'dev';
const BUILD_ID = process.env.DEPLOY_ID || format(new Date(), 'yyyyMMddHHmm');

/**
 * @type {import('next').NextConfig}
 */
module.exports = {
  env: {
    VERSION: pkg.version,
    BUILD_ID
  },
  i18n: {
    locales: ['en', 'zh'],
    defaultLocale: 'en',
    localeDetection: false
  },
  eslint: {
    // ESLint is ignored because it's already run in CI workflow
    ignoreDuringBuilds: true
  },
  experimental: {
    externalDir: true
  },
  // Exclude example pages and _components directory from static generation
  exportPathMap: async function (defaultPathMap) {
    const pathMap = { ...defaultPathMap };

    // Remove example pages from static generation
    Object.keys(pathMap).forEach(path => {
      if (path.includes('/examples/')) {
        delete pathMap[path];
      }
    });

    return pathMap;
  },
  /**
   *
   * @param {import('webpack').Configuration} config
   * @param {{ isServer: boolean }}
   */
  webpack(config, { isServer }) {
    config.module.rules.unshift({
      test: /\.svg$/,
      include: SVG_LOGO_PATH,
      issuer: /\.[jt]sx?$/,
      use: [
        {
          loader: '@svgr/webpack',
          options: {
            icon: true
          }
        }
      ]
    });

    const cssLoaders = [
      MiniCssExtractPlugin.loader,
      {
        loader: 'css-loader',
        options: {
          // Public assets are served from /public and should remain browser URLs.
          url: false
        }
      },
      {
        loader: 'postcss-loader',
        options: {
          sourceMap: true,
          postcssOptions: {
            plugins: [require('autoprefixer'), require('postcss-merge-rules')]
          }
        }
      }
    ];

    // SCSS loader configuration
    config.module.rules.push({
      test: /\.scss$/,
      exclude: /\.module\.scss$/,
      use: [
        ...cssLoaders,
        {
          loader: 'sass-loader',
          options: {
            sourceMap: true
          }
        }
      ]
    });

    // SCSS modules configuration
    config.module.rules.push({
      test: /\.module\.scss$/,
      use: [
        ...cssLoaders.slice(0, 1),
        {
          loader: 'css-loader',
          options: {
            sourceMap: true,
            url: false,
            modules: {
              localIdentName: '[local]___[hash:base64:5]'
            }
          }
        },
        ...cssLoaders.slice(2),
        {
          loader: 'sass-loader',
          options: {
            sourceMap: true
          }
        }
      ]
    });

    config.module.rules.push({
      test: /\.md$/,
      use: [
        {
          loader: 'react-code-view/webpack-md-loader',
          options: {
            htmlOptions: {
              // Keep /public assets as browser URLs instead of webpack imports.
              sources: false
            },
            markedOptions: {
              renderer: markdownRenderer([
                'javascript',
                'bash',
                'xml',
                'css',
                'json',
                'diff',
                'typescript'
              ])
              // Pass options to marked
              // See https://marked.js.org/using_advanced#options
            }
          }
        }
      ]
    });

    /**
     * @see https://github.com/vercel/next.js/blob/0bcc6943ae7a8c3c7d1865b4ae090edafe417c7c/packages/next/build/webpack/config/blocks/css/index.ts#L311
     */
    config.plugins.push(
      new MiniCssExtractPlugin({
        experimentalUseImportModule: true, // isWebpack5
        filename: `static/css/[name]-${BUILD_ID}.css`,
        chunkFilename: 'static/css/[contenthash].css',
        ignoreOrder: true // Ignore CSS order warnings
      })
    );

    if (__DEV__) {
      config.plugins.push(new ForkTsCheckerWebpackPlugin());
    }

    config.optimization.minimizer.push(
      /**
       * Minimize CSS using cssnano
       * @see https://webpack.js.org/plugins/css-minimizer-webpack-plugin/
       */
      new CssMinimizerPlugin({
        minimizerOptions: {
          preset: [
            'advanced',
            {
              // Don't modify z-index
              zindex: false,
              // CSS chunks are minified independently, so short keyframe names can collide.
              reduceIdents: {
                keyframes: false
              }
            }
          ]
        }
      })
    );

    config.optimization.splitChunks = {
      ...config.optimization.splitChunks,
      cacheGroups: {
        ...config.optimization.splitChunks.cacheGroups,
        styles: {
          test: /\.module\.(scss|css)$/,
          chunks: 'all',
          enforce: true,
          name: 'styles'
        }
      }
    };

    // If we are building docs with local rsuite from src (local development and review builds),
    // we should stick `react` and `react-dom` imports to docs/node_modules
    // preventing "more than one copy of React" error
    if (__USE_SRC__) {
      config.resolve.alias = {
        ...config.resolve.alias,
        '@/internals': path.resolve(__dirname, '../src/internals'),
        '@rsuite-styles': path.resolve(__dirname, '../src/styles/index.scss'),
        'react-dom': path.resolve(__dirname, './node_modules/react-dom'),
        react: path.resolve(__dirname, './node_modules/react'),
        rsuite: path.resolve(__dirname, '../src')
      };
    } else {
      config.resolve.alias = {
        ...config.resolve.alias,
        '@rsuite-styles': 'rsuite/dist/rsuite.css'
      };
    }

    if (!isServer) {
      config.resolve.fallback = {
        ...config.resolve.fallback,
        fs: false,
        path: false
      };
    }

    return config;
  },
  onDemandEntries: {
    // Period (in ms) where the server will keep pages in the buffer
    maxInactiveAge: 120 * 1e3, // default 25s
    // Number of pages that should be kept simultaneously without being disposed
    pagesBufferLength: 3 // default 2
  },
  typescript: {
    tsconfigPath: __USE_SRC__ ? './tsconfig.local.json' : './tsconfig.json'
  },
  trailingSlash: true,
  pageExtensions: ['tsx', 'ts'],
  redirects() {
    return [
      {
        source: '/design/:theme(default|dark)',
        destination: '/design/:theme/index.html',
        permanent: true
      }
    ];
  },
  swcMinify: true,
  images: {
    remotePatterns: [
      {
        hostname: 'images.unsplash.com'
      }
    ]
  }
};
