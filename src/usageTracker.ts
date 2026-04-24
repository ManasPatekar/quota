import * as vscode from 'vscode';

export interface UsageEntry {
    timestamp: number;
    taskType: string;
    modelUsed: string;
    estimatedCredits: number;
    savedCredits: number;
}

export class UsageTracker {
    private static readonly STORAGE_KEY = 'antigravity_usage_history';
    
    constructor(private context: vscode.ExtensionContext) {}

    public getHistory(): UsageEntry[] {
        return this.context.globalState.get<UsageEntry[]>(UsageTracker.STORAGE_KEY) || [];
    }

    public async logUsage(entry: UsageEntry): Promise<void> {
        const history = this.getHistory();
        history.push(entry);
        
        // Keep last 100 entries
        if (history.length > 100) {
            history.shift();
        }
        
        await this.context.globalState.update(UsageTracker.STORAGE_KEY, history);
    }

    public getTotalSavings(): number {
        const history = this.getHistory();
        return history.reduce((total, entry) => total + entry.savedCredits, 0);
    }
}
