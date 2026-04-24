import * as vscode from 'vscode';
import { QuotaData } from './apiClient';
import { UsageTracker } from './usageTracker';

export class DashboardPanel {
    public static currentPanel: DashboardPanel | undefined;
    private readonly _panel: vscode.WebviewPanel;
    private _disposables: vscode.Disposable[] = [];

    private constructor(panel: vscode.WebviewPanel, private context: vscode.ExtensionContext, private tracker: UsageTracker, private getLatestQuota: () => QuotaData | null) {
        this._panel = panel;
        this._panel.onDidDispose(() => this.dispose(), null, this._disposables);
        this._update();
    }

    public static createOrShow(context: vscode.ExtensionContext, tracker: UsageTracker, getLatestQuota: () => QuotaData | null) {
        const column = vscode.window.activeTextEditor ? vscode.window.activeTextEditor.viewColumn : undefined;

        if (DashboardPanel.currentPanel) {
            DashboardPanel.currentPanel._panel.reveal(column);
            DashboardPanel.currentPanel._update();
            return;
        }

        const panel = vscode.window.createWebviewPanel(
            'antigravityDashboard',
            'Antigravity Quota Dashboard',
            column || vscode.ViewColumn.One,
            { enableScripts: true }
        );

        DashboardPanel.currentPanel = new DashboardPanel(panel, context, tracker, getLatestQuota);
    }

    private _update() {
        const quota = this.getLatestQuota();
        const history = this.tracker.getHistory();
        const totalSavings = this.tracker.getTotalSavings().toFixed(2);
        
        let quotaHtml = '<p>No quota data available yet. Please wait for the monitor to update.</p>';
        if (quota) {
            const actualQuota = quota.quotaInfo || quota;
            const remaining = actualQuota.remainingFraction !== undefined ? actualQuota.remainingFraction : 1;
            const percentage = Math.round(remaining * 100);
            
            quotaHtml = `
                <div class="card">
                    <h2>Current Quota</h2>
                    <p>Remaining: <strong>${percentage}%</strong></p>
                    <div class="progress-bar">
                        <div class="progress" style="width: ${percentage}%; background-color: ${percentage > 50 ? 'green' : (percentage > 20 ? 'orange' : 'red')}"></div>
                    </div>
                    <p>Prompt Credits: <strong>${actualQuota.availablePromptCredits ?? 'N/A'}</strong></p>
                    <p>Flow Credits: <strong>${actualQuota.availableFlowCredits ?? 'N/A'}</strong></p>
                    <p>Next Reset: <strong>${actualQuota.resetTime ? new Date(actualQuota.resetTime).toLocaleString() : 'Unknown'}</strong></p>
                </div>
            `;
        }

        let historyHtml = '<ul>';
        for (let entry of history.slice().reverse().slice(0, 10)) {
            historyHtml += `<li>${new Date(entry.timestamp).toLocaleTimeString()}: ${entry.taskType} - Used ${entry.modelUsed} (${entry.estimatedCredits.toFixed(2)} credits)</li>`;
        }
        historyHtml += '</ul>';

        this._panel.webview.html = `
            <!DOCTYPE html>
            <html lang="en">
            <head>
                <meta charset="UTF-8">
                <meta name="viewport" content="width=device-width, initial-scale=1.0">
                <title>Antigravity Dashboard</title>
                <style>
                    body { font-family: var(--vscode-font-family); color: var(--vscode-editor-foreground); padding: 20px; }
                    .card { background: var(--vscode-editor-background); border: 1px solid var(--vscode-widget-border); padding: 15px; border-radius: 5px; margin-bottom: 20px; }
                    .progress-bar { width: 100%; height: 20px; background-color: #333; border-radius: 10px; overflow: hidden; margin: 10px 0; }
                    .progress { height: 100%; transition: width 0.3s; }
                    h1, h2, h3 { color: var(--vscode-editor-foreground); }
                    .savings { font-size: 1.5em; color: green; font-weight: bold; }
                </style>
            </head>
            <body>
                <h1>Antigravity Credit Optimizer</h1>
                
                <div class="card">
                    <h2>Savings Report</h2>
                    <p>Estimated credits saved by following recommendations:</p>
                    <p class="savings">+${totalSavings}</p>
                </div>

                ${quotaHtml}

                <div class="card">
                    <h2>Recent Task History (Last 10)</h2>
                    ${history.length > 0 ? historyHtml : '<p>No history recorded yet.</p>'}
                </div>
            </body>
            </html>
        `;
    }

    public dispose() {
        DashboardPanel.currentPanel = undefined;
        this._panel.dispose();
        while (this._disposables.length) {
            const x = this._disposables.pop();
            if (x) x.dispose();
        }
    }
}
