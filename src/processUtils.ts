import * as cp from 'child_process';
import * as util from 'util';

const exec = util.promisify(cp.exec);

export interface LSInfo {
    port: number;
    csrfToken: string;
}

export async function findLanguageServerProcess(): Promise<LSInfo | null> {
    try {
        let command = '';
        if (process.platform === 'win32') {
            command = 'wmic process where "CommandLine like \'%antigravity-language-server%\'" get CommandLine';
        } else {
            command = 'ps -eo command | grep antigravity-language-server | grep -v grep';
        }
        
        const { stdout } = await exec(command);
        if (!stdout) return null;

        // Parse the command line to find port and csrf token
        // Example args: --port=12345 --csrf-token=abcde
        const portMatch = stdout.match(/--port=(\d+)/);
        const csrfMatch = stdout.match(/--csrf-token=([^\s]+)/) || stdout.match(/--csrf=([^\s]+)/);
        
        if (portMatch && csrfMatch) {
            return {
                port: parseInt(portMatch[1], 10),
                csrfToken: csrfMatch[1].replace(/["']/g, "")
            };
        }
    } catch (e) {
        console.error('Error finding language server:', e);
    }
    return null;
}
