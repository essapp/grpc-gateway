const { runSpecs, startServer } = require("jasmine-browser-runner");

const defaultTask = () => {
  return import('./spec/support/jasmine-browser.mjs')
    .then(function ({ default: config }) {
      //  config.projectBaseDir = path.resolve('some/path');
      runSpecs(config);
    });
}

exports.default = defaultTask