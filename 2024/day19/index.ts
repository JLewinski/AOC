export default function main(input: string) {
    const firstLineEnd = input.indexOf('\r\n');
    const towels = input.substring(0, firstLineEnd).split(/,\s/g).map(towel => ({ value: towel, regex: new RegExp(towel, "g") }));
    const towelsDictionary = towels.reduce((acc, curr) => { acc[curr.value] = curr; return acc; }, {} as Record<string, { value: string, regex: RegExp }>);
    const patterns = input.substring(firstLineEnd).split(/\s+/).filter(x => x.length);

    const possiblePatterns = patterns.map(pattern => {
        const numPossible = new Array<number>(pattern.length + 1).fill(0);
        numPossible[pattern.length] = 1;
        for (let i = pattern.length - 1; i >= 0; i--) {
            for (let j = 0; j < pattern.length - i; j++) {
                const subPattern = pattern.substring(i, i + j + 1);
                if (towelsDictionary[subPattern]) {
                    numPossible[i] += numPossible[i + towelsDictionary[subPattern].value.length];
                }
            }
        }

        return numPossible[0];
    }).filter(x => x);

    return { sum: possiblePatterns.reduce((acc, curr) => acc + curr, 0), patterns: possiblePatterns.length };
}