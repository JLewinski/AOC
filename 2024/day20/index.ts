type Location = { x: number, y: number, distance: number };

class Grid {
    readonly locationsMap: Map<string, Location> = new Map();
    readonly shortcuts: Map<string, number> = new Map();

    readonly numShrotcuts: Map<number, number> = new Map();

    private start!: Location;
    private end!: Location;

    constructor(input: string) {
        const map = input.split('\r\n').map((line) => line.split(''));
        const originalDistance = 0;
        for (let y = 0; y < map.length; y++) {
            for (let x = 0; x < map[y].length; x++) {
                if (map[y][x] === 'S') {
                    this.start = { x, y, distance: 0 };
                } else if (map[y][x] === 'E') {
                    this.end = { x, y, distance: 0 };
                } else if (map[y][x] === '.') {
                    this.locationsMap.set(`${x},${y}`, { x, y, distance: originalDistance });
                }
            }
        }
        this.start.distance = this.locationsMap.size;
        this.locationsMap.set(`${this.start.x},${this.start.y}`, this.start);
        this.locationsMap.set(`${this.end.x},${this.end.y}`, this.end);

        this.setDistances();
        this.setShortcuts();
    }

    setShortcuts() {
        this.locationsMap.values().forEach(location => {
            this.locationsMap.values().forEach(location2 => {
                if (location === location2) { return; }
                const distance = Math.abs(location.x - location2.x) + Math.abs(location.y - location2.y);
                const timeSaved = Math.abs(location.distance - location2.distance) - distance;
                if (distance <= 20 && timeSaved >= 100) {
                    if (this.numShrotcuts.has(timeSaved)) {
                        this.numShrotcuts.set(timeSaved, this.numShrotcuts.get(timeSaved)! + .5);
                    } else {
                        this.numShrotcuts.set(timeSaved, .5);
                    }
                    // this.shortcuts.set(`${location.x},${location.y},${location2.x},${location2.y}`, timeSaved);
                    // this.shortcuts.set(`${location2.x},${location2.y},${location.x},${location.y}`, timeSaved);
                }
            });
        });
    }

    setDistances() {
        let currentLocation = this.start;
        while (currentLocation != this.end) {
            const nextLocation = this.getNextLocation(currentLocation) as Location;
            nextLocation.distance = currentLocation.distance + 1;
            currentLocation = nextLocation;
        }
    }

    getNextLocation(location: Location) {

        let key = `${location.x + 1},${location.y}`;
        if (this.locationsMap.has(key)) {
            const next = this.locationsMap.get(key)!;
            if (next.distance === 0) {
                return next;
            }
        }

        key = `${location.x - 1},${location.y}`;
        if (this.locationsMap.has(key)) {
            const next = this.locationsMap.get(key)!;
            if (next.distance === 0) {
                return next;
            }
        }

        key = `${location.x},${location.y + 1}`;
        if (this.locationsMap.has(key)) {
            const next = this.locationsMap.get(key)!;
            if (next.distance === 0) {
                return next;
            }
        }

        key = `${location.x},${location.y - 1}`;
        if (this.locationsMap.has(key)) {
            const next = this.locationsMap.get(key)!;
            if (next.distance === 0) {
                return next;
            }
        }
    }
}

export default function main(input: string) {
    const grid = new Grid(input);
    return grid.numShrotcuts.values().reduce((acc, val) => acc + val, 0);
    //43305935 is too high
}