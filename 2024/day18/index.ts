import { Queue } from "jsr:@cm-iv/queue";

const maxX = 70;
const maxY = maxX;

export default function (input: string) {
    const fallingBytes = input.split(/\s+/g).map(str => {
        const [x, y] = str.split(',').map(Number);
        return { x, y };
    });

    const grid = new Grid(fallingBytes);
    let fallingBytesCount = 1024;
    let possiblePath = grid.getShortestPath(fallingBytesCount);
    const distance = possiblePath?.distance;
    while (possiblePath) {
        // grid.print(possiblePath, fallingBytesCount);
        possiblePath = grid.getShortestPath(++fallingBytesCount);
     }
     fallingBytesCount--;
    return { distance, blockingByte: `${fallingBytes[fallingBytesCount].x},${fallingBytes[fallingBytesCount].y}` };
}

type History<T> = { [key: string]: T };

type Location = { x: number, y: number };

function getKey(loc: Location) {
    return `${loc.x},${loc.y}`;
}

class FallingByte {
    readonly x: number;
    readonly y: number;
    readonly index: number;

    constructor(x: number, y: number, index: number) {
        this.x = x;
        this.y = y;
        this.index = index;
    }
}

class PathNode {
    readonly x: number;
    readonly y: number;
    distance: number;
    previous: PathNode | undefined;
    visited: History<Location>;
    constructor(x: number, y: number, distance: number, visited: History<Location>, previous?: PathNode) {
        this.x = x;
        this.y = y;
        this.visited = visited;
        this.distance = distance;
        this.previous = previous;
        this.visited[this.key] = this;
    }

    get key() { return getKey(this); }
}

function getOptions(location: Location) {
    const options: Location[] = [];
    if (location.x > 0) {
        options.push({ x: location.x - 1, y: location.y });
    }
    if (location.x < maxX) {
        options.push({ x: location.x + 1, y: location.y });
    }
    if (location.y > 0) {
        options.push({ x: location.x, y: location.y - 1 });
    }
    if (location.y < maxY) {
        options.push({ x: location.x, y: location.y + 1 });
    }
    return options;
}

class Grid {

    private readonly fallingBytes: { [key: string]: FallingByte } = {};

    constructor(fallingBytes: Location[]) {
        fallingBytes.forEach((x, i) => {
            this.fallingBytes[`${x.x},${x.y}`] = new FallingByte(x.x, x.y, i);
        });
    }

    getShortestPath(numberFallenBytes: number) {
        const queue = new Queue<PathNode>();
        queue.enqueue(new PathNode(0, 0, 0, {}));
        let current = queue.dequeue();
        while (current && !(current.x === maxX && current.y === maxY)) {
            // this.print(current, numberFallenBytes);
            const options = getOptions(current);
            for (const option of options) {
                if (current.visited[getKey(option)] || (this.fallingBytes[getKey(option)] && this.fallingBytes[getKey(option)].index < numberFallenBytes)) {
                    continue;
                }
                queue.enqueue(new PathNode(option.x, option.y, current.distance + 1, current.visited, current));
            };
            current = queue.dequeue();
        }

        return current;
    }

    print(path: PathNode, numberFallenBytes: number) {
        const map: string[][] = [];
        for (let y = 0; y <= maxY; y++) {
            map[y] = [];
            for (let x = 0; x <= maxX; x++) {
                if (this.fallingBytes[getKey({ x, y })]?.index < numberFallenBytes) {
                    map[y][x] = '#';
                } else {
                    map[y][x] = '.';
                }
            }
        }
        let current: PathNode | undefined = path;
        while (current) {
            map[current.y][current.x] = 'O';
            current = current.previous;
        }

        const mapStr = map.map(row => row.join('')).join('\n');
        console.log(mapStr);
        return mapStr;
    }
}

