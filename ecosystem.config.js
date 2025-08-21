module.exports = {
  apps: [{
    name: 'shoploop-web',
    script: 'npx',
    args: 'serve -s build -l 3000',
    cwd: '/mnt/d/ShopLoop/WebView/ShopLoopWeb',
    env: {
      NODE_ENV: 'production',
      PORT: 3000
    },
    instances: 1,
    autorestart: true,
    watch: true,
    ignore_watch: [
      "node_modules",
      "logs",
      ".git",
      "build",
      "*.log"
    ],
    max_memory_restart: '1G',
    error_file: './logs/err.log',
    out_file: './logs/out.log',
    log_file: './logs/combined.log',
    time: true
  }]
};