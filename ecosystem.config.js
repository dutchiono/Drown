module.exports = {
    apps: [{
        name: "copytrader-backend",
        cwd: "./backend",
        script: "index.js",
        env: {
            NODE_ENV: "production",
            PORT: 4000
        },
        // Safe restart settings
        exp_backoff_restart_delay: 100,
        max_memory_restart: "400M"
    }]
};
