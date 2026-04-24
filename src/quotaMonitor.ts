import * as vscode from 'vscode';
import { findLanguageServerProcess } from './processUtils';
import { getUserStatus, QuotaData } from './apiClient';
import { TokenManager } from './tokenManager';

export class QuotaMonitor {
    private statusBarItem: vscode.StatusBarItem;
    private timer: NodeJS.Timeout | null = null;
    private lastQuotaData: QuotaData | null = null;
    private lastAlertedPercentage: number = 100;
    
    constructor(
        private tokenManager: TokenManager,
        private context: vscode.ExtensionContext
    ) {
        this.statusBarItem = vscode.window.createStatusBarItem(vscode.StatusBarAlignment.Right, 100);
        this.statusBarItem.command = 'antigravity-credit-optimizer.showQuota';
        context.subscriptions.push(this.statusBarItem);
    }

    public start() {
        this.statusBarItem.show();
        this.statusBarItem.text = '$(sync~spin) Checking Quota...';
        this.updateQuota();
        
        // Poll every 60 seconds
        this.timer = setInterval(() => this.updateQuota(), 60000);
    }

    public stop() {
        if (this.timer) {
            clearInterval(this.timer);
            this.timer = null;
        }
        this.statusBarItem.hide();
    }

    private async updateQuota() {
        try {
            const token = await this.tokenManager.getToken();
            if (!token) {
                this.statusBarItem.text = '$(key) Quota: No Auth';
                this.statusBarItem.tooltip = 'Click to authenticate';
                this.statusBarItem.command = 'antigravity-credit-optimizer.authenticate';
                return;
            }

            const lsInfo = await findLanguageServerProcess();
            if (!lsInfo) {
                this.statusBarItem.text = '$(error) Quota: LS Not Found';
                this.statusBarItem.tooltip = 'Language server not running or could not be detected.';
                this.statusBarItem.command = 'antigravity-credit-optimizer.showQuota';
                return;
            }

            const data = await getUserStatus(lsInfo.port, lsInfo.csrfToken, token);
            this.lastQuotaData = data;
            this.updateStatusBar(data);
            
        } catch (error) {
            console.error('Error updating quota:', error);
            this.statusBarItem.text = '$(warning) Quota: Error';
            this.statusBarItem.tooltip = error instanceof Error ? error.message : String(error);
        }
    }

    private updateStatusBar(data: QuotaData) {
        // Try to handle nested quotaInfo wrapper if present
        const quotaInfo = data.quotaInfo || data;
        const remainingFraction = quotaInfo.remainingFraction !== undefined ? quotaInfo.remainingFraction : 1;
        const percentage = Math.round(remainingFraction * 100);
        
        let icon = '$(check)';
        let color = '#a6e22e'; // green
        if (percentage < 20) {
            icon = '$(alert)';
            color = '#f92672'; // red
        } else if (percentage < 50) {
            icon = '$(warning)';
            color = '#fd971f'; // yellow
        }

        this.statusBarItem.text = `${icon} Quota: ${percentage}%`;
        this.statusBarItem.color = color;
        
        // Low Quota Alerts
        if (percentage <= 15 && this.lastAlertedPercentage > 15) {
            vscode.window.showWarningMessage(`You have ${percentage}% credits left. Consider switching to Gemini for routine tasks.`);
            this.lastAlertedPercentage = percentage;
        } else if (percentage > 15) {
            // Reset alert threshold if quota increases
            this.lastAlertedPercentage = percentage;
        }

        const resetStr = quotaInfo.resetTime ? new Date(quotaInfo.resetTime).toLocaleString() : 'Unknown';
        this.statusBarItem.tooltip = new vscode.MarkdownString(
            `**Detailed Quota Breakdown**\n\n` +
            `- **Remaining:** ${percentage}%\n` +
            `- **Prompt Credits:** ${quotaInfo.availablePromptCredits ?? 'N/A'}\n` +
            `- **Flow Credits:** ${quotaInfo.availableFlowCredits ?? 'N/A'}\n` +
            `- **Reset Time:** ${resetStr}`
        );
        this.statusBarItem.command = 'antigravity-credit-optimizer.showQuota';
    }

    public getLatestQuota(): QuotaData | null {
        return this.lastQuotaData;
    }
}
