// let obj1 = {a: 1};
// let obj2 = Object.assign({}, obj1);
// console.log(obj2);

// let obj1 = {a:1};
// let obj2 = {b:2};
// let merged = Object.assign({}, obj1,obj2);
// console.log(merged);

// const obj1 = {a:1};
// Object.assign(obj1,{a:2},{b:3});
// console.log(obj1);

// console.log([[1],2,[[3],4]].flat(1));

// kashish aggarwal
// shubham sharma
// yash garg h
// sayna gupta
// avish kamra
// kavya gupta

// let arr = [1,2,3];
// arr.length = 0;
// console.log(arr);

// let arr = [1,2,3];
// arr.splice(1,1,4,5);
// console.log(arr); // [1, 2, 3]
// let arr = [1, [[2],4, 3], [4]];
// console.log(arr.flat(2)); // [1, 2, 3, 4]
// let arr = [[1, 2] ,3 ,4,[1,2,3],[[4,5,6]]];
// console.log(arr.flat(2)); // [1, 2, 3, 4]
// let jsonData = {name: "John", age: 30};
// let obj = JSON.stringify(jsonData); 
// console.log(obj);

// let person = { name: "Alice", age: 25, city: "London" };  
// console.log(person.name); // Alice 
// console.log(person.age); // 25
// let student = {name: "Aman",marks: 90,age: 25};
// let { name, ...rest } = student; 
// console.log(rest); 

let name = '{"John": "John", "Jane": "Jane", "Doe": "Doe"}';
let st = JSON.parse(name);
console.log(st);