
const { execSync } = require('child_process');
const path = require('path');

async function main() {
    try {
        console.log('Running native seed script...');
        const scriptPath = path.join(__dirname, 'seed-native.js');
        execSync(`node "${scriptPath}"`, { stdio: 'inherit' });
    } catch (e) {
        console.error('Error running seed script:', e);
        process.exit(1);
    }
}

main();
