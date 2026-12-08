"use strict";
console.log("1. synchronous code");
process.nextTick(() => console.log("2. nextTick callback"));
Promise.resolve().then(() => console.log("3. promise microtask"));
setImmediate(() => console.log("4. setImmediate callback"));
console.log("5. final synchronous line");
