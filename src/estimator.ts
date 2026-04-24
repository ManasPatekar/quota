export interface Estimate {
    tokens: number;
    estimatedCredits: number;
}

export function estimateCredits(text: string, modelName: string): Estimate {
    // Rough estimation: 1 token ~= 4 characters
    const estimatedTokens = Math.ceil(text.length / 4);
    
    // Assign arbitrary multipliers for models
    let creditMultiplier = 1;
    if (modelName.includes('Opus')) {
        creditMultiplier = 10;
    } else if (modelName.includes('Sonnet')) {
        creditMultiplier = 5;
    } else if (modelName.includes('Pro')) {
        creditMultiplier = 2;
    } else {
        creditMultiplier = 1; // Flash
    }

    // Base cost + token cost
    const baseCost = 10; 
    const estimatedCredits = baseCost + (estimatedTokens * creditMultiplier * 0.01);

    return {
        tokens: estimatedTokens,
        estimatedCredits: Number(estimatedCredits.toFixed(2))
    };
}
