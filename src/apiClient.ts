import * as https from 'https';

export interface QuotaData {
    remainingFraction: number;
    resetTime: string;
    availablePromptCredits?: number;
    availableFlowCredits?: number;
    [key: string]: any;
}

export async function getUserStatus(port: number, csrfToken: string, oauthToken: string): Promise<QuotaData> {
    return new Promise((resolve, reject) => {
        const data = JSON.stringify({});
        
        const options: https.RequestOptions = {
            hostname: '127.0.0.1',
            port: port,
            path: '/exa.language_server_pb.LanguageServerService/GetUserStatus',
            method: 'POST',
            rejectUnauthorized: false,
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${oauthToken}`,
                'x-csrf-token': csrfToken,
                'Content-Length': Buffer.byteLength(data)
            }
        };

        const req = https.request(options, (res) => {
            let body = '';
            res.on('data', d => { body += d; });
            res.on('end', () => {
                if (res.statusCode && res.statusCode >= 200 && res.statusCode < 300) {
                    try {
                        const parsed = JSON.parse(body);
                        resolve(parsed as QuotaData);
                    } catch (e) {
                        reject(new Error('Failed to parse response: ' + body));
                    }
                } else {
                    reject(new Error(`API Error: ${res.statusCode} ${body}`));
                }
            });
        });

        req.on('error', (e) => reject(e));
        req.write(data);
        req.end();
    });
}
