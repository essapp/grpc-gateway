const { exec, spawn } = require('child_process');
const { parallel, series } = require('gulp');
const finalhandler = require('finalhandler');
const http = require('http');
const path = require('path');
const serveStatic = require('serve-static');

const buildGS = () => {
  const cmd = 'go build -o bin/example-server github.com/grpc-ecosystem/grpc-gateway/v2/examples/internal/cmd/example-grpc-server';
  return exec(cmd, (error, stdout, stderr) => {
    if (error) {
      console.error(`Clean failed: ${error}`);
    } else {
      console.log('build grpc server success');
    }
  });
}

const buildGW = () => {
  const cmd = 'go build -o bin/example-gw github.com/grpc-ecosystem/grpc-gateway/v2/examples/internal/cmd/example-gateway-server';
  return exec(cmd, (error, stdout, stderr) => {
    if (error) {
      console.error(`Clean failed: ${error}`);
    } else {
      console.log('build gw server success');
    }
  });
}

const runGS = (done, cb) => {
  const gs = spawn('bin/example-server', [], { stdio: 'inherit' }, cb);
  process.on('exit', () => {
    gs.kill();
  });
  done();
}

const runGW = (done, cb) => {
  const gw = spawn('bin/example-gw', ['--openapi_dir', path.join(__dirname, "../proto/examplepb"),], { stdio: 'inherit' }, cb);
  process.on('exit', () => {
    gw.kill();
  });
  done();
}

const serve = () => {
  const webserver = serveStatic('.', { index: ['index.html', 'index.htm'] });
  const httpserver = http.createServer((req, res) => {
    webserver(req, res, finalhandler(req, res))
  });

  return httpserver.listen(8000);
}

exports.serve = series(runGS, runGW, serve);
exports.default = series(parallel(buildGS, buildGW), runGS, runGW);
