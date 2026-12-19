module.exports = {
  apps: [
    {
      name: 'bestcrm-api',
      script: './dist/index.js',
      cwd: '/var/www/best-crm/server',
      instances: 'max',
      exec_mode: 'cluster',
      env: {
        NODE_ENV: 'production',
        PORT: 5000,
      },
      max_memory_restart: '400M',
      error_file: '/var/log/bestcrm/api-error.log',
      out_file: '/var/log/bestcrm/api-out.log',
      merge_logs: true,
      time: true,
    },
  ],
};
