// Code examples for the visualizer
export const codeExamples = {
    basic: {
        name: 'Basic Variables',
        code: `let x = 10;
let y = 20;
let sum = x + y;
console.log(sum);`
    },

    functions: {
        name: 'Function Calls',
        code: `function greet(name) {
  return 'Hello, ' + name + '!';
}

function main() {
  const message = greet('World');
  console.log(message);
}

main();`
    },

    callback: {
        name: 'Callbacks & setTimeout',
        code: `console.log('Start');

setTimeout(() => {
  console.log('Timeout 1');
}, 1000);

setTimeout(() => {
  console.log('Timeout 2');
}, 500);

console.log('End');`
    },

    promises: {
        name: 'Promises',
        code: `console.log('Start');

const promise = new Promise((resolve) => {
  console.log('Promise executor');
  resolve('Success!');
});

promise.then((result) => {
  console.log('Then:', result);
});

console.log('End');`
    },

    promiseChain: {
        name: 'Promise Chain',
        code: `Promise.resolve(1)
  .then(x => {
    console.log('First:', x);
    return x + 1;
  })
  .then(x => {
    console.log('Second:', x);
    return x + 1;
  })
  .then(x => {
    console.log('Third:', x);
  });

console.log('Synchronous');`
    },

    asyncAwait: {
        name: 'Async/Await',
        code: `async function fetchData() {
  console.log('Fetching...');
  const result = await Promise.resolve('Data');
  console.log('Got:', result);
  return result;
}

console.log('Before');
fetchData();
console.log('After');`
    },

    eventLoop: {
        name: 'Event Loop Demo',
        code: `console.log('1. Sync start');

setTimeout(() => {
  console.log('4. Timeout (macrotask)');
}, 0);

Promise.resolve().then(() => {
  console.log('3. Promise (microtask)');
});

console.log('2. Sync end');`
    },

    closure: {
        name: 'Closures',
        code: `function createCounter() {
  let count = 0;
  return function() {
    count++;
    return count;
  };
}

const counter = createCounter();
console.log(counter()); // 1
console.log(counter()); // 2
console.log(counter()); // 3`
    },

    recursion: {
        name: 'Recursion',
        code: `function factorial(n) {
  if (n <= 1) return 1;
  return n * factorial(n - 1);
}

const result = factorial(5);
console.log('5! =', result);`
    },

    mixedAsync: {
        name: 'Mixed Async',
        code: `console.log('Script start');

setTimeout(() => {
  console.log('setTimeout');
}, 0);

Promise.resolve()
  .then(() => console.log('Promise 1'))
  .then(() => console.log('Promise 2'));

Promise.resolve().then(() => {
  console.log('Promise 3');
  setTimeout(() => {
    console.log('setTimeout inside promise');
  }, 0);
});

console.log('Script end');`
    }
}

export type ExampleKey = keyof typeof codeExamples
