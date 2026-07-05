const { spawn } = require('child_process');
const path = require('path');

// Configuration
const sourceDir = process.cwd();
const outputZip = './backup.zip';
const excludedFolders = ['.next', 'node_modules'];
const sevenZipPath = 'C:/Program Files/7-Zip/7z.exe';

function runZipWithProgress() {
    // '-bsp1' is the secret sauce for redirecting progress to stdout
    const args = [
        'a', 
        outputZip, 
        path.join(sourceDir, '*'), 
        '-tzip', 
        '-bsp1'
    ];

    // Add exclusions
    excludedFolders.forEach(folder => {
        args.push(`-xr!${folder}`);
    });

    const zipProcess = spawn(sevenZipPath, args);

    console.log(`🚀 Starting compression: ${outputZip}...`);

    // Listen to stdout for percentage updates
    zipProcess.stdout.on('data', (data) => {
        const output = data.toString();
        
        // 7-Zip outputs progress in a format like " 10%" or " 55%"
        // We use a regex to find the digits followed by a percent sign
        const match = output.match(/(\d+)%/);
        if (match) {
            const percentage = match[1];
            process.stdout.write(`\r archiving... ${percentage}% `);
        }
    });

    zipProcess.stderr.on('data', (data) => {
        console.error(`\n⚠️ 7-Zip Warning/Error: ${data}`);
    });

    zipProcess.on('close', (code) => {
        if (code === 0) {
            console.log(`\n✅ Done! Zip created successfully.`);
        } else {
            console.log(`\n❌ 7-Zip exited with code ${code}`);
        }
    });
}

runZipWithProgress();