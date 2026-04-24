import * as vscode from 'vscode';

export class TokenManager {
    private static readonly TOKEN_KEY = 'antigravity_refresh_token';
    
    constructor(private secretStorage: vscode.SecretStorage) {}

    async storeToken(token: string): Promise<void> {
        await this.secretStorage.store(TokenManager.TOKEN_KEY, token);
    }

    async getToken(): Promise<string | undefined> {
        return await this.secretStorage.get(TokenManager.TOKEN_KEY);
    }

    async deleteToken(): Promise<void> {
        await this.secretStorage.delete(TokenManager.TOKEN_KEY);
    }
}
