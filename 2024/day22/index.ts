export default function (input: string) {

    const merchants = input.split('\r\n').map(n => new Merchant(parseInt(n)));
    Array.from({ length: 2000 }).forEach(() => merchants.forEach(m => m.calculate()));

    const secretSum = merchants.map(m => m.secretNumber).reduce((a, b) => a + b);
    const maxBananas = globalPatterns.keys().map(k => ({k,bananas:globalPatterns.get(k)!})).toArray().sort((a, b) => b.bananas - a.bananas)[0].bananas;
    return { secretSum, maxBananas };
}

const globalPatterns: Map<string, number> = new Map();

class Merchant {
    secretNumber: number;
    localPatterns: Map<string, number> = new Map();
    currentSequence: number[] = [];

    static toBits(a: number, b: number) {
        const astr = a.toString(2);
        const bstr = b.toString(2);
        let result = 0;
        for (let i = 0; i < astr.length || i < bstr.length; i++) {
            const aBit = astr[astr.length - i - 1] || '0';
            const bBit = bstr[bstr.length - i - 1] || '0';
            if (aBit !== bBit) {
                result += Math.pow(2, i);
            }
        }
        return result;
    }

    constructor(secretNumber: number) {
        this.secretNumber = secretNumber;
    }

    mixAndPrune(num: number) {
        this.secretNumber = Merchant.toBits(num, this.secretNumber) % 16777216;
    }

    getPrice() {
        const secretString = this.secretNumber.toString();
        const lastDigit = parseInt(secretString.charAt(secretString.length - 1));
        return lastDigit;
    }

    calculate() {
        const price = this.getPrice();
        this.mixAndPrune(this.secretNumber * 64);
        this.mixAndPrune(Math.floor(this.secretNumber / 32));
        this.mixAndPrune(this.secretNumber * 2048);
        const newPrice = this.getPrice();
        const difference = price - newPrice;
        if (this.currentSequence.length === 4) {
            this.currentSequence.shift();
        }
        this.currentSequence.push(difference);
        if (this.currentSequence.length === 4) {
            const pattern = this.currentSequence.join('');
            if (!this.localPatterns.has(pattern)) {
                this.localPatterns.set(pattern, newPrice);
                if (!globalPatterns.has(pattern)) {
                    globalPatterns.set(pattern, newPrice);
                } else {
                    globalPatterns.set(pattern, globalPatterns.get(pattern)! + newPrice);
                }
            }
        }
    }
}