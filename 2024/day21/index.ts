const directionalKeypad = [
    { val: '>', x: 0, y: 0 },
    { val: '^', x: 1, y: 1 },
    { val: 'v', x: 1, y: 0 },
    { val: '<', x: 2, y: 0 },
    { val: 'A', x: 0, y: 1 }];

const directionalKeypadMap = {
    '>': { x: 0, y: 0 },
    '^': { x: 1, y: 1 },
    'v': { x: 1, y: 0 },
    '<': { x: 2, y: 0 },
    'A': { x: 0, y: 1 }
};

const numericKeypad = [
    { val: '1', x: 2, y: 1 },
    { val: '2', x: 1, y: 1 },
    { val: '3', x: 0, y: 1 },
    { val: '4', x: 2, y: 2 },
    { val: '5', x: 1, y: 2 },
    { val: '6', x: 2, y: 2 },
    { val: '7', x: 2, y: 3 },
    { val: '8', x: 1, y: 3 },
    { val: '9', x: 0, y: 3 },
    { val: '0', x: 1, y: 0 },
    { val: 'A', x: 0, y: 0 }
];

const numericKeypadMap = {
    '1': { x: 2, y: 1 },
    '2': { x: 1, y: 1 },
    '3': { x: 0, y: 1 },
    '4': { x: 2, y: 2 },
    '5': { x: 1, y: 2 },
    '6': { x: 2, y: 2 },
    '7': { x: 2, y: 3 },
    '8': { x: 1, y: 3 },
    '9': { x: 0, y: 3 },
    '0': { x: 1, y: 0 },
    'A': { x: 0, y: 0 }
};

//too much work. I don't want to do this right now.