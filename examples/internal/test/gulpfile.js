const { exec, spawn } = require('child_process');
const { dest, parallel, series, src } = require('gulp');
const exit = require('gulp-exit');
const finalhandler = require('finalhandler');
const http = require('http');
const path = require('path');
const serveStatic = require('serve-static');
const specFiles = ['*.spec.js'];
const webpack = require('webpack-stream');

const server = () => {
  const cmd = 'go build -o bin/example-server github.com/grpc-ecosystem/grpc-gateway/v2/examples/internal/cmd/example-grpc-server';
  return exec(cmd, (error, stdout, stderr) => {
    if (error) {
      console.error(`Clean failed: ${error}`);
    } else {
      console.log('build grpc server success');
    }
  });
}

const gateway = () => {
  const cmd = 'go build -o bin/example-gw github.com/grpc-ecosystem/grpc-gateway/v2/examples/internal/cmd/example-gateway-server';
  return exec(cmd, (error, stdout, stderr) => {
    if (error) {
      console.error(`Clean failed: ${error}`);
    } else {
      console.log('build gw server success');
    }
  });
}

const serveGS = (done, cb) => {
  const gs = spawn('bin/example-server', [], { stdio: 'inherit' }, cb);
  process.on('exit', () => {
    gs.kill();
  });
  done();
}

const serveGW = (done, cb) => {
  const gw = spawn('bin/example-gw', ['--openapi_dir', path.join(__dirname, "../proto/examplepb"),], { stdio: 'inherit' }, cb);
  process.on('exit', () => {
    gw.kill();
  });
  done();
}

const build = (done) => {
  return src(specFiles)
    .pipe(webpack({
      mode: 'production',
      output: { filename: 'spec.js' },
      watch: false,
    }))
    .pipe(dest("spec/javascript"))
    .pipe(exit());
}

// const spec = (done) => {
//   return runSpecs({
//     specDir: "spec/javascript",
//     specFiles: [
//       "spec*.js"
//     ],
//     browser: {
//       name: "chrome"
//     }
//   })
// }

const serve = (done) => {
  const webserver = serveStatic('.', { index: ['index.html', 'index.htm'] });
  const httpserver = http.createServer((req, res) => {
    webserver(req, res, finalhandler(req, res))
  });

  return httpserver.listen(8000);
}

exports.serve = series(serveGS, serveGW, serve);
exports.default = series(parallel(server, gateway), serveGS, serveGW);
