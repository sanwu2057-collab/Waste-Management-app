// PM2 Ecosystem Configuration
// Usage: pm2 start ecosystem.config.js

module.exports = {
  apps: [
    {
      name: 'waste-management-app',
      script: './dist/server.cjs',
      instances: 'max',
      exec_mode: 'cluster',
      env: {
        NODE_ENV: 'production',
        PORT: 3000,
      },
      max_memory_restart: '1G',
      
      // Error handling
      error_file: './logs/error.log',
      out_file: './logs/out.log',
      log_file: './logs/combined.log',
      time_format: 'YYYY-MM-DD HH:mm:ss Z',
      
      // Auto restart
      watch: false,
      ignore_watch: ['node_modules', 'dist', 'logs'],
      max_restarts: 10,
      min_uptime: '10s',
      
      // Graceful shutdown
      kill_timeout: 5000,
      wait_ready: true,
      listen_timeout: 3000,
    },
  ],
  
  deploy: {
    production: {
      user: 'app',
      host: 'your-production-server.com',
      ref: 'origin/main',
      repo: 'git@github.com:sanwu2057-collab/Waste-Management-app.git',
      path: '/var/www/waste-management-app',
      'post-deploy': 'npm install && npm run build && pm2 startOrRestart ecosystem.config.js --env production',
    },
    staging: {
      user: 'app',
      host: 'your-staging-server.com',
      ref: 'origin/develop',
      repo: 'git@github.com:sanwu2057-collab/Waste-Management-app.git',
      path: '/var/www/waste-management-app-staging',
      'post-deploy': 'npm install && npm run build && pm2 startOrRestart ecosystem.config.js --env staging',
    },
  },
};
