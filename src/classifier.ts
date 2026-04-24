export enum TaskComplexity {
    Simple = 'Simple',
    Routine = 'Routine',
    Complex = 'Complex',
    Critical = 'Critical'
}

export function classifyTask(text: string): TaskComplexity {
    const lowerText = text.toLowerCase();
    
    // Heuristics based on keywords
    const criticalKeywords = ['system design', 'optimize', 'performance optimization', 'security audit', 'architecture', 'vulnerability', 'scalability', 'critical'];
    const complexKeywords = ['debug', 'bug', 'tricky', 'architectural decision', 'code review', 'refactor', 'state management', 'concurrency', 'complex'];
    const routineKeywords = ['feature', 'implement', 'unit test', 'minor refactoring', 'component', 'api endpoint', 'routine'];
    const simpleKeywords = ['typo', 'boilerplate', 'regex', 'trivial', 'format', 'lint', 'comment', 'simple'];

    if (criticalKeywords.some(kw => lowerText.includes(kw))) {
        return TaskComplexity.Critical;
    }
    if (complexKeywords.some(kw => lowerText.includes(kw))) {
        return TaskComplexity.Complex;
    }
    if (routineKeywords.some(kw => lowerText.includes(kw))) {
        return TaskComplexity.Routine;
    }
    if (simpleKeywords.some(kw => lowerText.includes(kw))) {
        return TaskComplexity.Simple;
    }

    // Length-based fallback
    if (text.length > 500) {
        return TaskComplexity.Routine;
    }
    if (text.length < 50) {
        return TaskComplexity.Simple;
    }

    return TaskComplexity.Routine;
}
