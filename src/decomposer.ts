export interface TaskStep {
    id: number;
    description: string;
}

export function decomposeTask(description: string): TaskStep[] {
    // A simple regex-based parser that looks for bullet points, numbered lists, or sentence boundaries
    const steps: TaskStep[] = [];
    
    // Split by newlines first
    const lines = description.split('\n');
    let currentId = 1;

    for (let line of lines) {
        line = line.trim();
        if (!line) continue;

        // Check if line starts with a bullet point or number
        if (/^[-*+]\s+/.test(line) || /^\d+\.\s+/.test(line)) {
            steps.push({
                id: currentId++,
                description: line.replace(/^[-*+]\s+|^\d+\.\s+/, '').trim()
            });
        } 
    }

    // If no lists found, try splitting by sentences for larger blocks
    if (steps.length === 0) {
        const sentences = description.split(/(?<=[.!?])\s+/);
        for (const sentence of sentences) {
            if (sentence.trim()) {
                steps.push({
                    id: currentId++,
                    description: sentence.trim()
                });
            }
        }
    }

    return steps;
}
