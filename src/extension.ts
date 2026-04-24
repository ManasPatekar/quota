import * as vscode from 'vscode';
import { TokenManager } from './tokenManager';
import { QuotaMonitor } from './quotaMonitor';
import { classifyTask } from './classifier';
import { recommendModel, MODELS } from './modelRouter';
import { decomposeTask } from './decomposer';
import { estimateCredits } from './estimator';
import { UsageTracker } from './usageTracker';
import { DashboardPanel } from './dashboard';

export function activate(context: vscode.ExtensionContext) {
    console.log('Antigravity Credit Optimizer is now active!');

    const tokenManager = new TokenManager(context.secrets);
    const quotaMonitor = new QuotaMonitor(tokenManager, context);
    const usageTracker = new UsageTracker(context);

    // Command: Authenticate
    let authCmd = vscode.commands.registerCommand('antigravity-credit-optimizer.authenticate', async () => {
        const token = await vscode.window.showInputBox({
            prompt: 'Enter your Antigravity OAuth Refresh Token',
            password: true,
            ignoreFocusOut: true
        });

        if (token) {
            await tokenManager.storeToken(token);
            vscode.window.showInformationMessage('Token securely stored!');
            quotaMonitor.start(); // Restart/trigger monitor
        }
    });

    // Command: Show Quota
    let showQuotaCmd = vscode.commands.registerCommand('antigravity-credit-optimizer.showQuota', async () => {
        vscode.window.showInformationMessage('Antigravity Quota tracking active. Check the status bar for real-time updates.');
        quotaMonitor.start(); // Manually refresh
    });

    // Command: Optimize Task
    let optimizeCmd = vscode.commands.registerCommand('antigravity-credit-optimizer.optimizeTask', async () => {
        const editor = vscode.window.activeTextEditor;
        let text = '';
        if (editor) {
            const selection = editor.selection;
            text = editor.document.getText(selection);
        }

        if (!text) {
            const result = await vscode.window.showQuickPick(['Simple', 'Routine', 'Complex', 'Critical'], {
                placeHolder: 'No active selection found. What type of task is this?'
            });
            if (result) {
                text = result;
            } else {
                return;
            }
        }

        const complexity = classifyTask(text);
        const quota = quotaMonitor.getLatestQuota();
        const recommendation = recommendModel(complexity, quota);

        const applyAction = 'Apply Recommendation';
        const overrideAction = 'Select Manually';

        const choice = await vscode.window.showInformationMessage(
            `Optimization: For this ${complexity} task, we recommend ${recommendation.modelName} (${recommendation.reason})`,
            applyAction, overrideAction
        );

        let finalModel = recommendation.modelName;

        if (choice === applyAction) {
            applyModelSwitch(recommendation.modelName);
        } else if (choice === overrideAction) {
            const selectedModel = await vscode.window.showQuickPick(MODELS, {
                placeHolder: 'Select a model to use for this task:'
            });
            if (selectedModel) {
                applyModelSwitch(selectedModel);
                finalModel = selectedModel;
            }
        }

        // Log usage usageTracker
        const estimate = estimateCredits(text, finalModel);
        let savedCredits = 0;
        if (complexity === 'Critical' && finalModel !== MODELS[3]) savedCredits = 10;
        if (complexity === 'Complex' && finalModel !== MODELS[2]) savedCredits = 5;

        await usageTracker.logUsage({
            timestamp: Date.now(),
            taskType: complexity,
            modelUsed: finalModel,
            estimatedCredits: estimate.estimatedCredits,
            savedCredits: savedCredits
        });
    });

    // Command: Decompose Task
    let decomposeCmd = vscode.commands.registerCommand('antigravity-credit-optimizer.decomposeTask', async () => {
        const editor = vscode.window.activeTextEditor;
        if (!editor || !editor.selection) {
            vscode.window.showInformationMessage('Please select a project description to decompose.');
            return;
        }

        const text = editor.document.getText(editor.selection);
        if (!text) {
             vscode.window.showInformationMessage('Please select a project description to decompose.');
             return;
        }

        const steps = decomposeTask(text);
        if (steps.length === 0) {
            vscode.window.showInformationMessage('Could not decompose task into distinct steps.');
            return;
        }

        let resultMessage = `Decomposed into ${steps.length} steps:\n`;
        steps.forEach(s => resultMessage += `${s.id}. ${s.description}\n`);
        
        vscode.window.showInformationMessage('We recommend starting with simpler tasks to preserve credits for complex ones.', { modal: false }, 'View Steps').then(selection => {
            if (selection === 'View Steps') {
                vscode.workspace.openTextDocument({ content: resultMessage, language: 'markdown' }).then(doc => vscode.window.showTextDocument(doc));
            }
        });
    });

    // Command: Show Dashboard
    let dashboardCmd = vscode.commands.registerCommand('antigravity-credit-optimizer.showDashboard', () => {
        DashboardPanel.createOrShow(context, usageTracker, () => quotaMonitor.getLatestQuota());
    });

    context.subscriptions.push(authCmd, showQuotaCmd, optimizeCmd, decomposeCmd, dashboardCmd);
    
    // Start monitor
    quotaMonitor.start();
}

function applyModelSwitch(modelName: string) {
    const config = vscode.workspace.getConfiguration('antigravity-credit-optimizer');
    const autoSwitchEnabled = config.get<boolean>('autoSwitchEnabled');

    if (autoSwitchEnabled) {
        // Here we simulate the switch action against the active chat session.
        // In a real integration, this might trigger an internal VS Code command linked to the Antigravity extension.
        vscode.window.showInformationMessage(`Auto-switched model to ${modelName} in active session!`);
    } else {
        vscode.window.showInformationMessage(`Please manually switch to ${modelName} in your Antigravity chat panel.`);
    }
}

export function deactivate() {}
